import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, of, switchMap, map, tap, catchError } from 'rxjs';

import { CacheService, CACHE_TTL } from '../../../core/offline/cache.service';
import { adaptChatResponse, adaptConversation, adaptPrompt } from '../adapters/ai-ops-chat.adapter';
import type {
  OpsChatRequestDto,
  OpsChatResponseDto,
  OpsConversationDto,
  OpsHistoryResponseDto,
  OpsPromptsResponseDto,
} from '../dto/ai-ops-chat.dto';
import type {
  OpsChatRequest,
  OpsChatResponse,
  OpsConversation,
  OpsSuggestedPrompt,
} from '../models/ai-ops-chat.model';

const CACHE_STORE = 'ai-ops-cache';

@Injectable({ providedIn: 'root' })
export class AiOpsChatRepository {
  private readonly http = inject(HttpClient);
  private readonly cache = inject(CacheService);

  sendChat(request: OpsChatRequest): Observable<OpsChatResponse> {
    const body: OpsChatRequestDto = request;
    return this.http.post<OpsChatResponseDto>('/api/ai/chat', body).pipe(
      map(adaptChatResponse),
      tap(res => {
        void this.cache.put(CACHE_STORE, `last-response:${res.conversationId}`, res, CACHE_TTL.AI_OPS);
      }),
    );
  }

  getHistory(): Observable<readonly OpsConversation[]> {
    return this.http.get<OpsHistoryResponseDto>('/api/ai/history').pipe(
      map(dto => dto.conversations.map(adaptConversation)),
      tap(convs => {
        void this.cache.put(CACHE_STORE, 'history', convs, CACHE_TTL.AI_OPS);
      }),
      catchError(() =>
        from(this.cache.get<OpsConversation[]>(CACHE_STORE, 'history')).pipe(
          map(cached => cached ?? []),
        ),
      ),
    );
  }

  getPrompts(): Observable<readonly OpsSuggestedPrompt[]> {
    return this.http.get<OpsPromptsResponseDto>('/api/ai/prompts').pipe(
      map(dto => dto.prompts.map(adaptPrompt)),
      tap(prompts => {
        void this.cache.put(CACHE_STORE, 'prompts', prompts, CACHE_TTL.AI_OPS);
      }),
      catchError(() =>
        from(this.cache.get<OpsSuggestedPrompt[]>(CACHE_STORE, 'prompts')).pipe(
          switchMap(cached => of(cached ?? [])),
        ),
      ),
    );
  }

  saveConversation(conversation: OpsConversation): Observable<OpsConversation> {
    const body = conversation as unknown as OpsConversationDto;
    return this.http.post<OpsConversationDto>('/api/ai/conversation', body).pipe(
      map(adaptConversation),
      tap(() => {
        void this.cache.invalidate(CACHE_STORE, 'history');
      }),
    );
  }
}
