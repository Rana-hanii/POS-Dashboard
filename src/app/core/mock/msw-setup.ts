import { networkHandlers } from './handlers/network.handlers';
import { aiAssistantHandlers } from './handlers/ai-assistant.handlers';
import { aiOpsChatHandlers } from './handlers/ai-ops-chat.handlers';
import { kitchenHandlers } from './handlers/kitchen.handlers';
import { ordersHandlers } from './handlers/orders.handlers';
import { inventoryHandlers } from './handlers/inventory.handlers';
import { reportsHandlers } from './handlers/reports.handlers';
import { notificationsHandlers } from './handlers/notifications.handlers';
import { productsHandlers } from './handlers/products.handlers';

export const allHandlers = [
  ...networkHandlers,       // first: health + network simulation
  ...aiOpsChatHandlers,     // specific /api/ai/chat before order AI wildcards
  ...aiAssistantHandlers,   // before ordersHandlers to avoid :id wildcard conflicts
  ...kitchenHandlers,
  ...ordersHandlers,
  ...productsHandlers,      // specific product search routes before generic inventory
  ...inventoryHandlers,
  ...reportsHandlers,
  ...notificationsHandlers,
];

/**
 * Initializes MSW in the browser.
 * Called once in main.ts, guarded by isPlatformBrowser.
 * Returns a promise that resolves when the worker is ready.
 */
export async function initializeMsw(): Promise<void> {
  const { setupWorker } = await import('msw/browser');
  const worker = setupWorker(...allHandlers);

  await worker.start({
    onUnhandledRequest: 'bypass', // Don't warn on unmatched requests (assets, fonts, etc.)
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  });
}
