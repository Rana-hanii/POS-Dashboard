import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import {
  AlertTriangle,
  BrainCircuit,
  ChevronDown,
  LucideAngularModule,
  RefreshCw,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-angular';
import { AiAssistantFacade } from '../../facade/ai-assistant.facade';
import type { AiRecommendation, AiStatus } from '../../models/ai-assistant.model';
import { AiRecommendationCardComponent } from '../ai-recommendation-card/ai-recommendation-card';

// ── Status display config ─────────────────────────────────────────────────────

interface StatusConfig {
  label: string;
  colorClass: string;
}

const STATUS_CONFIG: Record<AiStatus, StatusConfig> = {
  idle:      { label: 'AI Ready',    colorClass: 'status--idle'      },
  thinking:  { label: 'Thinking…',   colorClass: 'status--thinking'  },
  streaming: { label: 'Generating…', colorClass: 'status--streaming' },
  completed: { label: 'Analysis Complete', colorClass: 'status--completed' },
  failed:    { label: 'Analysis Failed',   colorClass: 'status--failed'    },
  cancelled: { label: 'Cancelled',         colorClass: 'status--idle'      },
};

@Component({
  selector: 'app-ai-panel',
  standalone: true,
  imports: [LucideAngularModule, AiRecommendationCardComponent],
  templateUrl: './ai-panel.html',
  styleUrl: './ai-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('expandCollapse', [
      state('open',   style({ height: '*',   opacity: 1, overflow: 'hidden' })),
      state('closed', style({ height: '0px', opacity: 0, overflow: 'hidden' })),
      transition('closed <=> open', animate('240ms cubic-bezier(0.4, 0, 0.2, 1)')),
    ]),
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(4px)' }),
        animate('200ms ease', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
})
export class AiPanelComponent implements OnInit, OnChanges {

  // ── Input ─────────────────────────────────────────────────────────────────

  readonly orderId = input.required<string>();

  // ── DI ───────────────────────────────────────────────────────────────────

  private readonly facade = inject(AiAssistantFacade);

  // ── Icons ─────────────────────────────────────────────────────────────────

  protected readonly AiIcon      = BrainCircuit;
  protected readonly ChevronIcon = ChevronDown;
  protected readonly RetryIcon   = RotateCcw;
  protected readonly RefreshIcon = RefreshCw;
  protected readonly CancelIcon  = X;
  protected readonly SparkIcon   = Sparkles;
  protected readonly WarnIcon    = AlertTriangle;

  // ── Computed state ────────────────────────────────────────────────────────

  protected readonly state = computed(() =>
    this.facade.getOrderState(this.orderId())(),
  );

  protected readonly statusConfig = computed(() =>
    STATUS_CONFIG[this.state().status],
  );

  protected readonly isBusy = computed(() =>
    this.state().status === 'thinking' || this.state().status === 'streaming',
  );

  protected readonly canRetry = computed(() =>
    this.state().status === 'failed' || this.state().status === 'completed',
  );

  protected readonly canRefresh = computed(() =>
    this.state().status === 'completed',
  );

  protected readonly canCancel = computed(() => this.isBusy());

  protected readonly activeRecommendations = computed<AiRecommendation[]>(() =>
    this.state().recommendations.filter(r => !r.isDismissed),
  );

  protected readonly confidencePercent = computed(() =>
    Math.round(this.state().confidenceScore * 100),
  );

  protected readonly expandState = computed(() =>
    this.state().isExpanded ? 'open' : 'closed',
  );

  protected readonly showThinking = computed(() =>
    this.state().status === 'thinking' && !!this.state().thinkingStep,
  );

  protected readonly showStreaming = computed(() =>
    this.state().status === 'streaming' || this.state().status === 'completed',
  );

  protected readonly showRecommendations = computed(() =>
    this.state().status === 'completed' && this.activeRecommendations().length > 0,
  );

  protected readonly formattedTime = computed(() => {
    const t = this.state().lastAnalyzedAt;
    if (!t) return null;
    return new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit' }).format(new Date(t));
  });

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  /**
   * Auto-triggers analysis whenever the `orderId` input changes (including
   * its initial value) and the order's AI state is still idle. Signal inputs
   * still invoke `ngOnChanges`, so this stays an explicit, lifecycle-driven
   * call rather than an `effect()` used to trigger an HTTP side effect.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['orderId']) {
      this.analyzeIfIdle(this.orderId());
    }
  }

  ngOnInit(): void {
    // Expand panel by default so the user sees the analysis in the drawer.
    const id = this.orderId();
    if (!this.state().isExpanded) {
      this.facade.toggleExpanded(id);
    }
  }

  private analyzeIfIdle(orderId: string): void {
    if (this.facade.getOrderState(orderId)().status === 'idle') {
      this.facade.analyzeOrder(orderId);
    }
  }

  // ── Handlers ──────────────────────────────────────────────────────────────

  protected onToggle(): void {
    this.facade.toggleExpanded(this.orderId());
  }

  protected onRetry(): void {
    this.facade.retryAnalysis(this.orderId());
  }

  protected onRefresh(): void {
    this.facade.refreshAnalysis(this.orderId());
  }

  protected onCancel(): void {
    this.facade.cancelAnalysis(this.orderId());
  }

  protected onResolve(recId: string): void {
    this.facade.resolveRecommendation(this.orderId(), recId);
  }

  protected onDismiss(recId: string): void {
    this.facade.dismissRecommendation(this.orderId(), recId);
  }

  protected trackRec(_: number, rec: AiRecommendation): string {
    return rec.id;
  }
}
