import {
  animate,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import {
  AlertTriangle,
  Check,
  ChefHat,
  Copy,
  Info,
  LucideAngularModule,
  ShieldAlert,
  Settings,
  Truck,
  TrendingUp,
  User,
  X,
  Zap,
} from 'lucide-angular';
import { BadgeComponent } from '../../../../shared/ui/atoms/badge/badge';
import type { AiRecommendation, AiRecommendationType } from '../../models/ai-assistant.model';
import { RECOMMENDATION_TYPE_LABELS, SEVERITY_BADGE_VARIANT } from '../../models/ai-assistant.model';

// ── Icon map (view-only — kept in the component, not the domain model) ────────

// All Lucide icons share the same structural type — use `typeof Info` as a
// canonical alias so the template's [img] binding remains fully type-safe.
type LucideIcon = typeof Info;

const TYPE_ICONS: Record<AiRecommendationType, LucideIcon> = {
  upsell:     TrendingUp,
  allergy:    AlertTriangle,
  kitchen:    ChefHat,
  delivery:   Truck,
  customer:   User,
  operations: Settings,
  warning:    ShieldAlert,
  info:       Info,
};

@Component({
  selector: 'app-ai-recommendation-card',
  standalone: true,
  imports: [LucideAngularModule, BadgeComponent],
  templateUrl: './ai-recommendation-card.html',
  styleUrl: './ai-recommendation-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(6px)' }),
        animate('220ms ease', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
})
export class AiRecommendationCardComponent {

  // ── Inputs ────────────────────────────────────────────────────────────────

  readonly recommendation = input.required<AiRecommendation>();

  // ── Outputs ───────────────────────────────────────────────────────────────

  readonly resolved  = output<string>();
  readonly dismissed = output<string>();

  // ── Icons ─────────────────────────────────────────────────────────────────

  protected readonly CopyIcon  = Copy;
  protected readonly CheckIcon = Check;
  protected readonly XIcon     = X;
  protected readonly ZapIcon   = Zap;

  // ── Computed ──────────────────────────────────────────────────────────────

  protected readonly typeIcon = computed((): LucideIcon =>
    TYPE_ICONS[this.recommendation().type] ?? Info,
  );

  protected readonly typeLabel = computed(() =>
    RECOMMENDATION_TYPE_LABELS[this.recommendation().type] ?? this.recommendation().type,
  );

  protected readonly severityVariant = computed(() =>
    SEVERITY_BADGE_VARIANT[this.recommendation().severity] ?? 'info',
  );

  protected readonly confidencePercent = computed(() =>
    Math.round(this.recommendation().confidence * 100),
  );

  protected readonly isActionable = computed(() =>
    !this.recommendation().isResolved && !this.recommendation().isDismissed,
  );

  // ── Handlers ──────────────────────────────────────────────────────────────

  protected onCopy(): void {
    const rec   = this.recommendation();
    const text  = `[${rec.type.toUpperCase()}] ${rec.title}\n${rec.description}${rec.suggestedAction ? `\nAction: ${rec.suggestedAction}` : ''}`;
    navigator.clipboard?.writeText(text).catch(() => { /* clipboard may be unavailable in SSR */ });
  }

  protected onResolve(): void {
    this.resolved.emit(this.recommendation().id);
  }

  protected onDismiss(): void {
    this.dismissed.emit(this.recommendation().id);
  }
}
