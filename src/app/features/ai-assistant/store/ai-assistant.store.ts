import { computed, Injectable, signal, Signal } from '@angular/core';
import type { AiAnalysis, AiOrderState, AiRecommendation, AiStatus } from '../models/ai-assistant.model';
import { DEFAULT_AI_STATE } from '../models/ai-assistant.model';

/**
 * AiAssistantStore — single source of truth for the AI assistant feature.
 *
 * Holds a Map<orderId, AiOrderState> so each order has an independent AI
 * state. Updating one order does not trigger re-renders in any other panel.
 *
 * Every mutator produces a NEW Map to ensure Angular's signal system detects
 * the reference change and schedules re-evaluation of dependent computed().
 */
@Injectable({ providedIn: 'root' })
export class AiAssistantStore {

  private readonly _states = signal<ReadonlyMap<string, AiOrderState>>(new Map());

  /** Cache of per-order computed signals — avoids creating new computed() instances on each call. */
  private readonly _computedCache = new Map<string, Signal<AiOrderState>>();

  // ── Public API ────────────────────────────────────────────────────────────

  /**
   * Returns a memoised computed signal for the given orderId.
   * The returned signal is reactive: it updates whenever _states changes.
   */
  getOrderState(orderId: string): Signal<AiOrderState> {
    let cached = this._computedCache.get(orderId);
    if (!cached) {
      cached = computed(() => this._states().get(orderId) ?? DEFAULT_AI_STATE);
      this._computedCache.set(orderId, cached);
    }
    return cached;
  }

  // ── Mutators ──────────────────────────────────────────────────────────────

  setStatus(orderId: string, status: AiStatus): void {
    this._patch(orderId, { status });
  }

  setThinkingStep(orderId: string, thinkingStep: string): void {
    this._patch(orderId, { thinkingStep });
  }

  updateStreamedText(orderId: string, streamedText: string): void {
    this._patch(orderId, { streamedText });
  }

  setCompleted(orderId: string, analysis: AiAnalysis): void {
    this._patch(orderId, {
      status:          'completed',
      streamedText:    analysis.summaryText,
      recommendations: analysis.recommendations,
      confidenceScore: analysis.confidenceScore,
      lastAnalyzedAt:  analysis.analyzedAt,
      thinkingStep:    '',
      error:           null,
    });
  }

  setError(orderId: string, error: string): void {
    this._patch(orderId, { status: 'failed', error, thinkingStep: '' });
  }

  incrementRetryCount(orderId: string): void {
    const current = this._states().get(orderId) ?? DEFAULT_AI_STATE;
    this._patch(orderId, { retryCount: current.retryCount + 1 });
  }

  resetForRetry(orderId: string): void {
    this._patch(orderId, {
      status:       'thinking',
      streamedText: '',
      thinkingStep: '',
      error:        null,
    });
  }

  toggleExpanded(orderId: string): void {
    const current = this._states().get(orderId) ?? DEFAULT_AI_STATE;
    this._patch(orderId, { isExpanded: !current.isExpanded });
  }

  setExpanded(orderId: string, isExpanded: boolean): void {
    this._patch(orderId, { isExpanded });
  }

  resolveRecommendation(orderId: string, recId: string): void {
    const current = this._states().get(orderId) ?? DEFAULT_AI_STATE;
    this._patch(orderId, {
      recommendations: current.recommendations.map(r =>
        r.id === recId ? { ...r, isResolved: true } : r,
      ),
    });
  }

  dismissRecommendation(orderId: string, recId: string): void {
    const current = this._states().get(orderId) ?? DEFAULT_AI_STATE;
    this._patch(orderId, {
      recommendations: current.recommendations.map(r =>
        r.id === recId ? { ...r, isDismissed: true } : r,
      ),
    });
  }

  clearState(orderId: string): void {
    this._states.update(map => {
      const next = new Map(map);
      next.delete(orderId);
      return next;
    });
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private _patch(orderId: string, patch: Partial<AiOrderState>): void {
    this._states.update(map => {
      const current = map.get(orderId) ?? DEFAULT_AI_STATE;
      const next    = new Map(map);
      next.set(orderId, { ...current, ...patch });
      return next;
    });
  }
}
