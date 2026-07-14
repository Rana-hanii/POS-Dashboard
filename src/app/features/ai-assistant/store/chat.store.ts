import { computed, Injectable, signal } from '@angular/core';

import type { OpsChatSendPayload, OpsChatStatus } from '../models/ai-ops-chat.model';

@Injectable({ providedIn: 'root' })
export class ChatStore {
  private readonly _status = signal<OpsChatStatus>('idle');
  private readonly _thinkingStep = signal('');
  private readonly _streamingMessageId = signal<string | null>(null);
  private readonly _composerText = signal('');
  private readonly _error = signal<string | null>(null);
  private readonly _isSending = signal(false);
  private readonly _lastFailedPayload = signal<OpsChatSendPayload | null>(null);
  private readonly _followUps = signal<readonly string[]>([]);

  readonly status = this._status.asReadonly();
  readonly thinkingStep = this._thinkingStep.asReadonly();
  readonly streamingMessageId = this._streamingMessageId.asReadonly();
  readonly composerText = this._composerText.asReadonly();
  readonly error = this._error.asReadonly();
  readonly isSending = this._isSending.asReadonly();
  readonly lastFailedPayload = this._lastFailedPayload.asReadonly();
  readonly followUps = this._followUps.asReadonly();

  readonly isBusy = computed(
    () => this._status() === 'thinking' || this._status() === 'streaming' || this._isSending(),
  );

  setStatus(status: OpsChatStatus): void {
    this._status.set(status);
  }

  setThinkingStep(step: string): void {
    this._thinkingStep.set(step);
  }

  setStreamingMessageId(id: string | null): void {
    this._streamingMessageId.set(id);
  }

  setComposerText(text: string): void {
    this._composerText.set(text);
  }

  setError(error: string | null): void {
    this._error.set(error);
  }

  setIsSending(value: boolean): void {
    this._isSending.set(value);
  }

  setLastFailedPayload(payload: OpsChatSendPayload | null): void {
    this._lastFailedPayload.set(payload);
  }

  setFollowUps(followUps: readonly string[]): void {
    this._followUps.set(followUps);
  }

  resetTransient(): void {
    this._status.set('idle');
    this._thinkingStep.set('');
    this._streamingMessageId.set(null);
    this._error.set(null);
    this._isSending.set(false);
    this._followUps.set([]);
  }
}
