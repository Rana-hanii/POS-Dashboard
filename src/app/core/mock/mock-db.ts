/**
 * MockDb — In-memory reactive data store.
 *
 * Seeded with realistic restaurant data. MSW handlers read from and write to
 * this store. All state is typed — no `any` allowed.
 *
 * This is intentionally a module-level singleton so MSW handlers share state
 * across the lifetime of the browser session.
 */

export type OrderStatus   = 'new' | 'in-progress' | 'ready' | 'delivered' | 'completed';
export type OrderType     = 'dine-in' | 'takeaway' | 'delivery';
export type OrderPriority = 'normal' | 'priority' | 'vip';

export interface MockOrderItem {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly notes?: string;
  readonly completed: boolean;
}

export interface MockOrder {
  readonly id: string;
  readonly orderNumber: number;
  status: OrderStatus;
  readonly type: OrderType;
  priority: OrderPriority;          // mutable: WS priority-change events
  readonly tableNumber: string;
  readonly customerName: string;
  readonly phoneNumber?: string;
  readonly serverName: string;
  readonly items: MockOrderItem[];
  readonly subtotalCents: number;
  readonly taxCents: number;
  readonly serviceChargeCents: number;
  readonly createdAt: string;
  updatedAt: string;
  readonly estimatedReadyAt?: string;
  kitchenStartedAt?: string;
  kitchenDelayMinutes?: number;     // mutable: WS kitchen-delay events
  readonly aiNote?: string;
  isCancelled?: boolean;
}

export interface MockStaff {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly avatarUrl?: string;
  readonly revenueCents: number;
  readonly coverCount: number;
}

export interface MockMenuItem {
  readonly id: string;
  readonly sku: string;
  readonly barcode: string;
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly priceCents: number;
  readonly imageUrl?: string;
  inStock: boolean;
  readonly qtySold: number;
  readonly trendPercent: number;
}

export interface MockNotification {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly type: 'info' | 'warning' | 'error' | 'success';
  readonly createdAt: string;
  read: boolean;
  readonly actionLabel?: string;
  readonly actionRoute?: string;
}

export interface MockDb {
  orders: MockOrder[];
  staff: MockStaff[];
  menuItems: MockMenuItem[];
  notifications: MockNotification[];
}

const now             = () => new Date().toISOString();
const minutesAgo      = (n: number) => new Date(Date.now() - n * 60_000).toISOString();
const minutesFromNow  = (n: number) => new Date(Date.now() + n * 60_000).toISOString();

function makeOrder(
  id: string,
  num: number,
  status: OrderStatus,
  type: OrderType,
  table: string,
  server: string,
  items: Omit<MockOrderItem, 'completed'>[],
  priority: OrderPriority = 'normal',
  createdMinsAgo = 10,
  customerName = 'Guest',
  phoneNumber?: string,
  aiNote?: string,
  kitchenDelayMinutes?: number,
): MockOrder {
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const isActive = status === 'ready' || status === 'delivered' || status === 'completed';
  return {
    id,
    orderNumber: num,
    status,
    type,
    priority,
    tableNumber: table,
    customerName,
    phoneNumber,
    serverName: server,
    items: items.map(i => ({ ...i, completed: isActive })),
    subtotalCents: subtotal,
    taxCents: Math.round(subtotal * 0.085),
    serviceChargeCents: Math.round(subtotal * 0.15),
    createdAt: minutesAgo(createdMinsAgo),
    updatedAt: minutesAgo(Math.floor(createdMinsAgo / 2)),
    estimatedReadyAt: status === 'completed' ? undefined : minutesFromNow(20),
    kitchenStartedAt: status !== 'new' ? minutesAgo(createdMinsAgo - 3) : undefined,
    kitchenDelayMinutes,
    aiNote,
  };
}

