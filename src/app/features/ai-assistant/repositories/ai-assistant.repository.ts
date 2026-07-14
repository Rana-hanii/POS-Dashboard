import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { from, Observable, map, tap } from 'rxjs';
import { adaptAnalysis } from '../adapters/ai-assistant.adapter';
import type { AiAnalysisDto } from '../dto/ai-assistant.dto';
import type { AiAnalysis } from '../models/ai-assistant.model';
import { CacheService, CACHE_TTL } from '../../../core/offline/cache.service';

const CACHE_STORE = 'ai-assistant-cache';

/**
 * AiAssistantRepository — sole HTTP layer for the AI assistant feature.
 *
 * Returns domain models via the adapter.
 * Components and services never touch DTOs or raw API responses.
 */
@Injectable({ providedIn: 'root' })
export class AiAssistantRepository {
  private readonly http  = inject(HttpClient);
  private readonly cache = inject(CacheService);

  /** Fetch AI analysis for an order. 15% chance of 503 from MSW. */
  getAnalysis(orderId: string): Observable<AiAnalysis> {
    return this.http
      .get<AiAnalysisDto>(`/api/ai/orders/${orderId}`)
      .pipe(
        map(adaptAnalysis),
        tap(analysis => void this.cache.put(CACHE_STORE, orderId, analysis, CACHE_TTL.AI_OPS)),
      );
  }

  /** Retry analysis — MSW always succeeds (no random failure). */
  retryAnalysis(orderId: string): Observable<AiAnalysis> {
    return this.http
      .post<AiAnalysisDto>(`/api/ai/orders/${orderId}/retry`, {})
      .pipe(
        map(adaptAnalysis),
        tap(analysis => void this.cache.put(CACHE_STORE, orderId, analysis, CACHE_TTL.AI_OPS)),
      );
  }

  /** Refresh analysis — MSW bypasses cache and returns fresh recommendations. */
  refreshAnalysis(orderId: string): Observable<AiAnalysis> {
    return this.http
      .post<AiAnalysisDto>(`/api/ai/orders/${orderId}/refresh`, {})
      .pipe(
        map(adaptAnalysis),
        tap(analysis => void this.cache.put(CACHE_STORE, orderId, analysis, CACHE_TTL.AI_OPS)),
      );
  }

  /** Read the last cached analysis for an order (used after retries are exhausted). */
  getCachedAnalysis(orderId: string): Observable<AiAnalysis | null> {
    return from(this.cache.get<AiAnalysis>(CACHE_STORE, orderId));
  }
}
