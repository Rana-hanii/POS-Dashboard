# ARCHITECTURE.md

> **Sahm Smart Restaurant POS Dashboard**
> Source of truth for all architectural decisions. Keep this document synchronized with the implementation at all times.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Folder Structure](#2-folder-structure)
3. [Architectural Decisions](#3-architectural-decisions)
4. [Feature-Based Architecture](#4-feature-based-architecture)
5. [Atomic Design](#5-atomic-design)
6. [Layered Architecture & Patterns](#6-layered-architecture--patterns)
7. [State Management](#7-state-management)
8. [Caching Strategy](#8-caching-strategy)
9. [Offline Strategy](#9-offline-strategy)
10. [Mock Backend Strategy](#10-mock-backend-strategy)
11. [Data Flow](#11-data-flow)
12. [SSR Strategy](#12-ssr-strategy)
13. [Performance Strategy](#13-performance-strategy)
14. [Testing Strategy](#14-testing-strategy)
15. [Scalability Strategy](#15-scalability-strategy)
16. [Future Improvements](#16-future-improvements)

---

## 1. Project Overview

| Property       | Value                              |
|----------------|------------------------------------|
| **Framework**  | Angular 21 (Standalone)            |
| **Language**   | TypeScript (strict mode)           |
| **Styling**    | Tailwind CSS v4 + CSS custom props |
| **State**      | Angular Signals + RxJS             |
| **SSR**        | Angular SSR + Express 5            |
| **Icons**      | Lucide Angular                     |
| **Charts**     | ApexCharts                         |
| **Mock API**   | MSW (Mock Service Worker)          |
| **Offline DB** | IndexedDB (via custom wrapper)     |
| **Testing**    | Vitest + Angular Testing Library   |
| **Lint/Format**| ESLint + Prettier                  |

**Business Context:** This is an operational dashboard used daily by cashiers, branch managers, kitchen staff, and customer support. It is not a consumer-facing ordering site. Architecture, reliability, and maintainability take precedence over visual novelty.

---

## 2. Folder Structure

```
src/
├── app/
│   │
│   ├── core/                          # Singleton, app-wide infrastructure
│   │   ├── layout/                    # Shell components (never business-aware)
│   │   │   ├── main-layout/
│   │   │   │   ├── main-layout.component.ts
│   │   │   │   └── main-layout.component.html
│   │   │   ├── sidebar/
│   │   │   │   ├── sidebar.component.ts
│   │   │   │   └── sidebar.component.html
│   │   │   └── topbar/
│   │   │       ├── topbar.component.ts
│   │   │       └── topbar.component.html
│   │   │
│   │   ├── guards/                    # Route guards
│   │   │   └── auth.guard.ts
│   │   │
│   │   ├── interceptors/              # HTTP interceptors
│   │   │   ├── error.interceptor.ts
│   │   │   └── offline.interceptor.ts
│   │   │
│   │   ├── providers/                 # App-level DI tokens & factories
│   │   │   └── app.tokens.ts
│   │   │
│   │   ├── mock/                      # Simulated backend (MSW + fake WS)
│   │   │   ├── data/
│   │   │   │   ├── orders.data.ts
│   │   │   │   ├── staff.data.ts
│   │   │   │   ├── inventory.data.ts
│   │   │   │   └── reports.data.ts
│   │   │   ├── handlers/
│   │   │   │   ├── orders.handlers.ts
│   │   │   │   ├── kitchen.handlers.ts
│   │   │   │   ├── inventory.handlers.ts
│   │   │   │   └── reports.handlers.ts
│   │   │   ├── mock-db.ts             # In-memory reactive data store
│   │   │   ├── msw-setup.ts           # MSW service worker registration
│   │   │   └── fake-websocket.service.ts
│   │   │
│   │   └── offline/                   # Offline queue & IndexedDB
│   │       ├── indexed-db.service.ts
│   │       ├── offline-queue.service.ts
│   │       └── network-status.service.ts
│   │
│   ├── shared/                        # Cross-feature reusable code
│   │   └── ui/
│   │       ├── atoms/                 # Indivisible UI primitives
│   │       │   ├── button/
│   │       │   ├── input/
│   │       │   ├── badge/
│   │       │   ├── avatar/
│   │       │   ├── spinner/
│   │       │   ├── skeleton/
│   │       │   ├── divider/
│   │       │   ├── progress/
│   │       │   ├── tooltip/
│   │       │   ├── chip/
│   │       │   ├── switch/
│   │       │   └── checkbox/
│   │       │
│   │       ├── molecules/             # Composed from atoms
│   │       │   ├── metric-card/
│   │       │   ├── search-box/
│   │       │   ├── status-badge/
│   │       │   ├── filter-bar/
│   │       │   ├── pagination/
│   │       │   ├── alert/
│   │       │   ├── confirmation-dialog/
│   │       │   ├── notification-item/
│   │       │   ├── connection-status/
│   │       │   ├── user-card/
│   │       │   ├── breadcrumb/
│   │       │   └── table-toolbar/
│   │       │
│   │       └── organisms/             # Complex, composed UI sections
│   │           ├── data-table/
│   │           ├── chart-wrapper/
│   │           ├── statistics-grid/
│   │           ├── page-header/
│   │           ├── kanban-layout/
│   │           ├── modal/
│   │           └── drawer/
│   │
│   ├── features/                      # Business domain modules
│   │   ├── overview/
│   │   ├── orders/
│   │   ├── kitchen/
│   │   ├── inventory/
│   │   ├── reports/
│   │   ├── settings/
│   │   ├── ai-assistant/
│   │   └── notifications/
│   │
│   ├── app.ts
│   ├── app.html
│   ├── app.css
│   ├── app.config.ts
│   ├── app.config.server.ts
│   ├── app.routes.ts
│   └── app.routes.server.ts
│
├── styles.css                         # Tailwind v4 + @theme tokens
├── index.html
├── main.ts
├── main.server.ts
└── server.ts
```

### Feature Internal Structure

Every feature follows an identical internal contract. Deviating from this structure requires an architectural review.

```
features/{feature-name}/
├── pages/                  # Routable page components (thin shells only)
│   └── {feature}-page/
│       ├── {feature}-page.component.ts
│       └── {feature}-page.component.html
│
├── components/             # Presentational components (business-aware, not routable)
│   └── {widget}/
│       ├── {widget}.component.ts
│       └── {widget}.component.html
│
├── store/                  # Signals-based state container
│   └── {feature}.store.ts
│
├── facade/                 # Public API of the feature — the only entry point for components
│   └── {feature}.facade.ts
│
├── services/               # Feature-specific business logic services
│   └── {feature}.service.ts
│
├── repositories/           # Data access layer — speaks to HTTP/MSW/IndexedDB
│   └── {feature}.repository.ts
│
├── models/                 # Domain entity interfaces
│   └── {entity}.model.ts
│
├── dto/                    # Data Transfer Object interfaces (raw API shape)
│   └── {entity}.dto.ts
│
├── adapters/               # DTO → Model transformations
│   └── {entity}.adapter.ts
│
├── constants/              # Feature-scoped constants
│   └── {feature}.constants.ts
│
├── types/                  # Feature-scoped type aliases and enums
│   └── {feature}.types.ts
│
├── utils/                  # Pure functions (no side effects, no DI)
│   └── {feature}.utils.ts
│
├── routes.ts               # Lazy-loaded route definitions for this feature
└── tests/                  # Unit + integration tests
    └── {feature}.spec.ts
```

---

## 3. Architectural Decisions

### ADR-001: Standalone Components Only
**Decision:** All components, directives, and pipes are standalone. `NgModule` is not used.
**Rationale:** Angular 17+ best practice. Enables tree-shaking, faster compilation, and clearer dependency graphs. Each component declares exactly what it needs.

### ADR-002: Signals for All UI State
**Decision:** `signal()`, `computed()`, `effect()`, and `linkedSignal()` are the default state primitives. `BehaviorSubject` and `ReplaySubject` are only used inside services that manage streams (WebSocket, polling) and are converted to signals at the boundary via `toSignal()`.
**Rationale:** Signals provide fine-grained reactivity with no subscription management overhead. They integrate natively with `OnPush` change detection.

### ADR-003: OnPush Change Detection Everywhere
**Decision:** `ChangeDetectionStrategy.OnPush` is mandatory on every component — no exceptions.
**Rationale:** Required for performance at scale. Combined with signals, this ensures components only re-render when their signal inputs change.

### ADR-004: Facade Pattern as Feature API
**Decision:** Components may only call Facades. They may not inject Stores, Repositories, or Services directly.
**Rationale:** Enforces a single boundary of entry into each feature. Simplifies testing (mock the facade). Decouples UI from business logic completely.

### ADR-005: Repository Pattern for Data Access
**Decision:** All HTTP calls, MSW calls, and IndexedDB reads/writes happen inside Repository classes. Nothing else touches the network.
**Rationale:** Repositories are the only place that knows whether data comes from a live API, MSW, or cache. Swapping the backend requires only changing the repository.

### ADR-006: Adapter Pattern for DTO Mapping
**Decision:** Raw API responses (DTOs) are mapped to domain models inside Adapters before entering the store. Components only ever see typed domain models.
**Rationale:** Decouples the application from API contract changes. DTOs and models evolve independently.

### ADR-007: Feature-Based Folder Structure
**Decision:** Code is organized by business domain feature, not by technical layer.
**Rationale:** Features can be developed, tested, and deployed independently. Prevents cross-feature coupling. Scales to large teams with ownership boundaries.

### ADR-008: MSW for API Simulation
**Decision:** Mock Service Worker intercepts HTTP requests at the network level. No `HttpClientTestingModule` in production code paths.
**Rationale:** MSW simulates realistic network behavior (latency, errors, partial failures). The application code is identical whether talking to MSW or a real backend.

### ADR-009: Lazy Loading for All Features
**Decision:** Every feature route uses `loadChildren()` or `loadComponent()`. Nothing is eager-loaded except the shell layout.
**Rationale:** Initial bundle contains only the shell. Feature code downloads on first navigation. Critical for POS terminals with limited bandwidth.

### ADR-010: `inject()` Function Over Constructor Injection
**Decision:** Use `inject(ServiceName)` in class body. Constructor parameters are not used for DI.
**Rationale:** Compatible with standalone components. More readable. Works in factory functions and injection contexts outside constructors.

---

## 4. Feature-Based Architecture

Features are the primary unit of code organization. Each feature is a self-contained vertical slice of the application — it owns its UI, state, business logic, and data access.

**Rules:**
- A feature may import from `shared/ui` and `core`.
- A feature must NOT import from another feature.
- Cross-feature communication happens through the URL (router navigation) or a shared signal in `core/providers`.
- Business components (e.g., `OrderCardComponent`, `KitchenTicketComponent`) live inside their feature and are never moved to `shared/ui`.

---

## 5. Atomic Design

Atomic design applies exclusively within `shared/ui/`. It is a design system concern, not a business logic concern.

```
Atoms → Molecules → Organisms → Templates (via core/layout)
```

| Level | Definition | Examples |
|-------|-----------|---------|
| **Atoms** | Single-responsibility, zero business knowledge | Button, Badge, Avatar, Input, Spinner, Skeleton, Divider, Chip |
| **Molecules** | Composed atoms that serve one UI pattern | MetricCard, SearchBox, StatusBadge, FilterBar, Pagination, Alert |
| **Organisms** | Complex sections composed from molecules | DataTable, ChartWrapper, Kanban, Modal, Drawer, PageHeader |

**Rule:** An atom must never import from a molecule or organism. Dependency flows downward only.

---

## 6. Layered Architecture & Patterns

### Data Flow Architecture

```
┌──────────────────────────────────────────────────────┐
│                   PRESENTATION LAYER                 │
│           Page Components, Feature Components        │
│         (calls Facade only — no direct DI)           │
└───────────────────────┬──────────────────────────────┘
                        │ inject(Facade)
┌───────────────────────▼──────────────────────────────┐
│                    FACADE LAYER                      │
│         Orchestrates Store + Service interactions    │
│         Exposes typed signals to the component       │
└─────────────┬─────────────────────┬─────────────────┘
              │ reads/writes        │ calls
┌─────────────▼──────────┐  ┌──────▼─────────────────┐
│     SIGNALS STORE      │  │   FEATURE SERVICE       │
│  signal(), computed()  │  │  Pure business logic    │
│  Single source of truth│  │  No HTTP, no state      │
└─────────────────────────┘  └──────┬─────────────────┘
                                    │ delegates
              ┌─────────────────────▼─────────────────┐
              │           REPOSITORY LAYER             │
              │    HTTP | MSW | IndexedDB | Cache      │
              │  Returns DTOs → Adapter → Model        │
              └─────────────────────┬─────────────────┘
                                    │
              ┌─────────────────────▼─────────────────┐
              │           MOCK BACKEND                 │
              │   MSW handlers + Fake WebSocket        │
              │   In-memory DB + IndexedDB queue       │
              └───────────────────────────────────────┘
```

### Facade Pattern

```typescript
// features/orders/facade/orders.facade.ts
@Injectable({ providedIn: 'root' })
export class OrdersFacade {
  private readonly store = inject(OrdersStore);
  private readonly service = inject(OrdersService);

  // Signals exposed to components (read-only views)
  readonly orders = this.store.orders.asReadonly();
  readonly activeFilter = this.store.activeFilter.asReadonly();
  readonly isLoading = this.store.isLoading.asReadonly();

  loadOrders(): void { /* delegates to service → repository */ }
  updateOrderStatus(id: string, status: OrderStatus): void { /* ... */ }
  setFilter(filter: OrderFilter): void { /* ... */ }
}
```

### Repository Pattern

```typescript
// features/orders/repositories/orders.repository.ts
@Injectable({ providedIn: 'root' })
export class OrdersRepository {
  private readonly http = inject(HttpClient);

  getOrders(): Observable<OrderDto[]> {
    return this.http.get<OrderDto[]>('/api/orders');
  }

  updateOrder(id: string, patch: Partial<OrderDto>): Observable<OrderDto> {
    return this.http.patch<OrderDto>(`/api/orders/${id}`, patch);
  }
}
```

### Adapter Pattern

```typescript
// features/orders/adapters/order.adapter.ts
export function adaptOrder(dto: OrderDto): Order {
  return {
    id: dto.id,
    orderNumber: `#${dto.order_number}`,
    status: dto.status as OrderStatus,
    tableNumber: dto.table_number,
    items: dto.line_items.map(adaptOrderItem),
    createdAt: new Date(dto.created_at),
    totalAmount: dto.total_cents / 100,
  };
}
```

---

## 7. State Management

### Signal Store Pattern

Each feature owns a singleton signals store. The store is a plain injectable class — not NgRx, not a third-party library.

```typescript
// features/orders/store/orders.store.ts
@Injectable({ providedIn: 'root' })
export class OrdersStore {
  readonly orders = signal<Order[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly activeFilter = signal<OrderFilter>('dine-in');

  // Derived state — never stored, always computed
  readonly filteredOrders = computed(() =>
    this.orders().filter(o => o.type === this.activeFilter())
  );

  readonly ordersByStatus = computed(() => {
    const all = this.filteredOrders();
    return {
      new: all.filter(o => o.status === 'new'),
      inProgress: all.filter(o => o.status === 'in-progress'),
      ready: all.filter(o => o.status === 'ready'),
      delivered: all.filter(o => o.status === 'delivered'),
    };
  });
}
```

### Signal Decision Matrix

| Use Case | Primitive | Notes |
|---|---|---|
| Mutable UI state | `signal()` | Filter selection, form values, toggle states |
| Derived/computed data | `computed()` | Filtered lists, totals, aggregates |
| Linked reactive state | `linkedSignal()` | Reset filter when parent changes |
| Side effects | `effect()` | Start polling, log analytics, sync to storage |
| Stream → Signal bridge | `toSignal()` | WebSocket events, polling observables |
| Debounced input | `RxJS debounceTime` | Search box, not signals |
| Retry with backoff | `RxJS retry` | HTTP errors, WS reconnect |
| Streaming AI response | `RxJS` | Chunked SSE responses |

---

## 8. Caching Strategy

### Three-Layer Cache

```
Request
  ↓
Memory Cache (signal in store — process lifetime)
  ↓ miss
TTL Cache (Map<key, {data, expiresAt}> in repository)
  ↓ miss
IndexedDB (persistent, survives page reload)
  ↓ miss
Network (HTTP / MSW)
```

### Rules

- **Memory Cache:** Signals store acts as the first cache. If data is in the store, no HTTP call is made.
- **TTL Cache:** Applied in repositories for non-real-time data (staff, inventory). Default TTL: 5 minutes.
- **IndexedDB:** Used for offline support and restoring state on app reload. Written after every successful network response.
- **Real-time data** (orders, kitchen): always fetched from network/WS. No TTL.

---

## 9. Offline Strategy

### Architecture

```
User Action
  ↓
OfflineQueueService checks NetworkStatusService
  ↓ online → execute immediately
  ↓ offline → enqueue to IndexedDB queue
  ↓
NetworkStatusService detects reconnect
  ↓
OfflineQueueService dequeues + replays in order
  ↓ success → remove from queue
  ↓ failure → retry with exponential backoff (max 3)
  ↓
OfflineInterceptor blocks duplicate requests
```

### Key Services

| Service | Responsibility |
|---|---|
| `NetworkStatusService` | Monitors `navigator.onLine` + periodic pings. Exposes `isOnline` signal. |
| `OfflineQueueService` | Enqueues pending mutations to IndexedDB. Replays on reconnect. |
| `IndexedDbService` | Typed wrapper around IndexedDB for offline queue and cache persistence. |
| `OfflineInterceptor` | Intercepts outgoing HTTP. Routes offline to queue. Deduplicates queued requests. |

### SSR Guard

All offline services are guarded with `isPlatformBrowser()`. They no-op on the server.

---

## 10. Mock Backend Strategy

### MSW (Mock Service Worker)

- Registered in `src/main.ts` (browser-only, behind `isPlatformBrowser` guard).
- Handlers live in `core/mock/handlers/` organized by domain.
- Simulates realistic latency (150–400ms random delay on all responses).
- Simulates error states (5% random failure rate on write operations).

### Fake WebSocket Service

- Implemented as an RxJS `Subject<OrderEvent>` on a `setInterval` timer.
- Emits order state transitions every 3–8 seconds (random).
- Exposed as an `Observable<OrderEvent>` — consumers use `toSignal()`.
- Automatically stops emitting when `isPlatformBrowser()` is false.

### Mock Database

- A plain TypeScript object store in `core/mock/mock-db.ts`.
- Seeded with realistic restaurant data (orders, staff, menu items, reports).
- MSW handlers read from and write to this store.
- All mock data is typed — no `any`.

### Data Volumes (for realistic simulation)

| Entity | Seed Count |
|---|---|
| Active orders | 20–40 |
| Menu items | 120+ |
| Staff members | 15 |
| Recent reports | 30 days |
| Notifications | 10–20 |

---

## 11. Data Flow

### Real-time Order Updates

```
FakeWebSocketService (setInterval)
  ↓ emits OrderEvent
OrdersRepository.streamOrderEvents(): Observable<OrderEvent>
  ↓ toSignal()
OrdersStore.orders signal updated
  ↓ computed() auto-updates ordersByStatus
  ↓ OnPush components re-render only affected columns
```

### User-Triggered Actions

```
Component button click
  ↓ calls OrdersFacade.updateOrderStatus(id, status)
  ↓ OrdersFacade → OrdersService.updateStatus()
  ↓ OrdersService → OrdersRepository.updateOrder(id, patch)
  ↓ Repository → HTTP PATCH /api/orders/{id}
  ↓ MSW intercepts → updates MockDb → returns OrderDto
  ↓ Adapter: OrderDto → Order model
  ↓ OrdersStore.orders.update() — replaces order in array
  ↓ computed() re-evaluates → component re-renders
```

### Search Flow (debounced)

```
User types in SearchBox
  ↓ Subject<string>.next(term)
  ↓ debounceTime(300ms) + distinctUntilChanged()
  ↓ switchMap → InventoryRepository.search(term)
  ↓ MSW returns filtered InventoryDto[]
  ↓ Adapter maps to Item[]
  ↓ InventoryStore.items.set(results)
  ↓ component re-renders with highlights
```

---

## 12. SSR Strategy

### Render Mode per Route

| Route | Render Mode | Reason |
|---|---|---|
| `/overview` | `Client` | Real-time signals, charts |
| `/orders` | `Client` | Live WebSocket, kanban |
| `/kitchen` | `Client` | Live timers, real-time |
| `/inventory` | `Prerender` | Mostly static catalog |
| `/reports` | `Client` | Dynamic date ranges |
| `/settings` | `Prerender` | Static configuration UI |

### Browser-Only Code Guard

All browser APIs are wrapped:

```typescript
// core/providers/app.tokens.ts
export const IS_BROWSER = new InjectionToken<boolean>('IS_BROWSER', {
  providedIn: 'root',
  factory: () => isPlatformBrowser(inject(PLATFORM_ID)),
});
```

Services that use `window`, `IndexedDB`, `WebSocket`, or `localStorage` check `inject(IS_BROWSER)` before executing.

---

## 13. Performance Strategy

### Rendering

- `OnPush` on every component — mandatory, enforced by ESLint rule.
- `trackBy` on every `@for` directive: `track order.id`.
- `@defer` for all below-the-fold content (charts, tables, secondary panels).
- Virtual scroll (`CdkVirtualScrollViewport`) for lists > 50 items.

### Bundle

- All features lazy-loaded (`loadChildren()`).
- Shared atoms imported individually — no barrel re-exports of full libraries.
- `NgOptimizedImage` for all `<img>` tags.

### Data

- `computed()` signals memoize derived state — no redundant recalculation.
- Debounced search prevents per-keystroke HTTP calls.
- TTL cache prevents redundant network requests for stable data.
- `distinctUntilChanged()` on all observables to filter no-op emissions.

### Metrics Targets

| Metric | Target |
|---|---|
| LCP | < 2.5s |
| INP | < 200ms |
| CLS | < 0.1 |
| Bundle (initial) | < 150kb gzipped |

---

## 14. Testing Strategy

### Pyramid

```
Unit Tests (80%)         — Stores, Services, Repositories, Adapters, Utils
Integration Tests (15%)  — Facade + Store + Repository together (MSW)
E2E Tests (5%)           — Critical user journeys (orders, kitchen)
```

### Unit Test Rules

- Follow **Arrange–Act–Assert** strictly.
- Test stores in isolation: set signal, call method, assert new signal value.
- Test adapters with raw DTO fixtures → expected model output.
- Test utils as pure functions — no Angular testing utilities needed.
- Mock facades in component tests — components should never require a real store.

### Repository Tests

- Use MSW in tests exactly as in production — no `HttpClientTestingModule`.
- Test success paths, error paths, and timeout scenarios.

### File Convention

```
features/orders/tests/
├── orders.store.spec.ts
├── orders.facade.spec.ts
├── orders.repository.spec.ts
├── order.adapter.spec.ts
└── orders-page.component.spec.ts
```

---

## 15. Scalability Strategy

### Team Scaling

- Features are fully self-contained vertical slices — two teams can own `orders` and `kitchen` with zero file conflicts.
- `shared/ui` is owned by a design system team; features consume but do not modify it.
- Facades provide stable component contracts — UI team and backend team can work in parallel.

### Feature Flags

- Implemented as a `FeatureFlagService` reading from environment or API.
- New features are gated behind flags — deployed but dark until enabled.

### API Evolution

- DTOs absorb API changes. Adapters isolate models from breaking changes.
- Adding a new field requires: update DTO → update adapter → update model → update component (no store or repository changes needed for additive changes).

### New Feature Checklist

1. Create `features/{name}/` with full internal structure.
2. Add route to `app.routes.ts` (lazy).
3. Add nav item to `sidebar.component.ts`.
4. Add MSW handlers to `core/mock/handlers/`.
5. Add seed data to `core/mock/data/`.
6. Write store, facade, repository, adapter.
7. Write tests for each layer.
8. Update `ARCHITECTURE.md` and `DESIGN.md`.

---

## 16. Future Improvements

| Area | Improvement |
|---|---|
| **State** | Migrate feature stores to `@ngrx/signals` store when stable |
| **Backend** | Replace MSW with real REST/GraphQL API — only repositories change |
| **Real-time** | Replace fake WS with `socket.io` client — only `FakeWebSocketService` changes |
| **Auth** | Add JWT interceptor + route guards once auth service is available |
| **i18n** | Add Angular `@angular/localize` — all user-facing strings already use a single interpolation layer |
| **Testing** | Add Playwright E2E suite for critical order and kitchen flows |
| **PWA** | Add `@angular/pwa` for installable app + push notifications |
| **Multi-branch** | Replace singleton mock DB with branch-scoped API prefix |
| **Dark Mode** | Dark theme tokens already defined in `DESIGN.md` — implement via CSS class toggle |

---

---

## 17. Phase 5 — Advanced Product Search: Architectural Notes

### Search Pipeline

```
keystroke
  → ProductSearchService._querySubject.next(q)
    → debounceTime(300)
    → distinctUntilChanged()
    → tap(q => store.setQuery(q))
    → switchMap(q => {
         cacheKey = store.cacheKey()
         if (store.getCached(cacheKey)) → of(cached)   // zero HTTP calls
         else → repo.getProducts(params)
       })
    → tap(result => store.writeCache(key, result) + store.setSearchResult(result))
    → catchError(() => store.setError(true))
```

`switchMap` cancels in-flight HTTP when a newer query arrives. Combined with `debounceTime(300)`, this limits network traffic to at most one request per 300 ms per query burst.

### Result Cache

```
ProductSearchStore._cache: signal<ReadonlyMap<string, CachedResult>>

CachedResult = { result: SearchResult; expiresAt: number }
TTL = 2 minutes
cacheKey = `${query}::${JSON.stringify(filters)}::${page}`
```

Cache is per-component-lifetime (signals live in `providedIn: 'root'` service). Cache entries are evicted lazily on the next read if `Date.now() > expiresAt`. No separate timer is needed.

### Analytics Pipeline (fire-and-forget)

```
tap(result) → _analyticsSubject.next({ query, resultCount, durationMs })
                → debounceTime(1500)
                → switchMap → repo.trackAnalytics(event)
                → catchError(() => EMPTY)   // never surface to user
```

Debouncing at 1 500 ms batches rapid result changes (e.g., backspace typing) into a single server event.

### Virtual Scroll

`CdkVirtualScrollViewport` with `itemSize=116` renders only visible rows. `(scrolledIndexChange)` fires when scroll index changes; the component triggers `facade.loadMore()` when within 5 items of the last loaded row.

### localStorage Contract

| Key | Type | Max entries |
|-----|------|-------------|
| `psd_recent_searches` | `RecentSearch[]` | 10 |

All reads/writes are wrapped in `try/catch` to guard against SSR (no `localStorage`) and storage quota errors.

### New Dependencies

| Package | Reason |
|---------|--------|
| `@angular/cdk` | `CdkVirtualScrollViewport` + `CdkVirtualForOf` for virtual list |

---

## 18. Phase 6 — Offline Support & Synchronization: Architectural Notes

### IndexedDB Schema (v2)

| Store | Purpose |
|-------|---------|
| `offline-queue` | Pending mutating requests (POST/PUT/PATCH/DELETE) |
| `orders-cache` | Stale read cache for orders list (TTL 5 min) |
| `inventory-cache` | Stale read cache for product search results (TTL 5 min) |
| `dashboard-cache` | Stale read cache for overview metrics (TTL 3 min) |
| `sync-failed` | Permanently failed requests (exceeded maxRetries = 3) |

Version bumped from 1 → 2 in `indexed-db.service.ts`. IDB `onupgradeneeded` adds new stores automatically on first open after upgrade.

### Cache Service Contract

```typescript
// Write-behind (non-blocking, fire-and-forget from tap())
void cache.put('orders-cache', 'orders-list', orders, CACHE_TTL.ORDERS);

// Read-through (on offline error)
const stale = await cache.get<Order[]>('orders-cache', 'orders-list');
// Returns null when expired (lazy eviction) or missing
```

TTL eviction is lazy — expired entries are detected on read and deleted in background. No background sweep timer needed.

### Sync Queue State Machine

```
enqueue(request)
  → dedup check (contentHash in queue)
  → IDB put with retryCount = 0
  → queueCount++

reconnect (isOnline becomes true)
  → replayQueue()
    → isSyncing = true
    → FIFO order, sequential
    → success → IDB delete, queueCount--
    → failure → retryCount++
      → retryCount < maxRetries → IDB update, break (retry next reconnect)
      → retryCount >= maxRetries → move to sync-failed, failedCount++
    → isSyncing = false, lastSyncedAt = now
```

### SyncStatus Computed Signal

```
syncStatus = computed(() => {
  if (isSyncing())                              → 'syncing'
  if (failedCount() > 0)                        → 'error'
  if (!isOnline())                              → 'idle'
  if (lastSyncedAt() && queueCount() === 0)     → 'success'
  default                                        → 'idle'
})
```

The `success` state transitions back to `idle` when a new queued item arrives. The banner auto-dismisses after 3 s in the `success` state.

### Read-Through Cache Flow

```
Repository.getOrders()
  → HTTP GET /api/orders
    → online  → response → tap: cache.put() [non-blocking] → emit orders
    → offline → interceptor throws → service catches
                → repo.getCachedOrders() → IDB read
                  → hit (not expired) → emit stale orders; store.setStale(true)
                  → miss / expired    → store.setError(true)
```

The stale indicator (`isStale`) can be exposed in the UI to inform users that data may be outdated.

### Deduplication

Content hash = `${method}::${url}::${JSON.stringify(body)}`. Before enqueuing, `getAll(QUEUE_STORE)` is fetched and checked — if a request with the same hash exists, the new request is silently dropped. This prevents double-submission if a user clicks "Save" multiple times while offline.

---

## Phase 7 Additions — Reports, Notifications & Settings

### Reports Module (`features/reports/`)

Full layered slice: `Model → DTO → Adapter → Repository → Store → Service → Facade → Components → Page`.

- **ReportsRepository**: HTTP calls to 5 existing MSW endpoints; all responses adapted via pure adapter functions.
- **ReportsStore**: Signals for metrics, hourly/daily revenue series, staff list, kitchen analytics, order breakdown, loading and error states, active tab, period and revenueView toggles.
- **ReportsService**: Parallel `forkJoin` of all 5 endpoints; single loading/error state; re-fetchable via `refresh()`.
- **ReportsFacade**: `exportCsv()` uses Blob + `URL.createObjectURL`; no external CSV library.
- **ApexCharts**: `RevenueTrendChartComponent` (area) and `OrderBreakdownChartComponent` (donut) — both wrapped in `@defer (on viewport)` for performance.

### Notifications Module (`features/notifications/`)

Full layered slice + real-time WS integration.

- **NotificationsStore**: `filteredNotifications` computed signal updates when filter or list changes; `unreadCount` counts non-archived, non-read items.
- **NotificationsService**: Loads all on `initialize()`; subscribes to WS `notification.new` events via `FakeWebSocketService.events$`; calls `ToastService.show()` on each WS event.
- **FakeWebSocketService**: Added `NotificationNewEvent` type + random emission every 20–45 s from 8 realistic templates.
- **MSW handlers**: Added `POST /api/notifications/:id/archive` and `DELETE /api/notifications/all`; removed duplicate `/api/health`.
- **TopbarComponent**: Now injects `NotificationsFacade` and displays a live numeric badge (capped at "9+") on the bell icon.

### Settings Module (`features/settings/`)

Pure client-side; no HTTP or MSW.

- **SettingsStore**: Loads from `localStorage` in constructor (guarded by `IS_BROWSER`); persists on every signal change via `effect()` + `untracked()` to avoid circular reactivity; applies `theme-light`/`theme-dark` CSS class to `document.documentElement` and `data-density` attribute.
- **SettingsFacade**: Thin pass-through; `resetDefaults()` restores `DEFAULT_SETTINGS`.
- **SyncSettingsComponent**: Reuses `OfflineSyncFacade` from Phase 6 for queue status and sync controls.

### Toast System (`shared/ui/`)

- **ToastService**: `signal<Toast[]>()` queue capped at 5; auto-dismiss after 4 s via `setTimeout`.
- **ToastContainerComponent**: Fixed bottom-right overlay; slide-in animation; per-type colour coding; wires itself to `NotificationsService` in `ngOnInit` via `registerToast()` to avoid circular DI.
- Mounted in `MainLayoutComponent` as a global singleton outside the router outlet.

### Build Changes

- `angular.json`: Disabled SSR prerendering (`prerender: false`) since it is a SPA POS dashboard. Removed `server`/`ssr` entries from `options`; font inlining disabled (`optimization.fonts: false`) to avoid CI build failures when offline. Component style budgets raised to 12 kB warning / 20 kB error.

*Last updated: Phase 7 — Reports, Notifications & Settings.*

---

## 9. Phase 8 — Testing, Documentation & Production Polish

### 9.1 Test Architecture

All tests use **Vitest** (via `@angular/build:unit-test`) with Angular `TestBed`. No separate test config is needed — the Angular build toolchain handles test discovery.

#### Co-location convention

Spec files are co-located with their source:
```
feature/store/orders.store.ts
feature/store/orders.store.spec.ts   ← same folder
```

#### New spec files added

| File | Coverage |
|---|---|
| `reports/store/reports.store.spec.ts` | 15 tests: initial state, mutators, computed `activeRevenueData` switching |
| `notifications/store/notifications.store.spec.ts` | 18 tests: `unreadCount`, `filteredNotifications`, mark read, archive, clearAll, prepend |
| `settings/store/settings.store.spec.ts` | 14 tests: defaults, localStorage round-trip, theme/density mutators, `resetDefaults` |
| `orders/store/orders.store.spec.ts` | 22 tests: search, filters, sort, kanban counts, priority, `nextStatus`, `hasActiveFilters` |
| `inventory/store/product-search.store.spec.ts` | 20 tests: cache key reactivity, suggestions dedup, recent searches, cache read/write |
| `shared/ui/services/toast.service.spec.ts` | 12 tests: queue cap, dismiss, auto-dismiss timer, multiple independent timers |
| `notifications/services/notifications.service.spec.ts` | 12 tests: initialize, optimistic updates, WS event handling, toast registration |
| `reports/services/reports.service.spec.ts` | 10 tests: `forkJoin` orchestration, error state, `refresh` re-fetches |
| `core/offline/offline-queue.service.spec.ts` | 12 tests: deduplication, replay, failure tracking, `clearQueue`/`clearFailed` |
| `reports/facade/reports.facade.spec.ts` | 10 tests: period change → refresh, revenue view switching, CSV export |
| `notifications/facade/notifications.facade.spec.ts` | 9 tests: delegation, signal pass-through |
| `settings/facade/settings.facade.spec.ts` | 10 tests: delegation, `resetDefaults` idempotency |
| `notifications/components/notification-item/notification-item.component.spec.ts` | 12 tests: rendering, unread state, output events |
| `reports/components/reports-kpi-strip/reports-kpi-strip.component.spec.ts` | 9 tests: KPI values, loading skeletons, delta class binding |

#### Total: ~175 unit tests

### 9.2 Accessibility Improvements

| Change | Files |
|---|---|
| Skip-to-content link (`<a class="skip-link" href="#main-content">`) | `main-layout.component.html` |
| `role="application"` + `aria-label="Sahm POS Dashboard"` on root `div` | `main-layout.component.html` |
| `<main aria-label="Main content area">` | `main-layout.component.html` |
| Toast container: `aria-live="assertive"`, `role="log"`, `aria-atomic="false"`, `aria-relevant="additions removals"` | `toast-container.component.html` |
| Dismiss button: `[attr.aria-label]="'Dismiss: ' + toast.title"` | `toast-container.component.html` |

### 9.3 Documentation Added

| Document | Description |
|---|---|
| `README.md` | Completely rewritten — architecture diagram, folder structure, feature matrix, tech stack, installation, testing guide, performance strategies, accessibility, project decisions, known limitations, future roadmap |
| `API.md` | Full MSW endpoint reference — every route with method, query params, request body, response shapes, and error codes |
| `CONTRIBUTING.md` | Developer guide — setup, naming conventions, 5-layer feature creation checklist, testing standards, commit message format, PR process, code review checklist |

*Last updated: Phase 8 — Testing, Documentation & Production Polish.*


## Final Phase — AI Operations Chat Assistant

### Layering

```
AiAssistantPage → AiOpsChatFacade → AiOpsChatService
  → ChatStore / ConversationStore / PromptStore
  → AiContextAggregator (domain facades/stores)
  → AiOpsChatRepository → MSW /api/ai/*
  → AiStreamEngine (client-side progressive reveal)
```

Phase 3 `AiAssistantStore` / order panel endpoints are unchanged.

### MSW

| Method | Path | Notes |
|---|---|---|
| POST | `/api/ai/chat` | Intent + context → markdown + blocks; 8% 503 |
| GET | `/api/ai/history` | In-memory conversations |
| GET | `/api/ai/prompts` | Suggested prompt catalog |
| POST | `/api/ai/conversation` | Persist conversation |

### Cache

IndexedDB store `ai-ops-cache` (DB v3) via `CacheService` for history/prompts/last response.

### Tests

ChatStore, ConversationStore, PromptStore, AiStreamEngine, AiContextAggregator intents, OpsMarkdownPipe.

*Last updated: Final Phase — AI Operations Chat Assistant.*
