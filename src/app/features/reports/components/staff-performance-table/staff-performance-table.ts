import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ReportsFacade } from '../../facade/reports.facade';

@Component({
  selector: 'app-staff-performance-table',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './staff-performance-table.html',
  styleUrls: ['./staff-performance-table.css'],
})
export class StaffPerformanceTableComponent {
  protected readonly facade = inject(ReportsFacade);

  protected formatRevenue(cents: number): string {
    return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  }

  protected initials(name: string): string {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  }
}
