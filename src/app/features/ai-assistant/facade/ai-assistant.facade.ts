import { inject, Injectable, Signal } from '@angular/core';
import { AiAssistantService } from '../services/ai-assistant.service';
import { AiAssistantStore } from '../store/ai-assistant.store';
import type { AiOrderState } from '../models/ai-assistant.model';

/**
 * AiAssistantFacade — the ONLY injectable surface for components.
 *
 * Components read per-order AI state via getOrderState() and dispatch
 * actions via methods. No component ever knows about the store or service.
 */
@Injectable({ providedIn: 'root' })
export class AiAssistantFacade {
  private readonly store   = inject(AiAssistantStore);
  private readonly service = inject(AiAssistantService);

  // ── State ────────────────────────────────────────────────────────────────

  /** Returns a memoised per-order computed signal. Safe to call repeatedly. */
  getOrderState(orderId: string): Signal<AiOrderState> {
    return this.store.getOrderState(orderId);
  }

  // ── Actions ──────────────────────────────────────────────────────────────

  analyzeOrder(orderId: string): void {
    this.service.analyzeOrder(orderId);
  }

  retryAnalysis(orderId: string): void {
    this.service.retryAnalysis(orderId);
  }

  refreshAnalysis(orderId: string): void {
    this.service.refreshAnalysis(orderId);
  }

  cancelAnalysis(orderId: string): void {
    this.service.cancelAnalysis(orderId);
  }

  toggleExpanded(orderId: string): void {
    this.service.toggleExpanded(orderId);
  }

  resolveRecommendation(orderId: string, recId: string): void {
    this.service.resolveRecommendation(orderId, recId);
  }

  dismissRecommendation(orderId: string, recId: string): void {
    this.service.dismissRecommendation(orderId, recId);
  }
}
