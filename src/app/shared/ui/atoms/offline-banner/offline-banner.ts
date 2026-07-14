import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  OnDestroy,
  signal,
} from '@angular/core';
import {
  LucideAngularModule,
  WifiOff,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  X,
} from 'lucide-angular';

import { OfflineSyncFacade } from '../../../../core/offline/offline-sync.facade';

@Component({
  selector: 'app-offline-banner',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './offline-banner.html',
  styleUrls: ['./offline-banner.css'],
})
export class OfflineBannerComponent implements OnDestroy {
  protected readonly facade = inject(OfflineSyncFacade);

  protected readonly OfflineIcon = WifiOff;
  protected readonly SyncIcon    = RefreshCw;
  protected readonly OkIcon      = CheckCircle;
  protected readonly WarnIcon    = AlertTriangle;
  protected readonly CloseIcon   = X;

  // Local dismissed state — resets on next status change
  protected readonly isDismissed = signal(false);

  private successTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Auto-dismiss success banner after 3 seconds
    effect(() => {
      const status = this.facade.syncStatus();
      if (status === 'success') {
        this.isDismissed.set(false);
        this.successTimer = setTimeout(() => {
          this.isDismissed.set(true);
        }, 3_000);
      } else {
        // Reset dismissed state whenever status changes to non-success
        if (status !== 'idle') {
          this.isDismissed.set(false);
        }
        if (this.successTimer !== null) {
          clearTimeout(this.successTimer);
          this.successTimer = null;
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.successTimer !== null) clearTimeout(this.successTimer);
  }

  protected dismiss(): void {
    this.isDismissed.set(true);
  }

  protected retry(): void {
    this.facade.retryFailed();
  }

  protected forceSync(): void {
    this.facade.forceSync();
  }
}
