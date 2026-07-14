import { Routes } from '@angular/router';

export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/reports-page/reports-page').then(
        m => m.ReportsPageComponent,
      ),
    title: 'Reports — Sahm POS',
  },
];
