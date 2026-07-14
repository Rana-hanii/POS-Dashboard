/**
 * ai-assistant.adapter.ts — Pure DTO → domain model mapping functions.
 * No side effects, no DI, no `any`. Easily unit-tested in isolation.
 */

import type { AiAnalysisDto, AiRecommendationDto } from '../dto/ai-assistant.dto';
import type { AiAnalysis, AiRecommendation, AiRecommendationType, AiSeverity } from '../models/ai-assistant.model';

export function adaptRecommendation(dto: AiRecommendationDto): AiRecommendation {
  return {
    id:              dto.id,
    type:            dto.type as AiRecommendationType,
    severity:        dto.severity as AiSeverity,
    title:           dto.title,
    description:     dto.description,
    confidence:      dto.confidence,
    suggestedAction: dto.suggestedAction,
    timestamp:       dto.timestamp,
    isResolved:      false,
    isDismissed:     false,
  };
}

export function adaptAnalysis(dto: AiAnalysisDto): AiAnalysis {
  return {
    orderId:         dto.orderId,
    summaryText:     dto.summaryText,
    recommendations: dto.recommendations.map(adaptRecommendation),
    confidenceScore: dto.confidenceScore,
    analyzedAt:      dto.analyzedAt,
  };
}
