---
name: Epicurean Enterprise
colors:
  surface: '#fcf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fcf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae7e7'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1b1c1c'
  on-surface-variant: '#4f4537'
  inverse-surface: '#303030'
  inverse-on-surface: '#f3f0ef'
  outline: '#817565'
  outline-variant: '#d2c4b2'
  surface-tint: '#7d5800'
  primary: '#7d5800'
  on-primary: '#ffffff'
  primary-container: '#d7a74f'
  on-primary-container: '#593d00'
  inverse-primary: '#f1bf64'
  secondary: '#645e4f'
  on-secondary: '#ffffff'
  secondary-container: '#e8dfcc'
  on-secondary-container: '#696253'
  tertiary: '#375f96'
  on-tertiary: '#ffffff'
  tertiary-container: '#8ab0ec'
  on-tertiary-container: '#144277'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdea9'
  primary-fixed-dim: '#f1bf64'
  on-primary-fixed: '#271900'
  on-primary-fixed-variant: '#5f4100'
  secondary-fixed: '#ebe1cf'
  secondary-fixed-dim: '#cfc6b3'
  on-secondary-fixed: '#1f1b10'
  on-secondary-fixed-variant: '#4c4638'
  tertiary-fixed: '#d5e3ff'
  tertiary-fixed-dim: '#a7c8ff'
  on-tertiary-fixed: '#001c3b'
  on-tertiary-fixed-variant: '#1b477d'
  background: '#fcf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e5e2e1'
typography:
  display-lg:
    fontFamily: Montserrat

    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Montserrat

    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.25'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Montserrat

    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  headline-md:
    fontFamily: Montserrat

    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  headline-sm:
    fontFamily: Montserrat

    fontSize: 18px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Montserrat

    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Montserrat

    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-md:
    fontFamily: Montserrat

    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.01em
  label-caps:
    fontFamily: Montserrat
    fontSize: 11px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  page-margin-desktop: 40px
  page-margin-mobile: 16px
  gutter: 24px
---

## Brand & Style

This design system is engineered for the high-end hospitality sector, where operational efficiency must coexist with a premium aesthetic. The brand personality is poised, authoritative, and invisible—stepping back to let the restaurant's data and workflows take center stage. 

The design style is **Sophisticated Minimalism**. It draws inspiration from high-utility tools like Linear and the editorial clarity of Notion. By utilizing a warm, off-white base palette and generous whitespace, the interface reduces cognitive load for managers and staff during high-pressure service hours. The emotional response is one of calm control, reliability, and modern luxury.

## Colors

The color strategy uses a base of warm neutrals to avoid the clinical feel of pure white/blue SaaS platforms. 

