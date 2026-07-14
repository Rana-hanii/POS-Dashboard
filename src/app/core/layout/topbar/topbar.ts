import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';
import {
  LucideAngularModule,
  Bell,
  Cloud,
  CloudOff,
  Search,
} from 'lucide-angular';
import { NetworkStatusService } from '../../offline/network-status.service';
import { OfflineQueueService } from '../../offline/offline-queue.service';
import { NotificationsFacade } from '../../../features/notifications/facade/notifications.facade';

export interface TopbarUser {
  readonly name: string;
  readonly role: string;
  readonly avatarUrl?: string;
}

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.html',
  styleUrl: './topbar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LucideAngularModule, NgOptimizedImage],
})
export class TopbarComponent {
  readonly user = input<TopbarUser>({
    name: 'Manager',
    role: 'Floor Manager',
  });

  readonly searchPlaceholder = input<string>('Search orders, staff, or inventory...');

  readonly searchSubmit = output<string>();

  private readonly networkStatus      = inject(NetworkStatusService);
  private readonly offlineQueue       = inject(OfflineQueueService);
  private readonly notifFacade        = inject(NotificationsFacade);

  protected readonly isOnline         = this.networkStatus.isOnline;
  protected readonly queueCount       = this.offlineQueue.queueCount;
  protected readonly unreadCount      = this.notifFacade.unreadCount;

  protected readonly icons = { Bell, Cloud, CloudOff, Search };

  protected onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    if (value) this.searchSubmit.emit(value);
  }

  protected getInitials(name: string): string {
    return name
      .split(' ')
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();
  }
}
