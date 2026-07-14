import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        redirectTo: 'overview',
        pathMatch: 'full',
      },
      {
        path: 'overview',
        loadChildren: () =>
          import('./features/overview/routes').then(m => m.OVERVIEW_ROUTES),
      },
      {
        path: 'orders',
        loadChildren: () =>
          import('./features/orders/routes').then(m => m.ORDERS_ROUTES),
      },
      {
        path: 'kitchen',
        loadChildren: () =>
          import('./features/kitchen/routes').then(m => m.KITCHEN_ROUTES),
      },
      {
        path: 'inventory',
        loadChildren: () =>
          import('./features/inventory/routes').then(m => m.INVENTORY_ROUTES),
      },
      {
        path: 'reports',
        loadChildren: () =>
          import('./features/reports/routes').then(m => m.REPORTS_ROUTES),
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('./features/settings/routes').then(m => m.SETTINGS_ROUTES),
      },
      {
        path: 'ai-assistant',
        loadChildren: () =>
          import('./features/ai-assistant/routes').then(m => m.AI_ASSISTANT_ROUTES),
      },
      {
        path: 'notifications',
        loadChildren: () =>
          import('./features/notifications/routes').then(m => m.NOTIFICATIONS_ROUTES),
      },
      {
        path: '**',
        redirectTo: 'overview',
      },
    ],
  },
];
