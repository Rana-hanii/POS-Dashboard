import { Routes } from '@angular/router';

export const AI_ASSISTANT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/ai-assistant-page/ai-assistant-page').then(
        m => m.AiAssistantPageComponent,
      ),
    title: 'AI Operations — Sahm POS',
  },
];
