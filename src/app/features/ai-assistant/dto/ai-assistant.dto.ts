/**
 * Raw API response shapes from GET/POST /api/ai/orders/:id.
 * The adapter maps these to domain models — never use DTOs in components.
 */

export interface AiRecommendationDto {
  readonly id: string;
  readonly type: string;
  readonly severity: string;
  readonly title: string;
  readonly description: string;
  readonly confidence: number;
  readonly suggestedAction?: string;
  readonly timestamp: string;
}

export interface AiAnalysisDto {
  readonly orderId: string;
  readonly summaryText: string;
  readonly recommendations: AiRecommendationDto[];
  readonly confidenceScore: number;
  readonly analyzedAt: string;
}