export const mockDb: MockDb = {
  orders: [
    // ── Received (new) ─────────────────────────────────────────────────────
    makeOrder(
      'ord-001', 4402, 'new', 'dine-in', 'Table 12', 'Marcus P.',
      [
        { id: 'li-001', name: 'Wagyu Ribeye (Med-Rare)',    quantity: 1, unitPrice: 8500, notes: 'No butter, Side: Asparagus' },
        { id: 'li-002', name: 'Seared Scallops (App)',      quantity: 1, unitPrice: 2200, notes: 'Starter — Rush' },
      ],
      'priority', 15,
      'James Morrison', '+1 555 0142',
      'First visit — offer complimentary amuse-bouche as VIP gesture.',
    ),
    makeOrder(
      'ord-002', 4410, 'new', 'dine-in', 'Table 08', 'Sarah L.',
      [
        { id: 'li-003', name: 'Truffle Tagliatelle',        quantity: 1, unitPrice: 3200, notes: 'Extra parmesan' },
        { id: 'li-004', name: 'Heirloom Tomato Salad',      quantity: 1, unitPrice: 1800 },
      ],
      'normal', 8,
      'Emily Chen', '+1 555 0287',
    ),
    makeOrder(
      'ord-010', 4885, 'new', 'takeaway', 'Bar 02', 'Solo',
      [
        { id: 'li-021', name: 'Kitchen Slider Trio',        quantity: 1, unitPrice: 2200 },
      ],
      'normal', 3,
      'Walk-in', undefined,
      'Upsell opportunity: suggest upgrading to combo (fries + drink, +$4.50).',
    ),
    makeOrder(
      'ord-014', 4891, 'new', 'delivery', 'Delivery #7', 'Portal',
      [
        { id: 'li-022', name: 'Truffle Pappardelle',        quantity: 2, unitPrice: 3400, notes: 'No nuts' },
        { id: 'li-023', name: 'Lobster Bisque',             quantity: 1, unitPrice: 1800 },
      ],
      'normal', 5,
      'Amir Hassan', '+1 555 0892',
      'Delivery address is 8 min away — aim to mark ready within 10 min.',
    ),

    // ── Preparing (in-progress) ────────────────────────────────────────────
    makeOrder(
      'ord-003', 4395, 'in-progress', 'dine-in', 'Table 22', 'Marcus P.',
      [
        { id: 'li-005', name: 'Truffle Pappardelle',        quantity: 1, unitPrice: 3400, notes: 'Extra Parmesan' },
        { id: 'li-006', name: 'Classic Margherita',         quantity: 1, unitPrice: 1800, notes: 'Well done crust' },
      ],
      'normal', 25,
      'Robert Silva', '+1 555 0394',
      'Kitchen delay risk — approaching 25-min threshold. Alert server.',
      8,
    ),
    makeOrder(
      'ord-007', 4922, 'in-progress', 'dine-in', 'Table 04', 'Marcus G.',
      [
        { id: 'li-012', name: 'Truffle Tagliatelle',        quantity: 1, unitPrice: 3200, notes: 'Extra parmesan, No parsley' },
        { id: 'li-013', name: 'Wagyu Ribeye (Medium Rare)', quantity: 1, unitPrice: 8500, notes: 'Red wine reduction side' },
        { id: 'li-014', name: 'Heirloom Tomato Salad',      quantity: 2, unitPrice: 1800 },
        { id: 'li-015', name: 'Chateau Margaux 2015',       quantity: 2, unitPrice: 4500, notes: 'By the glass' },
      ],
      'vip', 20,
      'William Davis', '+1 555 0717',
      'VIP — premium pairing chosen. Suggest dessert wine pairing to close out experience.',
    ),
    makeOrder(
      'ord-008', 4875, 'in-progress', 'dine-in', 'Table 05', 'Chloe J.',
      [
        { id: 'li-016', name: 'Lobster Bisque',             quantity: 3, unitPrice: 1800 },
        { id: 'li-017', name: 'Whole Roasted Sea Bass',     quantity: 1, unitPrice: 5200, notes: 'Table-side service prepped' },
      ],
      'vip', 35,
      'Olivia Thompson', '+44 7700 900142',
      'Table celebrating anniversary — confirm special dessert arrangement.',
    ),
    makeOrder(
      'ord-009', 4884, 'in-progress', 'dine-in', 'Table 40', 'Marcus P.',
      [
        { id: 'li-018', name: 'Burrata Salad',              quantity: 4, unitPrice: 1600 },
        { id: 'li-019', name: 'Duck Confit',                quantity: 2, unitPrice: 4200 },
        { id: 'li-020', name: 'Filet Mignon',               quantity: 2, unitPrice: 6800 },
      ],
      'normal', 5,
      'Daniel Lee', '+1 555 0441',
    ),

    // ── Ready ──────────────────────────────────────────────────────────────
    makeOrder(
      'ord-004', 4388, 'ready', 'dine-in', 'Table 04', 'Chloe J.',
      [
        { id: 'li-007', name: 'Lobster Bisque',             quantity: 2, unitPrice: 1800 },
        { id: 'li-008', name: 'Duck Confit',                quantity: 1, unitPrice: 4200 },
      ],
      'normal', 40,
      'Amanda Park', undefined,
      'Upsell: dessert menu not reviewed — suggest Lava Fondant.',
    ),
    makeOrder(
      'ord-013', 4889, 'ready', 'takeaway', 'Bar 03', 'Solo',
      [
        { id: 'li-024', name: 'Diver Scallops',             quantity: 1, unitPrice: 3400 },
        { id: 'li-025', name: 'Botanist Fizz',              quantity: 2, unitPrice: 1500 },
      ],
      'normal', 22,
      'Walk-in',
    ),

    // ── Delivered ──────────────────────────────────────────────────────────
    makeOrder(
      'ord-005', 4380, 'delivered', 'dine-in', 'Table 15', 'Chloe J.',
      [
        { id: 'li-009', name: 'Filet Mignon',               quantity: 2, unitPrice: 6800 },
      ],
      'normal', 60,
      'Thomas Wright', '+1 555 0621',
    ),
    makeOrder(
      'ord-006', 4379, 'delivered', 'dine-in', 'Table 01', 'Sarah L.',
      [
        { id: 'li-010', name: 'Caesar Salad',               quantity: 2, unitPrice: 1400 },
        { id: 'li-011', name: 'Pasta Primavera',            quantity: 1, unitPrice: 2600 },
      ],
      'normal', 70,
      'Sophia Martinez', '+1 555 0793',
    ),

    // ── Completed ──────────────────────────────────────────────────────────
    makeOrder(
      'ord-011', 4370, 'completed', 'dine-in', 'Table 07', 'Sarah L.',
      [
        { id: 'li-026', name: 'Signature Wagyu Burger',     quantity: 2, unitPrice: 2800 },
        { id: 'li-027', name: 'Smoked Old Fashioned',       quantity: 2, unitPrice: 1600 },
        { id: 'li-028', name: 'Lava Fondant',               quantity: 2, unitPrice: 1400 },
      ],
      'normal', 95,
      'Charlotte Baker', '+1 555 0334',
    ),
    makeOrder(
      'ord-012', 4362, 'completed', 'delivery', 'Delivery #3', 'Portal',
      [
        { id: 'li-029', name: 'Lobster Linguine',           quantity: 1, unitPrice: 4200 },
        { id: 'li-030', name: 'Caprese Royale',             quantity: 1, unitPrice: 1850 },
      ],
      'normal', 110,
      'Nathan Park', '+1 555 0558',
    ),
  ],

  staff: [
    { id: 'staff-001', name: 'Sarah L.',   role: 'Server',    revenueCents: 241000, coverCount: 42 },
    { id: 'staff-002', name: 'Michael K.', role: 'Bartender', revenueCents: 195000, coverCount: 38 },
    { id: 'staff-003', name: 'Emma R.',    role: 'Server',    revenueCents: 182000, coverCount: 31 },
    { id: 'staff-004', name: 'Marcus P.',  role: 'Server',    revenueCents: 164000, coverCount: 28 },
    { id: 'staff-005', name: 'Chloe J.',   role: 'Server',    revenueCents: 155000, coverCount: 25 },
    { id: 'staff-006', name: 'Marcus G.',  role: 'Server',    revenueCents: 138000, coverCount: 22 },
    { id: 'staff-007', name: 'James T.',   role: 'Host',      revenueCents: 0,      coverCount: 85 },
  ],

  menuItems: [
    // ── Main Course ─────────────────────────────────────────────────────────
    { id: 'item-001', sku: 'WGY-001', barcode: '5901234123457', name: 'Signature Wagyu Burger',     category: 'Main Course', priceCents: 2800, description: 'Premium A5 Wagyu, truffle aioli, aged cheddar, brioche.',            inStock: true,  qtySold: 42, trendPercent: 14 , imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80' },
    { id: 'item-005', sku: 'SCL-302', barcode: '5901234123458', name: 'Diver Scallops',             category: 'Main Course', priceCents: 3400, description: 'Pan-seared scallops, English pea velouté, lemon oil.',               inStock: true,  qtySold: 22, trendPercent: 10 , imageUrl: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=600&q=80' },
    { id: 'item-010', sku: 'RIB-100', barcode: '5901234123459', name: 'Reserve Wagyu Ribeye',       category: 'Main Course', priceCents: 8500, description: 'A5 Japanese Wagyu, bone marrow compound butter, truffle jus.',        inStock: true,  qtySold: 12, trendPercent: 18 , imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80' },
    { id: 'item-011', sku: 'DUK-201', barcode: '5901234123460', name: 'Duck Confit',                category: 'Main Course', priceCents: 4200, description: 'Slow-cooked duck leg, cherry gastrique, pomme purée.',                inStock: true,  qtySold: 28, trendPercent: 6  , imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&q=80' },
    { id: 'item-012', sku: 'SBS-305', barcode: '5901234123461', name: 'Whole Roasted Sea Bass',     category: 'Main Course', priceCents: 5200, description: 'Fennel-crusted sea bass, saffron beurre blanc, asparagus.',           inStock: false, qtySold: 9,  trendPercent: -2 , imageUrl: 'https://images.unsplash.com/photo-1519984388953-d2406bc725e1?w=600&q=80' },
    { id: 'item-013', sku: 'FLT-400', barcode: '5901234123462', name: 'Filet Mignon',               category: 'Main Course', priceCents: 6800, description: '8oz prime-grade tenderloin, truffle butter, baby vegetables.',        inStock: true,  qtySold: 31, trendPercent: 9  , imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80' },
    // ── Appetizer ─────────────────────────────────────────────────────────────
    { id: 'item-002', sku: 'CAP-442', barcode: '5901234123463', name: 'Caprese Royale',             category: 'Appetizer',   priceCents: 1850, description: 'Burrata, heirloom tomatoes, pesto caviar, balsamico.',               inStock: true,  qtySold: 35, trendPercent: 8  , imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80' },
    { id: 'item-003', sku: 'TNA-109', barcode: '5901234123464', name: 'Ahi Tuna Tower',             category: 'Appetizer',   priceCents: 2200, description: 'Yellowfin tuna, citrus yuzu, hass avocado, microgreens.',             inStock: false, qtySold: 31, trendPercent: -3 , imageUrl: 'https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=600&q=80' },
    { id: 'item-014', sku: 'BRT-150', barcode: '5901234123465', name: 'Burrata Salad',              category: 'Appetizer',   priceCents: 1600, description: 'Fresh burrata, roasted peppers, pine nuts, basil oil.',               inStock: true,  qtySold: 45, trendPercent: 11 , imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80' },
    { id: 'item-015', sku: 'BSQ-180', barcode: '5901234123466', name: 'Lobster Bisque',             category: 'Appetizer',   priceCents: 1800, description: 'Classic bisque, cognac cream, toasted brioche croutons.',             inStock: true,  qtySold: 52, trendPercent: 7  , imageUrl: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=600&q=80' },
    { id: 'item-016', sku: 'SCL-APP', barcode: '5901234123467', name: 'Seared Scallops',            category: 'Appetizer',   priceCents: 2200, description: 'Diver scallops, cauliflower purée, crispy capers.',                  inStock: true,  qtySold: 18, trendPercent: 5  , imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80' },
    // ── Pasta ─────────────────────────────────────────────────────────────────
    { id: 'item-007', sku: 'PST-881', barcode: '5901234123468', name: 'Lobster Linguine',           category: 'Pasta',       priceCents: 4200, description: 'Maine lobster, saffron bisque, hand-rolled pasta.',                   inStock: true,  qtySold: 17, trendPercent: 7  , imageUrl: 'https://images.unsplash.com/photo-1473093226705-b2b8fe8d4f34?w=600&q=80' },
    { id: 'item-009', sku: 'TRF-440', barcode: '5901234123469', name: 'Truffle Pappardelle',        category: 'Pasta',       priceCents: 3400, description: 'Hand-cut pasta, black truffle, aged Parmesan, brown butter.',         inStock: true,  qtySold: 38, trendPercent: 8  , imageUrl: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=600&q=80' },
    { id: 'item-017', sku: 'TAG-220', barcode: '5901234123470', name: 'Truffle Tagliatelle',        category: 'Pasta',       priceCents: 3200, description: 'Egg tagliatelle, white truffle oil, Grana Padano, pine nuts.',        inStock: true,  qtySold: 26, trendPercent: 12 , imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600&q=80' },
    { id: 'item-018', sku: 'PST-PPR', barcode: '5901234123471', name: 'Pasta Primavera',            category: 'Pasta',       priceCents: 2600, description: 'Seasonal vegetables, light cream, fresh herbs, micro basil.',          inStock: true,  qtySold: 14, trendPercent: 3  , imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&q=80' },
    // ── Cocktail ──────────────────────────────────────────────────────────────
    { id: 'item-004', sku: 'DRK-990', barcode: '5901234123472', name: 'Smoked Old Fashioned',       category: 'Cocktail',    priceCents: 1600, description: 'Single barrel bourbon, cedar smoke, cherry bitters.',                 inStock: true,  qtySold: 28, trendPercent: 5  , imageUrl: 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&q=80' },
    { id: 'item-008', sku: 'DRK-221', barcode: '5901234123473', name: 'Botanist Fizz',              category: 'Cocktail',    priceCents: 1500, description: 'Artisanal gin, cucumber ribbon, elderflower, tonic.',                 inStock: true,  qtySold: 24, trendPercent: 12 , imageUrl: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=600&q=80' },
    { id: 'item-019', sku: 'DRK-MOJ', barcode: '5901234123474', name: 'Premium Mojito',             category: 'Cocktail',    priceCents: 1400, description: 'Havana Club 3yr, fresh lime, mint, cane sugar, soda.',               inStock: true,  qtySold: 33, trendPercent: 4  , imageUrl: 'https://images.unsplash.com/photo-1587223962930-cb7f31384c19?w=600&q=80' },
    { id: 'item-020', sku: 'DRK-NEG', barcode: '5901234123475', name: 'Negr\u00f3ni Classico',     category: 'Cocktail',    priceCents: 1700, description: 'Tanqueray gin, Campari, Martini Rosso, orange twist.',                inStock: false, qtySold: 15, trendPercent: -1 , imageUrl: 'https://images.unsplash.com/photo-1575023782549-62ca0d244b39?w=600&q=80' },
    // ── Dessert ───────────────────────────────────────────────────────────────
    { id: 'item-006', sku: 'DES-012', barcode: '5901234123476', name: 'Lava Fondant',               category: 'Dessert',     priceCents: 1400, description: '70% dark cocoa, Tahitian vanilla bean gelato, berries.',              inStock: true,  qtySold: 19, trendPercent: 2  , imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e4cb?w=600&q=80' },
    { id: 'item-021', sku: 'DES-CRM', barcode: '5901234123477', name: 'Cr\u00e8me Br\u00fbl\u00e9e', category: 'Dessert', priceCents: 1200, description: 'Classic Madagascan vanilla custard, caramelised sugar crust.',          inStock: true,  qtySold: 41, trendPercent: 15 , imageUrl: 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=600&q=80' },
    { id: 'item-022', sku: 'DES-TIR', barcode: '5901234123478', name: 'Tiramis\u00f9 Royale',      category: 'Dessert',     priceCents: 1300, description: 'Mascarpone, espresso-soaked Savoiardi, dark cocoa dusting.',          inStock: true,  qtySold: 37, trendPercent: 9  , imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&q=80' },
    // ── Wine ──────────────────────────────────────────────────────────────────
    { id: 'item-023', sku: 'WNE-CHT', barcode: '5901234123479', name: 'Château Margaux 2015',       category: 'Wine',        priceCents: 4500, description: 'Premier Grand Cru Classé — full-bodied, blackcurrant, cedar.',        inStock: true,  qtySold: 8,  trendPercent: 22 , imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&q=80' },
    { id: 'item-024', sku: 'WNE-CHD', barcode: '5901234123480', name: 'Louis Jadot Chablis',        category: 'Wine',        priceCents: 2800, description: 'Premier Cru Chablis — mineral, citrus, crisp finish.',               inStock: true,  qtySold: 11, trendPercent: 6  , imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&q=80' },
    // ── Non-Alcoholic ─────────────────────────────────────────────────────────
    { id: 'item-025', sku: 'BEV-SPA', barcode: '5901234123481', name: 'Sparkling Water',            category: 'Non-Alcoholic', priceCents: 500, description: 'San Pellegrino 750ml — Italian sparkling mineral water.',            inStock: true,  qtySold: 88, trendPercent: 1  , imageUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600&q=80' },
  ],

  notifications: [
    {
      id: 'notif-001',
      title: 'Critical Stock Out',
      body: 'Item "Truffle Oil (Extra Virgin)" has reached 0 units. Menu items using this ingredient are currently unavailable for ordering.',
      type: 'error',
      createdAt: minutesAgo(18),
      read: false,
      actionLabel: 'View Inventory',
      actionRoute: '/inventory',
    },
    {
      id: 'notif-002',
      title: 'Late Order Warning',
      body: 'Table 12 (Order #8821) has exceeded the estimated prep time by 14 minutes. Guest satisfaction risk is elevated.',
      type: 'warning',
      createdAt: minutesAgo(32),
      read: false,
      actionLabel: 'Open Kitchen',
      actionRoute: '/kitchen',
    },
    {
      id: 'notif-003',
      title: 'Shift Report Finalized',
      body: 'Afternoon shift report for Server Station A has been successfully generated and archived.',
      type: 'success',
      createdAt: minutesAgo(95),
      read: false,
    },
    {
      id: 'notif-004',
      title: 'System Update Scheduled',
      body: 'POS firmware v4.2.1 will be applied tonight at 03:00 AM. Expect approximately 4 minutes of service interruption.',
      type: 'info',
      createdAt: minutesAgo(140),
      read: false,
    },
    {
      id: 'notif-005',
      title: 'Cloud Backup Successful',
      body: 'Daily encrypted backup completed. 2.4 GB of transactional data securely stored off-site.',
      type: 'success',
      createdAt: minutesAgo(26 * 60),
      read: true,
    },
    {
      id: 'notif-006',
      title: 'Order #4388 Ready',
      body: 'Table 04 — Chloe J. — ready for pickup.',
      type: 'success',
      createdAt: minutesAgo(28 * 60),
      read: true,
    },
  ],
};

// ── Utility functions ──────────────────────────────────────────────────────────

/** Find order by id. Throws if not found. */
export function findOrder(id: string): MockOrder {
  const order = mockDb.orders.find(o => o.id === id);
  if (!order) throw new Error(`Order ${id} not found in mockDb.`);
  return order;
}

/** Update order status by id. */
export function updateOrderStatus(id: string, status: OrderStatus): MockOrder {
  const order = findOrder(id);
  (order as { status: OrderStatus }).status = status;
  (order as { updatedAt: string }).updatedAt = now();
  if (status === 'in-progress' && !order.kitchenStartedAt) {
    (order as { kitchenStartedAt: string }).kitchenStartedAt = now();
  }
  return order;
}

/** Update order priority by id. */
export function updateOrderPriority(id: string, priority: OrderPriority): MockOrder {
  const order = findOrder(id);
  order.priority = priority;
  (order as { updatedAt: string }).updatedAt = now();
  return order;
}

/** Update kitchen delay minutes by id. */
export function updateOrderDelay(id: string, kitchenDelayMinutes: number): MockOrder {
  const order = findOrder(id);
  (order as { kitchenDelayMinutes: number }).kitchenDelayMinutes = kitchenDelayMinutes;
  (order as { updatedAt: string }).updatedAt = now();
  return order;
}

// ── Random order generator ─────────────────────────────────────────────────────

const RANDOM_CUSTOMERS = [
  { name: 'Alex Turner',    phone: '+1 555 0101' },
  { name: 'Maria Garcia',   phone: '+1 555 0202' },
  { name: 'David Kim',      phone: '+1 555 0303' },
  { name: 'Priya Nair',     phone: '+1 555 0404' },
  { name: 'James Wilson',   phone: '+1 555 0505' },
  { name: 'Yuki Tanaka',    phone: '+81 90 1234 5678' },
  { name: 'Emma Brown',     phone: '+1 555 0606' },
  { name: 'Lucas Müller',   phone: '+49 160 123 4567' },
  { name: 'Fatima Al-Amin', phone: '+1 555 0707' },
  { name: 'Walk-in',        phone: undefined },
];

const RANDOM_ITEMS: Omit<MockOrderItem, 'completed'>[] = [
  { id: 'rli-01', name: 'Signature Wagyu Burger',     quantity: 1, unitPrice: 2800 },
  { id: 'rli-02', name: 'Truffle Pappardelle',         quantity: 1, unitPrice: 3400 },
  { id: 'rli-03', name: 'Diver Scallops',              quantity: 1, unitPrice: 3400 },
  { id: 'rli-04', name: 'Lobster Bisque',              quantity: 2, unitPrice: 1800 },
  { id: 'rli-05', name: 'Smoked Old Fashioned',        quantity: 2, unitPrice: 1600 },
  { id: 'rli-06', name: 'Reserve Wagyu Ribeye',        quantity: 1, unitPrice: 8500 },
  { id: 'rli-07', name: 'Caprese Royale',              quantity: 1, unitPrice: 1850 },
  { id: 'rli-08', name: 'Botanist Fizz',               quantity: 2, unitPrice: 1500 },
  { id: 'rli-09', name: 'Duck Confit',                 quantity: 1, unitPrice: 4200 },
  { id: 'rli-10', name: 'Lava Fondant',                quantity: 2, unitPrice: 1400 },
];

const RANDOM_SERVERS   = ['Marcus P.', 'Sarah L.', 'Chloe J.', 'Marcus G.', 'Portal'];
const RANDOM_TABLES    = ['Table 09', 'Table 11', 'Table 16', 'Table 18', 'Table 20', 'Bar 04', 'Bar 05'];
const RANDOM_DELIVERY  = ['Delivery #8', 'Delivery #9', 'Delivery #10', 'Delivery #11'];
const RANDOM_TYPES: OrderType[] = ['dine-in', 'takeaway', 'delivery'];

let _orderCounter = 4892;

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] as T;
}

// ── Manual order creation ──────────────────────────────────────────────────────

export interface CreateOrderInput {
  readonly customerName: string;
  readonly phoneNumber?: string;
  readonly type: OrderType;
  readonly priority: OrderPriority;
  readonly tableNumber: string;
  readonly items: ReadonlyArray<{ name: string; quantity: number; unitPrice: number }>;
  readonly serverName?: string;
}

/** Create a 'new' order from a cashier-provided payload and prepend to mockDb. */
export function createOrderFromInput(input: CreateOrderInput): MockOrder {
  const subtotal = input.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const order: MockOrder = {
    id:                 `ord-man-${Date.now()}`,
    orderNumber:        ++_orderCounter,
    status:             'new',
    type:               input.type,
    priority:           input.priority,
    tableNumber:        input.tableNumber,
    customerName:       input.customerName,
    phoneNumber:        input.phoneNumber,
    serverName:         input.serverName ?? pick(RANDOM_SERVERS),
    items:              input.items.map((item, idx) => ({
      id:        `item-man-${Date.now()}-${idx}`,
      name:      item.name,
      quantity:  item.quantity,
      unitPrice: item.unitPrice,
      completed: false,
    })),
    subtotalCents:      subtotal,
    taxCents:           Math.round(subtotal * 0.085),
    serviceChargeCents: Math.round(subtotal * 0.15),
    createdAt:          now(),
    updatedAt:          now(),
    estimatedReadyAt:   new Date(Date.now() + 20 * 60_000).toISOString(),
  };
  mockDb.orders.unshift(order);
  return order;
}

/** Generate a fresh random 'new' order and append it to mockDb. */
export function generateRandomOrder(): MockOrder {
  const type     = pick(RANDOM_TYPES);
  const customer = pick(RANDOM_CUSTOMERS);
  const server   = type === 'delivery' ? 'Portal' : pick(RANDOM_SERVERS);
  const table    = type === 'delivery'
    ? pick(RANDOM_DELIVERY)
    : type === 'takeaway' ? pick(['Bar 04', 'Bar 05']) : pick(RANDOM_TABLES);

  const itemCount  = 1 + Math.floor(Math.random() * 3);
  const shuffled   = [...RANDOM_ITEMS].sort(() => 0.5 - Math.random()).slice(0, itemCount);
  const uniqueItems = shuffled.map((item, i) => ({ ...item, id: `rli-gen-${Date.now()}-${i}` }));

  const subtotal = uniqueItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  const order: MockOrder = {
    id:                 `ord-rnd-${Date.now()}`,
    orderNumber:        ++_orderCounter,
    status:             'new',
    type,
    priority:           Math.random() < 0.1 ? 'priority' : 'normal',
    tableNumber:        table,
    customerName:       customer.name,
    phoneNumber:        customer.phone,
    serverName:         server,
    items:              uniqueItems.map(i => ({ ...i, completed: false })),
    subtotalCents:      subtotal,
    taxCents:           Math.round(subtotal * 0.085),
    serviceChargeCents: Math.round(subtotal * 0.15),
    createdAt:          now(),
    updatedAt:          now(),
    estimatedReadyAt:   new Date(Date.now() + 20 * 60_000).toISOString(),
  };

  mockDb.orders.unshift(order);
  return order;
}
