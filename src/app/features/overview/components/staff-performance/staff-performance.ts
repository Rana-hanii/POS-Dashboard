import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '../../../../shared/ui/atoms/avatar/avatar';
import { SkeletonComponent } from '../../../../shared/ui/atoms/skeleton/skeleton';
import type { StaffMember } from '../../models/overview.model';

@Component({
  selector: 'app-staff-performance',
  templateUrl: './staff-performance.html',
  styleUrl: './staff-performance.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, AvatarComponent, SkeletonComponent],
})
export class StaffPerformanceComponent {
  readonly staff   = input<StaffMember[]>([]);
  readonly loading = input<boolean>(false);

  /** Skeleton rows — 3 placeholders matching real row height. */
  protected readonly skeletonRows = [1, 2, 3] as const;

  protected formatRevenue(cents: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(cents / 100);
  }
}
