// ── Value types ────────────────────────────────────────────────────────────────

export type AiStatus =
  | 'idle'
  | 'thinking'
  | 'streaming'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type AiRecommendationType =
  | 'upsell'
  | 'allergy'
  | 'kitchen'
  | 'delivery'
  | 'customer'
  | 'operations'
  | 'warning'
  | 'info';

export type AiSeverity = 'critical' | 'warning' | 'info' | 'success';

// ── Domain models ──────────────────────────────────────────────────────────────

export interface AiRecommendation {
  readonly id: string;
  readonly type: AiRecommendationType;
  readonly severity: AiSeverity;
  readonly title: string;
  readonly description: string;
  /** 0–1 confidence for this specific recommendation. */
  readonly confidence: number;
  readonly suggestedAction?: string;
  readonly timestamp: string;
  /** Mutable: user can mark as resolved in-session. */
  isResolved: boolean;
  /** Mutable: user can dismiss in-session. */
  isDismissed: boolean;
}

export interface AiAnalysis {
  readonly orderId: string;
  /** Full recommendation text — streamed word-by-word in the UI. */
  readonly summaryText: string;
  readonly recommendations: AiRecommendation[];
  /** 0–1 overall confidence across all recommendations. */
  readonly confidenceScore: number;
  readonly analyzedAt: string;
}

// ── Per-order UI state ─────────────────────────────────────────────────────────

export interface AiOrderState {
  readonly status: AiStatus;
  /** Accumulated streamed text (builds word-by-word during 'streaming' phase). */
  readonly streamedText: string;
  /** Current thinking-step label shown during 'thinking' phase. */
  readonly thinkingStep: string;
  readonly recommendations: AiRecommendation[];
  readonly confidenceScore: number;
  readonly lastAnalyzedAt: string | null;
  readonly retryCount: number;
  readonly error: string | null;
  readonly isExpanded: boolean;
}

// ── Defaults ───────────────────────────────────────────────────────────────────

export const DEFAULT_AI_STATE: AiOrderState = {
  status:          'idle',
  streamedText:    '',
  thinkingStep:    '',
  recommendations: [],
  confidenceScore: 0,
  lastAnalyzedAt:  null,
  retryCount:      0,
  error:           null,
  isExpanded:      false,
};

// ── Constants ──────────────────────────────────────────────────────────────────

export const THINKING_STEPS: readonly string[] = [
  'Analyzing order context...',
  'Checking kitchen load...',
  'Evaluating customer profile...',
  'Generating recommendations...',
];

export const MAX_AUTO_RETRIES = 3;
export const STREAMING_INTERVAL_MS = 55;
export const THINKING_STEP_INTERVAL_MS = 700;

// ── Display metadata (domain rules, not UI icons) ─────────────────────────────
// Centralized here so both the recommendation card and any future consumer
// derive the same severity → badge-variant and type → label mapping instead
// of re-declaring it per component.

export const SEVERITY_BADGE_VARIANT: Record<AiSeverity, 'error' | 'warning' | 'info' | 'success'> = {
  critical: 'error',
  warning:  'warning',
  info:     'info',
  success:  'success',
};

export const RECOMMENDATION_TYPE_LABELS: Record<AiRecommendationType, string> = {
  upsell:     'Upsell',
  allergy:    'Allergy',
  kitchen:    'Kitchen',
  delivery:   'Delivery',
  customer:   'Customer',
  operations: 'Operations',
  warning:    'Warning',
  info:       'Info',
};
