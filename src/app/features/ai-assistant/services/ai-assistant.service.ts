import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, Subject, Subscription, timer } from 'rxjs';
import { switchMap, take, takeUntil } from 'rxjs/operators';
import { AiAssistantRepository } from '../repositories/ai-assistant.repository';
import { AiAssistantStore } from '../store/ai-assistant.store';
import type { AiAnalysis } from '../models/ai-assistant.model';
import {
  MAX_AUTO_RETRIES,
  STREAMING_INTERVAL_MS,
  THINKING_STEP_INTERVAL_MS,
  THINKING_STEPS,
} from '../models/ai-assistant.model';

/**
 * AiAssistantService — orchestration layer for the AI assistant feature.
 *
 * Responsibilities:
 *  1. State machine: idle → thinking → streaming → completed / failed
 *  2. Thinking steps: sequential labels emitted via interval() in parallel with HTTP call
 *  3. Streaming simulation: word-by-word text emission via interval(55ms)
 *  4. Retry with exponential backoff: 1 s → 2 s → 4 s (max 3 auto-retries)
 *  5. Per-order cancellation via Subject<void> stored in a Map
 *
 * Uses RxJS only where truly async. All sync state reads/writes → AiAssistantStore.
 */
@Injectable({ providedIn: 'root' })
export class AiAssistantService {
  private readonly store      = inject(AiAssistantStore);
  private readonly repo       = inject(AiAssistantRepository);
  private readonly destroyRef = inject(DestroyRef);

  /** Per-order cancellation subjects. */
  private readonly cancelSubjects = new Map<string, Subject<void>>();

  // ── Public API ────────────────────────────────────────────────────────────

  analyzeOrder(orderId: string): void {
    const current = this.store.getOrderState(orderId)();
    if (current.status === 'thinking' || current.status === 'streaming') return;

    this._cancel(orderId);
    this.store.setStatus(orderId, 'thinking');
    this.store.setThinkingStep(orderId, THINKING_STEPS[0]!);

    const cancel$ = new Subject<void>();
    this.cancelSubjects.set(orderId, cancel$);

    this._emitThinkingSteps(orderId, cancel$);
    this._fetchWithRetry(orderId, cancel$, 0);
  }

  retryAnalysis(orderId: string): void {
    const current = this.store.getOrderState(orderId)();
    this._cancel(orderId);
    this.store.resetForRetry(orderId);
    this.store.incrementRetryCount(orderId);

    const cancel$ = new Subject<void>();
    this.cancelSubjects.set(orderId, cancel$);

    this._emitThinkingSteps(orderId, cancel$);

    // retryAnalysis endpoint always succeeds
    timer(0).pipe(
      switchMap(() => this.repo.retryAnalysis(orderId)),
      takeUntil(cancel$),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next:  analysis => this._beginStreaming(orderId, analysis, cancel$),
      error: ()       => this.store.setError(orderId, 'Retry failed. Please try again.'),
    });
  }

  refreshAnalysis(orderId: string): void {
    this._cancel(orderId);
    this.store.setStatus(orderId, 'thinking');
    this.store.setThinkingStep(orderId, THINKING_STEPS[0]!);
    this.store.updateStreamedText(orderId, '');

    const cancel$ = new Subject<void>();
    this.cancelSubjects.set(orderId, cancel$);

    this._emitThinkingSteps(orderId, cancel$);

    timer(0).pipe(
      switchMap(() => this.repo.refreshAnalysis(orderId)),
      takeUntil(cancel$),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next:  analysis => this._beginStreaming(orderId, analysis, cancel$),
      error: ()       => this.store.setError(orderId, 'Refresh failed. Please try again.'),
    });
  }

  cancelAnalysis(orderId: string): void {
    this._cancel(orderId);
    this.store.setStatus(orderId, 'cancelled');
    // Brief timeout then reset to idle so the panel can be re-triggered
    timer(1200).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.store.setStatus(orderId, 'idle');
    });
  }

  toggleExpanded(orderId: string): void {
    this.store.toggleExpanded(orderId);
  }

  resolveRecommendation(orderId: string, recId: string): void {
    this.store.resolveRecommendation(orderId, recId);
  }

  dismissRecommendation(orderId: string, recId: string): void {
    this.store.dismissRecommendation(orderId, recId);
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private _emitThinkingSteps(orderId: string, cancel$: Subject<void>): void {
    interval(THINKING_STEP_INTERVAL_MS).pipe(
      take(THINKING_STEPS.length),
      takeUntil(cancel$),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(i => {
      this.store.setThinkingStep(orderId, THINKING_STEPS[i] ?? '');
    });
  }

  private _fetchWithRetry(orderId: string, cancel$: Subject<void>, attempt: number): void {
    const backoffMs = attempt === 0 ? 0 : Math.pow(2, attempt - 1) * 1000;

    timer(backoffMs).pipe(
      switchMap(() => this.repo.getAnalysis(orderId)),
      takeUntil(cancel$),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next:  analysis => this._beginStreaming(orderId, analysis, cancel$),
      error: ()       => {
        if (attempt < MAX_AUTO_RETRIES) {
          this._fetchWithRetry(orderId, cancel$, attempt + 1);
        } else {
          this._fallbackToCachedAnalysis(orderId, cancel$);
        }
      },
    });
  }

  /** After retries are exhausted, serve the last cached analysis if one exists. */
  private _fallbackToCachedAnalysis(orderId: string, cancel$: Subject<void>): void {
    this.repo.getCachedAnalysis(orderId)
      .pipe(takeUntil(cancel$), takeUntilDestroyed(this.destroyRef))
      .subscribe(cached => {
        if (cached) {
          this._beginStreaming(orderId, cached, cancel$);
        } else {
          this.store.setError(
            orderId,
            'AI analysis is temporarily unavailable after 3 attempts. Please retry manually.',
          );
        }
      });
  }

  private _beginStreaming(orderId: string, analysis: AiAnalysis, cancel$: Subject<void>): void {
    // Stop the thinking-step ticker by completing the cancel subject
    // (don't call next() — that would cancel the streaming subscription too).
    // Instead, we rely on the fact that thinking steps use takeUntil(cancel$)
    // which hasn't fired yet; they will just complete naturally or become
    // invisible once status changes to 'streaming'.

    this.store.setStatus(orderId, 'streaming');
    this.store.updateStreamedText(orderId, '');
    this.store.setThinkingStep(orderId, '');

    const words = analysis.summaryText.split(' ');

    interval(STREAMING_INTERVAL_MS).pipe(
      take(words.length),
      takeUntil(cancel$),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: i => {
        this.store.updateStreamedText(orderId, words.slice(0, i + 1).join(' '));
      },
      complete: () => {
        this.store.setCompleted(orderId, analysis);
      },
    });
  }

  private _cancel(orderId: string): void {
    const sub = this.cancelSubjects.get(orderId);
    if (sub) {
      sub.next();
      sub.complete();
      this.cancelSubjects.delete(orderId);
    }
  }
}
