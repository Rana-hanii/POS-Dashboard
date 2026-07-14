import { Routes } from '@angular/router';

export const KITCHEN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/kitchen-page/kitchen-page').then(
        m => m.KitchenPageComponent,
      ),
    title: 'Kitchen Monitor — Sahm POS',
  },
];
