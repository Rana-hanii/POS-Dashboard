import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withViewTransitions,
} from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';

import { routes } from './app.routes';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { offlineInterceptor } from './core/interceptors/offline.interceptor';

function imagePassthrough(config: ImageLoaderConfig): string {
  return config.src;
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    { provide: IMAGE_LOADER, useValue: imagePassthrough },

    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions(),
    ),

    provideClientHydration(withEventReplay()),

    provideAnimationsAsync(),

    provideHttpClient(
      withFetch(),
      withInterceptors([errorInterceptor, offlineInterceptor]),
    ),
  ],
};
