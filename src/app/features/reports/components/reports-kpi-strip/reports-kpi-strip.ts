import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LucideAngularModule, DollarSign, Users, Receipt, ShoppingBag, TrendingUp, TrendingDown } from 'lucide-angular';

import { ReportsFacade } from '../../facade/reports.facade';

@Component({
  selector: 'app-reports-kpi-strip',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reports-kpi-strip.html',
  styleUrls: ['./reports-kpi-strip.css'],
})
export class ReportsKpiStripComponent {
  protected readonly facade = inject(ReportsFacade);

  protected readonly RevenueIcon = DollarSign;
  protected readonly CoversIcon  = Users;
  protected readonly AvgIcon     = Receipt;
  protected readonly OrdersIcon  = ShoppingBag;
  protected readonly UpIcon      = TrendingUp;
  protected readonly DownIcon    = TrendingDown;

  protected readonly totalRevenue = computed(() => {
    const cents = this.facade.metrics()?.totalRevenueCents ?? 0;
    return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  });

  protected readonly avgCheck = computed(() => {
    const cents = this.facade.metrics()?.avgCheckCents ?? 0;
    return `$${(cents / 100).toFixed(2)}`;
  });

  protected readonly growthPositive = computed(() =>
    (this.facade.metrics()?.revenueGrowthPercent ?? 0) >= 0,
  );
}