- **Primary Gold (#D7A74F):** Used sparingly for critical calls to action and key brand moments. It signifies premium service.
- **Surface & Background:** The distinction between `#F6F4EF` (App Background) and `#FFFFFF` (Surface/Cards) creates a subtle depth without needing heavy shadows.
- **Sidebar (#1D1D1F):** A deep, near-black charcoal provides a strong structural anchor, housing the primary navigation and creating clear hierarchy.
- **Semantic Colors:** Muted yet clear tones for status indicators (Success, Warning, Danger) ensure operational clarity without breaking the elegant aesthetic.

## Typography

The system relies exclusively on **Montserrat** to maintain a systematic, utilitarian, yet modern feel. 

- **Headlines:** Use tighter letter spacing and semi-bold weights to create a strong visual anchor for page sections.
- **Body Text:** Set at 14px or 16px with a generous 1.5–1.6 line height to ensure readability in busy restaurant environments.
- **Labels:** Small caps and medium weights are used for data headers and secondary metadata to create a distinct visual layer from body content.
- **Contrast:** Headings use `#222222` for maximum impact, while body text uses `#5F5F5F` to reduce visual fatigue.

## Layout & Spacing

The layout philosophy follows a **Fixed Grid with Fluid Margins**. 

- **Desktop (1440px+):** A 12-column grid with a max-width of 1360px centered in the viewport. 
- **The "Breathe" Principle:** This system prioritizes whitespace. Dashboards should utilize `3xl` (64px) padding between major functional blocks to maintain an elegant, uncrowded feel.
- **Sidebar:** Fixed at 280px. It does not collapse but can be hidden on smaller viewports.
- **Data Density:** While the overall UI is spacious, tables and lists utilize "Compact Mode" options (12px vertical padding) to allow managers to view large sets of operational data without excessive scrolling.

## Elevation & Depth

To maintain a premium feel, the design system avoids heavy drop shadows and instead uses **Tonal Layering** and **Soft Ambient Shadows**.

- **Level 0 (Background):** `#F6F4EF`. The base canvas.
- **Level 1 (Cards/Surfaces):** `#FFFFFF` with a 1px border of `#ECE8DF`.
- **Level 2 (Interactive/Floating):** Use an extremely soft shadow: `0px 4px 20px rgba(29, 29, 31, 0.04)`. This is used for hover states on cards and dropdown menus.
- **Level 3 (Dialogs/Toasts):** A more pronounced but still diffused shadow: `0px 12px 40px rgba(29, 29, 31, 0.08)`.
- **Contrast over Shadow:** Depth is primarily communicated through the contrast between the off-white background and the pure white surfaces.

## Shapes

The system uses a **Hyper-Rounded** aesthetic to soften the "enterprise" nature of the product.

- **Main Containers:** Cards, Dialogs, and Drawers use a consistent **20px** radius.
- **Interactive Elements:** Buttons and Inputs use a **12px** radius to provide a slight visual distinction from the larger containers they sit within.
- **Avatars:** Always circular (50% radius).
- **Badges:** Use a pill-shape (full rounding) to differentiate them from interactive buttons.

## Components

### Buttons
- **Primary:** Gold background (`#D7A74F`), white text. 12px radius. Subtle scale-down (0.98) on click.
- **Secondary:** Surface white background, `#ECE8DF` border, `#222222` text.
- **Ghost:** No background or border. Text is `#5F5F5F`.

### Inputs & Search
- Background is always `#FFFFFF`. 1px border of `#ECE8DF`. On focus, the border changes to the Gold accent or a 2px offset.
- Search bars include a leading icon in `#9E9E9E`.

### Tables
- No vertical borders. Horizontal borders only (`#ECE8DF`).
- Header row uses `label-caps` typography with a subtle `#F6F4EF` background tint.

### Kanban (Order Management)
- Cards use the Level 1 Elevation.
- Headers for columns are minimal with a badge for "Count".
- Use `drag-and-drop` handles only visible on hover to maintain cleanliness.

### Feedback (Toasts & Skeletons)
- **Toasts:** Positioned top-right. White background, thick left-border accent color (Success/Danger).
- **Skeletons:** Use a soft pulse animation moving from `#F6F4EF` to `#ECE8DF`.

### Charts
- Line charts use a 2px stroke width.
- Use the primary Gold for the main data series and Neutral grey for benchmarks. No grid lines except for the X/Y axis.

---

## Dark Theme

The sidebar already uses a dark surface (`#1D1D1F`). A full dark theme is defined here for future implementation via a `.dark` CSS class toggle on `<html>`.

| Token | Light Value | Dark Value |
|---|---|---|
| `--color-surface` | `#fcf9f8` | `#1a1a1a` |
| `--color-surface-container` | `#f0eded` | `#242424` |
| `--color-surface-container-high` | `#eae7e7` | `#2e2e2e` |
| `--color-on-surface` | `#1b1c1c` | `#e5e2e1` |
| `--color-on-surface-variant` | `#4f4537` | `#a09484` |
| `--color-outline` | `#817565` | `#5a5047` |
| `--color-outline-variant` | `#d2c4b2` | `#3a342c` |
| `--color-sidebar` | `#1d1d1f` | `#111111` |
| `--color-primary` | `#7d5800` | `#f1bf64` |
| `--color-primary-container` | `#d7a74f` | `#5f4100` |

The primary gold shifts to `#f1bf64` (the `inverse-primary` token) on dark surfaces to maintain contrast. All semantic status colors (success, warning, error) use slightly desaturated variants on dark to reduce visual fatigue.

---

## Motion & Animation

### Philosophy

Motion is functional, not decorative. Every animation must serve a purpose: orient the user, confirm an action, or indicate progress.

### Duration Scale

| Name | Duration | Use Case |
|---|---|---|
| `motion-instant` | 0ms | Toggles, active states |
| `motion-fast` | 100ms | Micro-interactions (button press, checkbox) |
| `motion-base` | 200ms | State transitions (hover, focus, open) |
| `motion-slow` | 300ms | Panel slides, modal open/close |
| `motion-enter` | 400ms | Page transitions, route changes |

### Easing

| Name | Curve | Use Case |
|---|---|---|
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | General UI transitions |
| `ease-decelerate` | `cubic-bezier(0, 0, 0.2, 1)` | Elements entering the screen |
| `ease-accelerate` | `cubic-bezier(0.3, 0, 1, 1)` | Elements leaving the screen |
| `ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Confirmations, success states |

### Reduced Motion

All animations must be wrapped in `@media (prefers-reduced-motion: reduce)`. When reduced motion is active, duration collapses to 0ms and transforms are removed. Only opacity transitions (0→1) are permitted.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### Animation Catalogue

| Animation | Duration | Easing | Trigger |
|---|---|---|---|
| Page route enter | 300ms | `ease-decelerate` | Router navigation |
| Sidebar nav highlight | 200ms | `ease-standard` | Link click |
| Card hover elevation | 200ms | `ease-standard` | Mouse enter |
| Modal/Drawer open | 300ms | `ease-decelerate` | User action |
| Modal/Drawer close | 200ms | `ease-accelerate` | Dismiss |
| Toast appear | 300ms | `ease-spring` | Event trigger |
| Toast dismiss | 200ms | `ease-accelerate` | Auto/manual |
| Skeleton pulse | 1500ms | `ease-in-out` (infinite) | Loading state |
| Status badge update | 200ms | `ease-standard` | Data change |
| Kanban card reorder | 300ms | `ease-decelerate` | Drag end |
| Button press | 100ms | `ease-standard` | Active state |

---

## Loading States

### Skeleton Screens

Skeletons are required on every async data boundary. They must structurally match the real content they replace to prevent Cumulative Layout Shift (CLS).

**Skeleton Rules:**
- Use the `SkeletonComponent` atom exclusively — never raw CSS in components.
- Pulse animation: `background` transitions from `#F0EDED` → `#E5E2E1` (light mode).
- Duration: 1500ms infinite loop with `ease-in-out`.
- Skeleton shapes must approximate real content dimensions (same width, height, radius).

**Skeleton Variants by Context:**

| Context | Skeleton Shape |
|---|---|
| Metric card | 64px wide label rect + 32px tall number rect |
| Table row | Full-width rect, 40px height, 3 rows |
| Chart area | Full-width rect, 200px height |
| Kanban card | 220px × 120px rounded rect |
| Avatar | 40px × 40px circle |
| Nav item | 160px × 20px rect |

### Spinner

Used only for action feedback (button loading, form submit). Never used as a page loader — use skeletons instead.

---

## Error States

### Error Hierarchy

| Level | Display | Recovery |
|---|---|---|
| **Page-level** | Full-area error card with icon, title, message, and "Retry" button | User clicks retry |
| **Section-level** | Inline error card within the section container | User clicks retry |
| **Inline** | Form field validation message below input | User corrects input |
| **Toast** | Auto-dismiss error toast (top-right, 5s) | Automatic |
| **Offline banner** | Persistent top banner while offline | Automatic on reconnect |

### Error Card Anatomy

```
[Icon: AlertCircle — red]
[Title: "Unable to load orders"]
[Body: "Check your connection and try again."]
[Button: "Try Again" — secondary variant]
```

### Error Design Tokens

- Background: `--color-error-container` (`#ffdad6`)
- Text: `--color-on-error-container` (`#93000a`)
- Icon color: `--color-error` (`#ba1a1a`)
- Border radius: `--radius-md` (12px)

---

## Empty States

Empty states communicate that a section has no data — distinguishing it from a loading or error state.

### Empty State Anatomy

```
[Illustration: Simple line icon, 64px, on-surface-variant color]
[Title: "No orders yet"]
[Body: "Orders will appear here as they come in."]
[CTA (optional): "Create Order" — primary button]
```

### Rules

- Every list, table, and kanban column must have a defined empty state.
- Empty states are never shown during loading (use skeleton instead).
- Illustrations use Lucide icons scaled to 64px — no external image assets.
- Body copy must be actionable or explanatory — never just "No data".

---

## Atomic Design Component Map

### Atoms → Molecules

| Molecule | Atoms Used |
|---|---|
| `MetricCard` | Badge, Skeleton, Typography |
| `SearchBox` | Input, Spinner, Chip |
| `StatusBadge` | Badge |
| `FilterBar` | Button, Chip, Divider |
| `Pagination` | Button, Badge |
| `Alert` | Badge, Button |
| `NotificationItem` | Avatar, Badge, Typography |
| `ConnectionStatus` | Badge, Switch |
| `UserCard` | Avatar, Badge, Typography |
| `Breadcrumb` | Typography, Divider |
| `TableToolbar` | Button, SearchBox, FilterBar |
| `ConfirmationDialog` | Button, Typography |

### Molecules → Organisms

| Organism | Molecules / Atoms Used |
|---|---|
| `DataTable` | TableToolbar, Pagination, Skeleton, Badge |
| `ChartWrapper` | Skeleton, FilterBar, Typography |
| `StatisticsGrid` | MetricCard |
| `PageHeader` | Breadcrumb, Button, Badge |
| `KanbanLayout` | FilterBar, Pagination, Badge |
| `Modal` | Button, Typography |
| `Drawer` | Button, Typography |

---

## Accessibility

### Principles

This system is WCAG 2.1 AA compliant as a baseline target.

### Keyboard Navigation

- All interactive elements are reachable via `Tab` / `Shift+Tab`.
- `Enter` and `Space` activate buttons and interactive cards.
- `Escape` closes modals, drawers, and dropdowns.
- Arrow keys navigate lists, kanban columns, and menus.
- Focus is trapped inside modals and drawers while open (CDK `FocusTrap`).
- On modal close, focus returns to the trigger element.

### ARIA

| Context | ARIA Usage |
|---|---|
| Sidebar navigation | `role="navigation"`, `aria-label="Main navigation"` |
| Active nav link | `aria-current="page"` |
| Icon-only buttons | `aria-label="..."` |
| Live order updates | `aria-live="polite"` on kanban columns |
| Loading states | `aria-busy="true"` on loading containers |
| Error messages | `role="alert"` |
| Modals | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` |
| Progress bars | `role="progressbar"`, `aria-valuenow`, `aria-valuemax` |
| Status indicators | `aria-label` with full text (not just color) |

### Color Contrast

- All text on colored backgrounds meets minimum 4.5:1 contrast ratio (AA).
- Large text (18px+ regular, 14px+ bold) meets 3:1 minimum.
- Status colors (success, warning, error) are never communicated by color alone — always paired with an icon or text label.

### Focus Indicators

- All focusable elements have a visible `outline` that meets 3:1 contrast against the adjacent color.
- Default browser outline is replaced with: `outline: 2px solid var(--color-primary); outline-offset: 2px;`
- In high-contrast mode, the system defers to the OS focus indicator.

### Screen Reader Announcements

- Order status changes announce via `aria-live="polite"` region.
- Kitchen timer completions announce via `aria-live="assertive"`.
- Toast notifications are rendered in a persistent `aria-live` region.
- Page titles update on every route change via Angular's `Title` service.

---

## Future Scalability

### Design Token Evolution

- All tokens are defined in `styles.css` `@theme {}` block.
- Adding a new brand or tenant requires only a new token override file.
- Component classes reference only token names — never hardcoded values.

### Component Versioning

- Breaking changes to atoms require a versioned suffix: `ButtonV2Component`.
- Old version is deprecated but not removed until all consumers are migrated.

### Theme Extension

- New themes (e.g., `dark`, `high-contrast`) are implemented as CSS class overrides on `<html>`.
- No component code changes required to support new themes.

### Internationalisation

- All user-visible strings are isolated in component templates (no string literals in TypeScript).
- Ready for `@angular/localize` extraction without refactoring.

---

---

## Phase 4 — Kitchen Load Monitor

### New Feature Slice: `features/kitchen/`

The Kitchen Load Monitor is a fully independent feature slice that provides real-time kitchen capacity visibility. It follows the same layered architecture as all previous phases:

```
Presentation (components + page)
  → KitchenFacade
    → KitchenStore (Signals)
    → KitchenService (polling + WS)
      → KitchenRepository (HTTP)
      → FakeWebSocketService (WS events)
```

### Cross-Feature Integration

| Target | Integration |
|--------|------------|
| Orders Page | `<app-kitchen-status-banner>` inserted above Kanban — shows red/amber bar when kitchen load ≥ 70% |
| Orders Service | `createOrder()` auto-escalates new orders from `normal` → `priority` when `KitchenStore.isOverloaded()` is true |
| AI Assistant | No code change — Phase 3 handlers already seed `kitchen` severity recommendations that reference kitchen station data |

### Design Decisions

- **Per-station memoised signals** — `KitchenStore.getStation(id)` uses a `Map<StationId, Signal<KitchenStation|null>>` cache. Updating one station only re-renders that card (same pattern as `AiAssistantStore`).
- **Utilization ring** — CSS `conic-gradient` driven by `utilizationPercent`, no canvas or SVG required.
- **Pulse animation** — stations at `overloaded` status emit a `box-shadow` pulse keyframe every 1.5 s for urgent visual feedback.
- **Overload threshold** — `loadPercent ≥ 90` or `status === 'critical'` triggers `isOverloaded = true` which propagates to the Orders workspace automatically.
- **Polling + WS** — overview and queue poll every 15 s; station micro-updates arrive via WS every 8–15 s for a live feel without hammering the API.
- **`@defer (on viewport)`** — charts and activity-feed items below the fold are deferred until they enter the viewport, keeping INP low on initial render.

### Component Inventory

| Component | File | Responsibility |
|-----------|------|---------------|
| `KitchenStatusBannerComponent` | `kitchen-status-banner/` | Full-width dismissible alert bar (role="alert") |
| `KitchenMetricsBarComponent` | `kitchen-metrics-bar/` | 6 KPI tiles: Load, Chefs, Orders, Delayed, Avg Prep, Efficiency |
| `KitchenStationCardComponent` | `kitchen-station-card/` | Utilization ring + status badge + simulate buttons |
| `KitchenStationGridComponent` | `kitchen-station-grid/` | Responsive 2×3 grid of station cards |
| `KitchenQueuePanelComponent` | `kitchen-queue-panel/` | Scrollable active order queue with delay indicators |
| `KitchenActivityFeedComponent` | `kitchen-activity-feed/` | Reverse-chrono live WS event feed, items `@defer`'d on viewport |
| `KitchenLoadChartComponent` | `kitchen-load-chart/` | ApexCharts area (load timeline) + radial bar (per-station utilization) |
| `KitchenPageComponent` | `pages/kitchen-page/` | Layout orchestrator; calls `facade.initialize()` on `ngOnInit` |

### MSW Endpoints Added

| Method | URL | Description |
|--------|-----|-------------|
| `GET` | `/api/kitchen/overview` | Full kitchen overview with all 6 station records |
| `GET` | `/api/kitchen/stations` | Station array only |
| `GET` | `/api/kitchen/queue` | Active orders derived from `mockDb.orders` |
| `GET` | `/api/kitchen/events/history` | Last 20 seeded activity events |
| `POST` | `/api/kitchen/stations/:id/simulate` | Inject capacity event (overload/recover/offline/maintenance) |

### New WebSocket Event Types

- **`kitchen.station_update`** — emitted every 8–15 s with drift ±1 per station; triggers `store.updateStationLoad()`
- **`kitchen.capacity_alert`** — emitted every 45–90 s when any station load > 85%; triggers an activity feed entry

---

## Phase 5 — Advanced Product Search

### New Feature Slice: `features/inventory/`

The Inventory slice replaces its stub with a production-grade Product Search experience. It follows the identical layered architecture as prior phases:

```
Presentation (InventoryPageComponent)
  → ProductSearchFacade
    → ProductSearchStore (Signals + localStorage cache)
    → ProductSearchService (debounce + switchMap pipeline)
      → ProductRepository (HTTP)
```

### Design Decisions

- **Instant search with 300 ms debounce** — `ProductSearchService` pipes keystrokes through a `Subject → debounceTime(300) → distinctUntilChanged() → switchMap()` chain. This ensures only one in-flight HTTP call at a time and auto-cancels stale requests when the user types again.
- **2-minute result cache** — `ProductSearchStore` holds a `Map<cacheKey, { result, expiresAt }>`. Cache key = `query::filtersJson::page`. Cache hits skip the HTTP call entirely.
- **localStorage-backed recent searches** — `ProductSearchStore` persists up to 10 recent queries under `psd_recent_searches`. Loaded synchronously in the store constructor (compatible with SSR via try/catch guard).
- **CDK Virtual Scroll** — `ProductResultListComponent` uses `cdk-virtual-scroll-viewport` with `itemSize=116`. Renders only visible rows; handles 1 000+ products without jank.
- **`HighlightPipe`** — pure pipe in `shared/ui/pipes/highlight/`. Splits text on regex matches and wraps matched segments in `<mark class="search-highlight">` with proper HTML escaping for XSS safety. Placed in shared because any future feature may reuse it.
- **Fire-and-forget analytics** — a second `Subject` in `ProductSearchService` pipes analytics events through `debounceTime(1500)` to batch rapid queries. Failures silently swallowed (`catchError(() => EMPTY)`).
- **`@defer (on viewport)`** — the `SearchAnalyticsPanelComponent` is only rendered when it enters the viewport, keeping initial LCP clean.
- **Multi-select category filters** — represented as `string[]` in `SearchFilters`; sent as repeated `categories` query params on each request.
- **3-variant empty state** — `SearchEmptyStateComponent` renders different layouts for: initial (no query), no-results (active query + zero hits), and error states.

### Component Inventory

| Component | Pattern | Responsibility |
|-----------|---------|---------------|
| `SearchInputComponent` | Organism | `role="combobox"`, live suggestion dropdown, ↑↓ keyboard nav, Escape/Enter |
| `SearchFiltersComponent` | Molecule | Category pills (multi-select), In Stock toggle, active chip strip |
| `ProductResultCardComponent` | Molecule | `HighlightPipe` on name/SKU/description, price, stock badge, trend indicator |
| `ProductResultListComponent` | Organism | CDK Virtual Scroll viewport, result count with `aria-live`, infinite load trigger |
| `RecentSearchesComponent` | Molecule | History chips with individual remove + clear-all |
| `SearchAnalyticsPanelComponent` | Molecule | Top queries, zero-result queries, avg result count — `@defer (on viewport)` |
| `SearchEmptyStateComponent` | Atom | Three contextual empty-state variants |
| `InventoryPageComponent` | Template | Layout orchestrator; calls `facade.initialize()` on `ngOnInit` |

### MSW Endpoints Added

| Method | URL | Description |
|--------|-----|-------------|
| `GET` | `/api/products/search` | Full-text search (name, SKU, barcode, description) + category/inStock filters + pagination |
| `GET` | `/api/categories` | Distinct categories with product counts from `mockDb.menuItems` |
| `POST` | `/api/search/analytics` | Fire-and-forget analytics event sink (204 response) |

### Shared Additions

- **`HighlightPipe`** added to `shared/ui/pipes/highlight/` — reusable across any feature needing text-match highlighting.
- **`@angular/cdk`** installed for `CdkVirtualScrollViewport` and `CdkVirtualForOf`.

### Mock Data Expanded

- `MockMenuItem` interface now includes `barcode: string`.
- Seeded products expanded from 10 → 25 across 7 categories: Main Course, Appetizer, Pasta, Cocktail, Dessert, Wine, Non-Alcoholic.

---

## Phase 6 — Offline Support & Synchronization

### New Core Infrastructure: `core/offline/`

Phase 6 completes the offline skeleton that was scaffolded in Phase 0 and adds a full sync engine:

```
core/offline/
├── indexed-db.service.ts     (upgraded — 2 new stores)
├── network-status.service.ts (unchanged)
├── cache.service.ts          (NEW — TTL-aware IDB read/write wrapper)
├── offline-queue.service.ts  (ENHANCED — retry, dedup, failed tracking)
├── sync.store.ts             (NEW — aggregates all offline/sync signals)
└── offline-sync.facade.ts    (NEW — public surface for components)
```

### Offline Banner Component

`shared/ui/atoms/offline-banner/` — full-width contextual bar placed below the topbar. Four variants driven by `syncStatus` signal:

| Variant | Trigger | Colour |
|---------|---------|--------|
| Offline | `isOffline() === true` | Red |
| Syncing | `isSyncing() === true` | Amber |
| Error | `failedCount() > 0` | Red |
| Success | `syncStatus() === 'success'` | Green, auto-dismisses 3 s |

### Cache Strategy

| Store | Feature | TTL |
|-------|---------|-----|
| `orders-cache` | Orders repository | 5 min |
| `inventory-cache` | Products repository | 5 min |
| `dashboard-cache` | Overview repository | 3 min |

Read-through pattern: on HTTP success → `cache.put()`; on offline error → `cache.get()` → serve stale data (orders store sets `isStale = true`).

### Sync Queue Enhancements

- **Deduplication** — `contentHash = url+method+JSON.stringify(body)` prevents duplicate queued mutations
- **Retry with limit** — each item tracks `retryCount`; after `maxRetries = 3`, item moves to the `sync-failed` IDB store
- **Signals** — `queueCount`, `isSyncing`, `lastSyncedAt`, `failedCount` all reactive signals
- **FIFO replay** — items replayed in `queuedAt` ascending order on reconnect

### MSW Endpoints Added

| Method | URL | Purpose |
|--------|-----|---------|
| `GET` | `/api/health` | Health ping used by `NetworkStatusService` every 30 s |
| `POST` | `/api/network/simulate` | Dev tool: switch to `normal`/`slow`/`offline` mode |
| `GET` | `/api/network/status` | Dev tool: read current simulated mode |

*Last updated: Phase 6 — Offline Support & Synchronization.*

---

## Phase 8 Additions — Testing, Documentation & Production Polish

### Testing Architecture

All unit tests are co-located with the files they test. The test runner is **Vitest** via `@angular/build:unit-test`.

#### Test coverage by layer

| Layer | Files tested | Approach |
|---|---|---|
| **Stores** | ReportsStore, NotificationsStore, SettingsStore, OrdersStore, ProductSearchStore | Signal mutation tests, computed signal tests, edge cases |
| **Services** | ToastService, NotificationsService, ReportsService, OfflineQueueService | Mocked repositories, fakeAsync for timers/HTTP, WS emission tests |
| **Facades** | ReportsFacade, NotificationsFacade, SettingsFacade | Delegation tests, signal pass-through, optimistic update tests |
| **Components** | NotificationItemComponent, ReportsKpiStripComponent | Rendering, input bindings, output events, ARIA, loading states |

#### Testing patterns

- **Arrange-Act-Assert** — all tests follow this three-section structure
- **Mock providers** — `useValue: { ... }` provider pattern instead of `spyOn` for services with DI
- **`fakeAsync` + `tick()`** — all timer-based (ToastService auto-dismiss) and HTTP (fakeAsync-wrapped) tests use Angular's controlled time API
- **Factory helpers** — each spec file exports a `makeXxx()` factory function to avoid test data coupling

### Accessibility Improvements Applied

| Improvement | Location |
|---|---|
| Skip-to-content link | `main-layout.component.html` |
| `role="application"` + `aria-label` on root | `main-layout.component.html` |
| `aria-live="assertive"` + `role="log"` on toast container | `toast-container.component.html` |
| `aria-atomic` + `aria-relevant` on toast container | `toast-container.component.html` |
| `[attr.aria-label]="'Dismiss: ' + toast.title"` on dismiss button | `toast-container.component.html` |
| `<main aria-label="Main content area">` | `main-layout.component.html` |

### Documentation Deliverables

| Document | Status | Purpose |
|---|---|---|
| `README.md` | ✅ Rewritten | Installation, architecture, folder structure, features, decisions, limitations |
| `API.md` | ✅ Created | Every MSW endpoint with request/response shape |
| `CONTRIBUTING.md` | ✅ Created | Dev setup, conventions, PR process, code review checklist |
| `DESIGN.md` | ✅ Updated | Phase 8 testing and a11y additions |
| `ARCHITECTURE.md` | ✅ Updated | Phase 8 polish section |

*Last updated: Phase 8 — Testing, Documentation & Production Polish.*

## Final Phase — AI Operations Chat Assistant

Enterprise conversational Ops Copilot at `/ai-assistant` (extends existing Phase 3 feature folder). Phase 3 per-order panel remains intact.

### Surfaces

| Surface | Behavior |
|---|---|
| Left sidebar | History, pin/rename/delete, favorites, suggested prompts, search |
| Main thread | Welcome, streaming AI replies, typing indicator, retry, scroll-to-bottom |
| Composer | Chat input, send/cancel, voice + attachment placeholders (disabled) |

### Conversation UX

- Simulated token streaming via `AiStreamEngine` after `POST /api/ai/chat`
- Thinking steps (Analyzing Orders → Checking Kitchen → …)
- Markdown (headings, lists, code, tables) via `OpsMarkdownPipe`
- Rich blocks: KPI cards, station capacity card, tables, deep links, badges
- Follow-up suggestion chips

### Data source

`AiContextAggregator` snapshots live signals from OrdersStore, KitchenFacade, OverviewFacade, ReportsFacade, ProductSearchFacade, NotificationsFacade. Snapshot + intent is sent to MSW (no external LLM).

### Stores

| Store | Responsibility |
|---|---|
| `ChatStore` | Status, thinking step, composer, errors, follow-ups |
| `ConversationStore` | History, active thread, pin/search/rename |
| `PromptStore` | Suggested + favorite + recent prompts |

*Last updated: Final Phase — AI Operations Chat Assistant.*
