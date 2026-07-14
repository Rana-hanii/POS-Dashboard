import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';
import { LucideAngularModule,
  LayoutDashboard,
  ClipboardList,
  ChefHat,
  Package,
  BarChart3,
  Settings,
  Sparkles,
  Bell,
} from 'lucide-angular';
import type { NavItem } from './nav-item.model';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule, NgOptimizedImage],
})
export class SidebarComponent {
  /** Unread notification count — drives the badge on the notification link. */
  readonly notificationCount = input<number>(0);

  protected readonly navItems: NavItem[] = [
    { label: 'Overview',   route: '/overview',   icon: LayoutDashboard },
    { label: 'Orders',     route: '/orders',     icon: ClipboardList   },
    { label: 'Kitchen',    route: '/kitchen',    icon: ChefHat         },
    { label: 'Inventory',  route: '/inventory',  icon: Package         },
    { label: 'Reports',    route: '/reports',    icon: BarChart3       },
    { label: 'Settings',   route: '/settings',   icon: Settings        },
  ];

  protected readonly icons = { Sparkles, Bell };
}
