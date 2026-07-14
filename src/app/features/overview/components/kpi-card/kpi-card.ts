import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  LucideAngularModule,
  CircleDollarSign,
  Users,
  Receipt,
  ClipboardList,
  TrendingUp,
  TrendingDown,
  Minus,
  type LucideIconData,
} from 'lucide-angular';
import type { KpiMetric } from '../../models/overview.model';
import { SkeletonComponent } from '../../../../shared/ui/atoms/skeleton/skeleton';
import { CardComponent } from '../../../../shared/ui/molecules/card/card';

const ICON_MAP: Record<string, LucideIconData> = {
  'circle-dollar-sign': CircleDollarSign,
  'users':              Users,
  'receipt':            Receipt,
  'clipboard-list':     ClipboardList,
};

@Component({
  selector: 'app-kpi-card',
  templateUrl: './kpi-card.html',
  styleUrl: './kpi-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideAngularModule, SkeletonComponent, CardComponent],
})
export class KpiCardComponent {
  readonly metric  = input<KpiMetric | null>(null);
  readonly loading = input<boolean>(false);

  protected readonly icons = { TrendingUp, TrendingDown, Minus };

  protected readonly resolvedIcon = computed<LucideIconData>(() => {
    const m = this.metric();
    if (!m) return CircleDollarSign;
    return ICON_MAP[m.iconName] ?? CircleDollarSign;
  });

  protected readonly trendClass = computed(() => {
    const trend = this.metric()?.trend;
    if (!trend) return '';
    if (trend.direction === 'up')   return 'kpi-card__trend--up';
    if (trend.direction === 'down') return 'kpi-card__trend--down';
    return 'kpi-card__trend--neutral';
  });

  protected readonly trendIcon = computed<LucideIconData>(() => {
    const dir = this.metric()?.trend?.direction;
    if (dir === 'up')   return TrendingUp;
    if (dir === 'down') return TrendingDown;
    return Minus;
  });
}
