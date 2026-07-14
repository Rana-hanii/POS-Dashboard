import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule, RefreshCw, Trash2, AlertTriangle } from 'lucide-angular';

import { OfflineSyncFacade } from '../../../../core/offline/offline-sync.facade';
import { ToastService } from '../../../../shared/ui/services/toast.service';

@Component({
  selector: 'app-sync-settings',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sync-settings.html',
  styleUrls: ['./sync-settings.css'],
})
export class SyncSettingsComponent {
  protected readonly syncFacade = inject(OfflineSyncFacade);
  private readonly toast = inject(ToastService);

  protected readonly SyncIcon  = RefreshCw;
  protected readonly ClearIcon = Trash2;
  protected readonly WarnIcon  = AlertTriangle;

  protected forceSync(): void {
    if (!this.syncFacade.isOnline()) {
      this.toast.show('Offline', 'Reconnect to sync pending requests.', 'warning');
      return;
    }
    if (this.syncFacade.queueCount() === 0 && this.syncFacade.failedCount() === 0) {
      this.toast.show('Nothing to sync', 'The offline queue is empty.', 'info');
      return;
    }
    this.syncFacade.forceSync();
    this.toast.show('Sync started', 'Replaying the offline queue…', 'success');
  }

  protected retryFailed(): void {
    this.syncFacade.retryFailed();
    this.toast.show('Retry queued', 'Failed requests moved back to the sync queue.', 'info');
  }

  protected clearFailed(): void {
    this.syncFacade.clearFailed();
    this.toast.show('Cleared', 'Failed sync requests discarded.', 'success');
  }
}
