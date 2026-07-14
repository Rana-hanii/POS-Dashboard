import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export interface StreamTokenEvent {
  readonly type: 'step' | 'token' | 'done' | 'cancelled';
  readonly value?: string;
}

/**
 * Client-side token streaming engine (MSW returns full JSON; we reveal progressively).
 */
@Injectable({ providedIn: 'root' })
export class AiStreamEngine {
  private abort = false;
  private timers: ReturnType<typeof setTimeout>[] = [];

  cancel(): void {
    this.abort = true;
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
  }

  stream(
    thinkingSteps: readonly string[],
    markdown: string,
    options?: { stepMs?: number; tokenMs?: number },
  ): Observable<StreamTokenEvent> {
    this.cancel();
    this.abort = false;
    this.timers = [];

    const stepMs = options?.stepMs ?? 450;
    const tokenMs = options?.tokenMs ?? 28;
    const subject = new Subject<StreamTokenEvent>();
    const tokens = markdown.split(/(\s+)/).filter(Boolean);

    let delay = 0;

    thinkingSteps.forEach((step, i) => {
      delay += stepMs;
      const handle = setTimeout(() => {
        if (this.abort) return;
        subject.next({ type: 'step', value: step });
        if (i === thinkingSteps.length - 1) {
          this.emitTokens(subject, tokens, tokenMs);
        }
      }, delay);
      this.timers.push(handle);
    });

    if (thinkingSteps.length === 0) {
      this.emitTokens(subject, tokens, tokenMs);
    }

    return subject.asObservable();
  }

  private emitTokens(
    subject: Subject<StreamTokenEvent>,
    tokens: string[],
    tokenMs: number,
  ): void {
    let i = 0;
    const tick = (): void => {
      if (this.abort) {
        subject.next({ type: 'cancelled' });
        subject.complete();
        return;
      }
      if (i >= tokens.length) {
        subject.next({ type: 'done' });
        subject.complete();
        return;
      }
      subject.next({ type: 'token', value: tokens[i] });
      i += 1;
      const handle = setTimeout(tick, tokenMs);
      this.timers.push(handle);
    };
    tick();
  }
}
