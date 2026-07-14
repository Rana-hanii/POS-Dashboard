import { inject, InjectionToken, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * IS_BROWSER token.
 *
 * Use this instead of calling isPlatformBrowser() directly inside services.
 * Guards all browser-only APIs: IndexedDB, WebSocket, localStorage, window, document.
 *
 * @example
 * private readonly isBrowser = inject(IS_BROWSER);
 * if (this.isBrowser) { ... }
 */
export const IS_BROWSER = new InjectionToken<boolean>('IS_BROWSER', {
  providedIn: 'root',
  factory: () => isPlatformBrowser(inject(PLATFORM_ID)),
});
