import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { AiAssistantRepository } from './ai-assistant.repository';
import { CacheService } from '../../../core/offline/cache.service';
import type { AiAnalysisDto } from '../dto/ai-assistant.dto';

const makeDto = (): AiAnalysisDto => ({
  orderId: 'o1',
  summaryText: 'Looks good',
  recommendations: [{
    id: 'r1', type: 'upsell', severity: 'info', title: 'Suggest dessert',
    description: 'Customer often adds dessert', confidence: 0.8, timestamp: '2026-01-01T00:00:00.000Z',
  }],
  confidenceScore: 0.9,
  analyzedAt: '2026-01-01T00:00:00.000Z',
});

describe('AiAssistantRepository', () => {
  let repo: AiAssistantRepository;
  let httpMock: HttpTestingController;
  let cacheSpy: { get: ReturnType<typeof vi.fn>; put: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    cacheSpy = {
      get: vi.fn().mockResolvedValue(null),
      put: vi.fn().mockResolvedValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CacheService, useValue: cacheSpy },
      ],
    });
    repo = TestBed.inject(AiAssistantRepository);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // ── getAnalysis ───────────────────────────────────────────────────────────────

  it('getAnalysis should GET /api/ai/orders/:id and adapt the response', () => {
    let result: unknown;
    repo.getAnalysis('o1').subscribe(r => (result = r));

    const req = httpMock.expectOne('/api/ai/orders/o1');
    expect(req.request.method).toBe('GET');
    req.flush(makeDto());

    expect(result).toEqual({
      orderId: 'o1',
      summaryText: 'Looks good',
      recommendations: [{
        id: 'r1', type: 'upsell', severity: 'info', title: 'Suggest dessert',
        description: 'Customer often adds dessert', confidence: 0.8, suggestedAction: undefined,
        timestamp: '2026-01-01T00:00:00.000Z', isResolved: false, isDismissed: false,
      }],
      confidenceScore: 0.9,
      analyzedAt: '2026-01-01T00:00:00.000Z',
    });
  });

  // ── retryAnalysis ─────────────────────────────────────────────────────────────

  it('retryAnalysis should POST /api/ai/orders/:id/retry', () => {
    let result: { orderId: string } | undefined;
    repo.retryAnalysis('o1').subscribe(r => (result = r as never));

    const req = httpMock.expectOne('/api/ai/orders/o1/retry');
    expect(req.request.method).toBe('POST');
    req.flush(makeDto());

    expect(result?.orderId).toBe('o1');
  });

  // ── refreshAnalysis ───────────────────────────────────────────────────────────

  it('refreshAnalysis should POST /api/ai/orders/:id/refresh', () => {
    let result: { orderId: string } | undefined;
    repo.refreshAnalysis('o1').subscribe(r => (result = r as never));

    const req = httpMock.expectOne('/api/ai/orders/o1/refresh');
    expect(req.request.method).toBe('POST');
    req.flush(makeDto());

    expect(result?.orderId).toBe('o1');
  });

  // ── Cache write-behind / fallback ────────────────────────────────────────────

  it('getAnalysis should write the adapted analysis to the ai-assistant-cache store, keyed by orderId', () => {
    repo.getAnalysis('o1').subscribe();
    httpMock.expectOne('/api/ai/orders/o1').flush(makeDto());

    expect(cacheSpy.put).toHaveBeenCalledWith('ai-assistant-cache', 'o1', expect.any(Object), expect.any(Number));
  });

  it('getCachedAnalysis should read from the ai-assistant-cache store, keyed by orderId', async () => {
    const cached = { orderId: 'o1' } as unknown;
    cacheSpy.get.mockResolvedValue(cached);
    let result: unknown;
    repo.getCachedAnalysis('o1').subscribe(r => (result = r));
    await Promise.resolve();
    await Promise.resolve();

    expect(cacheSpy.get).toHaveBeenCalledWith('ai-assistant-cache', 'o1');
    expect(result).toBe(cached);
  });
});
