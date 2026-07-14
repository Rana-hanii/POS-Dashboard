import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { AiOpsChatRepository } from './ai-ops-chat.repository';
import { CacheService } from '../../../core/offline/cache.service';
import type { OpsChatRequest, OpsConversation } from '../models/ai-ops-chat.model';
import type { OpsChatResponseDto, OpsConversationDto, OpsSuggestedPromptDto } from '../dto/ai-ops-chat.dto';

const makeRequest = (): OpsChatRequest => ({
  conversationId: null,
  message: 'How are sales today?',
  memory: [],
  context: {} as unknown as OpsChatRequest['context'],
});

const makeConversationDto = (overrides: Partial<OpsConversationDto> = {}): OpsConversationDto => ({
  id: 'c1', title: 'Sales', messages: [], createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z', pinned: false,
  ...overrides,
});

describe('AiOpsChatRepository', () => {
  let repo: AiOpsChatRepository;
  let httpMock: HttpTestingController;
  let cacheSpy: { get: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn>; invalidate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    cacheSpy = {
      get: vi.fn().mockResolvedValue(null),
      put: vi.fn().mockResolvedValue(undefined),
      invalidate: vi.fn().mockResolvedValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CacheService, useValue: cacheSpy },
      ],
    });
    repo = TestBed.inject(AiOpsChatRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // ── sendChat ──────────────────────────────────────────────────────────────────

  it('sendChat should POST /api/ai/chat, adapt the response, and cache it', () => {
    const dto: OpsChatResponseDto = {
      conversationId: 'c1', messageId: 'm1', intent: 'general', thinkingSteps: [],
      markdown: 'Sales are up', blocks: [], followUps: [],
    };
    let result: unknown;
    repo.sendChat(makeRequest()).subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/ai/chat');
    expect(req.request.method).toBe('POST');
    req.flush(dto);

    expect(result).toEqual({
      conversationId: 'c1', messageId: 'm1', intent: 'general', thinkingSteps: [],
      markdown: 'Sales are up', blocks: [], followUps: [], titleSuggestion: undefined,
    });
    expect(cacheSpy.put).toHaveBeenCalledWith('ai-ops-cache', 'last-response:c1', expect.any(Object), expect.any(Number));
  });

  // ── getHistory ────────────────────────────────────────────────────────────────

  it('getHistory should GET /api/ai/history, adapt conversations, and cache them', () => {
    let result: unknown;
    repo.getHistory().subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/ai/history');
    expect(req.request.method).toBe('GET');
    req.flush({ conversations: [makeConversationDto()] });

    expect(result).toEqual([{
      id: 'c1', title: 'Sales', messages: [], createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z', pinned: false,
    }]);
    expect(cacheSpy.put).toHaveBeenCalledWith('ai-ops-cache', 'history', expect.any(Array), expect.any(Number));
  });

  it('getHistory should fall back to the cache when the request errors', () => {
    const cached: OpsConversation[] = [{
      id: 'cached-1', title: 'Cached', messages: [], createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z', pinned: false,
    }];
    cacheSpy.get.mockResolvedValue(cached);

    let result: unknown;
    repo.getHistory().subscribe(r => (result = r));

    httpMock.expectOne('/api/ai/history').flush('boom', { status: 500, statusText: 'Server Error' });

    return new Promise<void>(resolve => {
      setTimeout(() => {
        expect(result).toEqual(cached);
        resolve();
      }, 0);
    });
  });

  // ── getPrompts ────────────────────────────────────────────────────────────────

  it('getPrompts should GET /api/ai/prompts, adapt prompts, and cache them', () => {
    const dto: OpsSuggestedPromptDto = { id: 'p1', label: 'Sales', prompt: 'How are sales?', intent: 'general', category: 'sales' };
    let result: unknown;
    repo.getPrompts().subscribe(r => (result = r));

    httpMock.expectOne('/api/ai/prompts').flush({ prompts: [dto] });

    expect(result).toEqual([dto]);
    expect(cacheSpy.put).toHaveBeenCalledWith('ai-ops-cache', 'prompts', [dto], expect.any(Number));
  });

  // ── saveConversation ──────────────────────────────────────────────────────────

  it('saveConversation should POST /api/ai/conversation and invalidate the history cache', () => {
    const conversation: OpsConversation = {
      id: 'c1', title: 'Sales', messages: [], createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z', pinned: false,
    };
    repo.saveConversation(conversation).subscribe();

    const req = httpMock.expectOne('/api/ai/conversation');
    expect(req.request.method).toBe('POST');
    req.flush(makeConversationDto());

    expect(cacheSpy.invalidate).toHaveBeenCalledWith('ai-ops-cache', 'history');
  });
});
