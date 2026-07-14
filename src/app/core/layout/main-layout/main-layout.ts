import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar';
import { TopbarComponent } from '../topbar/topbar';
import { OfflineBannerComponent } from '../../../shared/ui/atoms/offline-banner/offline-banner';
import { ToastContainerComponent } from '../../../shared/ui/atoms/toast/toast-container';

@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, OfflineBannerComponent, ToastContainerComponent],
})
export class MainLayoutComponent {}
