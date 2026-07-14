import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Static / low-churn pages — prerender at build time
  { path: 'settings',    renderMode: RenderMode.Prerender },
  { path: 'inventory',   renderMode: RenderMode.Prerender },

  // All other routes — client-side rendered (real-time data, signals, WebSocket)
  { path: '**', renderMode: RenderMode.Client },
];
