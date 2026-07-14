import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

async function bootstrap(): Promise<void> {
  // Initialize MSW only in a browser context (not SSR).
  if (typeof window !== 'undefined') {
    const { initializeMsw } = await import('./app/core/mock/msw-setup');
    await initializeMsw();
  }

  bootstrapApplication(App, appConfig).catch(err => console.error(err));
}

bootstrap();
