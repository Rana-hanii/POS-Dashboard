# Sahm Smart Restaurant POS Dashboard

> A production-grade, enterprise-quality Point-of-Sale dashboard built with Angular 21, Angular Signals, and a fully-typed layered architecture. Designed as a reference implementation for senior frontend engineering.

For the **hiring quest submission** (demo video and reviewer quick start), see **[SUBMISSION.md](./SUBMISSION.md)**.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Running the App](#running-the-app)
- [Testing](#testing)
- [Mock Backend (MSW)](#mock-backend-msw)
- [Performance](#performance)
- [Accessibility](#accessibility)
- [Project Decisions](#project-decisions)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## Features

| Module | Capabilities |
|---|---|
| **Dashboard Overview** | Revenue KPIs, order volume, popular items, staff feed |
| **Live Orders Workspace** | Real-time Kanban board (New → In Progress → Ready → Delivered → Completed), filters, search, priority management |
| **Kitchen Load Monitor** | Station-level heat map, order queue by station, busy-hour analytics, activity feed |
| **AI Order Assistant** | Per-order analysis panel in Live Orders drawer (Phase 3) |
| **AI Operations Chat** | Conversational ops copilot at `/ai-assistant` — streaming answers from live dashboard state (Final Phase) |
| **Product Search** | Instant search, debouncing, highlight matches, category filters, recent history, keyboard nav, CDK virtual scroll on product grid |
| **Reports** | Revenue trend charts (ApexCharts), order-type breakdown, staff performance table, kitchen analytics, CSV export, date filters |
| **Notifications** | Real-time alerts (fake WebSocket), unread counter, toast system, priority filter, archive, clear all |
| **Settings** | Theme (light/dark/system), density, notification preferences, polling interval, language, offline sync control |
| **Offline Mode** | Network detection, request queue, retry engine, IndexedDB persistence + in-memory cache |

---

## Architecture

The project follows a strict **5-layer architecture** that mirrors how enterprise SaaS teams organize code at scale:

```
┌──────────────────────────────────────────────────────────┐
│  PRESENTATION LAYER  (Components + Templates)            │
│  Atoms → Molecules → Organisms → Pages (Atomic Design)   │
├──────────────────────────────────────────────────────────┤
│  FACADE LAYER  (Feature Public API)                      │
│  Single entry point per feature, signals only             │
├──────────────────────────────────────────────────────────┤
│  SIGNALS STORE  (Reactive State)                         │
│  Private writeable, public readonly signals + computed()  │
├──────────────────────────────────────────────────────────┤
│  REPOSITORY LAYER  (Data Access)                         │
│  HTTP calls, DTOs → domain adapters, cache decorating     │
├──────────────────────────────────────────────────────────┤
│  MOCK BACKEND  (MSW + In-Memory DB)                      │
│  Realistic delays, query params, error simulation         │
└──────────────────────────────────────────────────────────┘
```

### Key patterns

- **Facade Pattern** — Every feature exposes one `*Facade` class. Components never touch stores or repositories directly.
- **Repository Pattern** — All HTTP calls live in `*Repository` classes; they return domain models (never raw DTOs).
- **Adapter Pattern** — `*adapter.ts` files convert DTOs → domain models at the repository boundary.
- **Signals-first State** — Angular Signals replace `BehaviorSubject` everywhere: `signal()`, `computed()`, `effect()`.
- **Atomic Design** — UI components are organised into Atoms → Molecules → Organisms; pages orchestrate organisms.

---

## Folder Structure

```
src/
├── app/
│   ├── core/
│   │   ├── guards/           # Route guards
│   │   ├── interceptors/     # Offline, auth interceptors
│   │   ├── layout/           # MainLayout, Sidebar, Topbar, OfflineBanner
│   │   ├── mock/             # MSW handlers, FakeWebSocketService, mock-db
│   │   ├── offline/          # NetworkStatusService, OfflineQueueService, CacheService, IndexedDbService
│   │   └── providers/        # IS_BROWSER token, app.config
│   │
│   ├── features/
│   │   ├── ai-assistant/     # Phase 3 order AI + Final Phase Ops Chat
│   │   │   ├── adapters/
│   │   │   ├── dto/
│   │   │   ├── facade/
│   │   │   ├── models/
│   │   │   ├── repositories/
│   │   │   ├── services/
│   │   │   ├── store/
│   │   │   ├── components/
│   │   │   └── pages/
│   │   ├── dashboard/        # Phase 1
│   │   ├── inventory/        # Phase 5 — Product Search
│   │   ├── kitchen/          # Phase 4
│   │   ├── notifications/    # Phase 7
│   │   ├── orders/           # Phase 2
│   │   ├── overview/         # Phase 1
│   │   ├── reports/          # Phase 7
│   │   └── settings/         # Phase 7
│   │
│   └── shared/
│       └── ui/
│           ├── atoms/        # Toast, Spinner, Icon wrappers
│           ├── molecules/    # Search inputs, filter chips
│           ├── organisms/    # Data tables, chart wrappers
│           ├── pipes/        # HighlightPipe, CurrencyPipe wrappers
│           └── services/     # ToastService
│
├── environments/
└── main.ts
```

---

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Angular 21 (Standalone, Signals, `@defer`) |
| State | Angular Signals (`signal`, `computed`, `effect`) |
| Styling | Tailwind CSS v4 + CSS Custom Properties |
| Charts | ApexCharts via `ng-apexcharts` |
| Icons | Lucide Angular |
| Mock API | Mock Service Worker (MSW) |
| Offline Cache | IndexedDB (`idb` library) + in-memory TTL cache |
| Testing | Vitest + Angular `TestBed` |
| Build | Angular CLI + Vite |

---

## Installation

### Prerequisites

- Node.js ≥ 20
- npm ≥ 10

### Steps

```bash
# 1. Clone the repository
git clone <repo-url>
cd Restaurant-POS-Dashboard

# 2. Install dependencies
npm install

# 3. Register MSW service worker
npx msw init public/ --save

# 4. Start the dev server
npm start
```

Open [http://localhost:4200](http://localhost:4200)

---

## Running the App

```bash
# Development server (with HMR)
npm start

# Production build
npm run build

# Run tests (Vitest)
npm test

# Build and serve production
npx http-server dist/Restaurant-POS-Dashboard/browser -p 8080
```

---

## Testing

The project uses **Vitest** via `@angular/build:unit-test` with Angular `TestBed`.

```bash
# Run all tests
npm test

# Watch mode
npm test -- --watch

# Coverage report
npm test -- --coverage
```

### Test structure

Each feature folder has co-located spec files:

```
feature/
├── store/
│   ├── feature.store.ts
│   └── feature.store.spec.ts   ← Unit tests for Signals Store
├── services/
│   ├── feature.service.ts
│   └── feature.service.spec.ts ← Unit tests for Service
└── facade/
    ├── feature.facade.ts
    └── feature.facade.spec.ts  ← Delegation tests for Facade
```

### What is covered

| Layer | Coverage focus |
|---|---|
| **Stores** | Initial state, mutators, computed signals, edge cases |
| **Services** | Repository delegation, error handling, WS subscriptions |
| **Facades** | Signal pass-through, command delegation, optimistic updates |
| **Components** | Rendering, input bindings, output events, conditional states |
| **Offline** | Queue deduplication, replay, failure handling |

---

## Mock Backend (MSW)

All API calls are intercepted by **Mock Service Worker** running in-browser. There is no real backend.

### Endpoints

See [API.md](./API.md) for the full reference.

### In-memory database

`src/app/core/mock/mock-db.ts` maintains a live in-memory data store with:
- Seeded orders (various statuses)
- Products with SKU and barcode
- Staff members and their performance data
- Notification history
- Report metrics (randomly generated on each request)

### Network simulation

`src/app/core/mock/handlers/` simulate:
- Realistic latency (100–350ms on most endpoints)
- Slow network mode (900ms delay)
- 5% random error rate on some mutations

---

## Performance

### Strategies applied

| Technique | Where |
|---|---|
| `ChangeDetectionStrategy.OnPush` | Every feature component; root `App` uses OnPush as well |
| Angular Signals | All state — no `BehaviorSubject` or `subscribe` in components |
| `computed()` | Derived state (filteredOrders, unreadCount, activeRevenueData…) |
| `@defer (on viewport)` | Charts, analytics panels, non-critical sections |
| Virtual scroll (`CdkVirtualScrollViewport`) | Product search results list |
| Route-level lazy loading | Every feature module |
| `takeUntilDestroyed()` | All RxJS subscriptions in services |
| `debounceTime(300)` + `switchMap` | Search input — cancels in-flight requests |
| TTL Cache | Search results (5 min), dashboard data (30 s), products (2 min) |
| IndexedDB | Persistent offline cache for orders and products |
| `untracked()` in effects | Prevents circular signal dependency in SettingsStore |
| `trackBy` / `track` | All `@for` loops |

---

## Accessibility

| Concern | Implementation |
|---|---|
| Skip link | `<a class="skip-link" href="#main-content">` in MainLayout |
| Landmark roles | `role="application"`, `<main id="main-content">`, `<nav>`, `<header>` |
| ARIA live regions | `aria-live="assertive"` on toast container; `aria-live="polite"` on search results, kitchen KPIs |
| ARIA labels | All icon buttons have `aria-label`; decorative icons have `aria-hidden="true"` |
| Keyboard navigation | All interactive elements reachable via `Tab`; Kanban cards respond to `Enter`/`Space` |
| Focus management | Modal/drawer traps focus; on close, returns focus to trigger |
| `<time>` element | Relative timestamps use `<time datetime="ISO">` for screen readers |
| Unread badge | Notification badge hidden from AT (`aria-hidden="true"`) — count in `aria-label` on link |

---

## Project Decisions

### Why Angular Signals instead of NgRx?

Signals offer fine-grained reactivity with zero boilerplate. For a POS dashboard where state is feature-scoped and mutations are simple (not event-sourced), Signals are significantly less overhead than NgRx while delivering equal reactivity guarantees.

### Why MSW instead of a real API?

MSW runs in-browser with near-zero setup, survives without a network, and can simulate errors and latency. This lets the frontend be developed and tested without backend dependency.

### Why no SSR?

POS dashboards are authenticated, single-page experiences. SSR prerendering adds complexity (no `localStorage`, no `window`) with no SEO benefit. The app is configured as a pure SPA (`"prerender": false`).

### Why feature-based folders?

Feature folders colocate all layers (models, DTOs, adapters, repository, store, service, facade, components, pages) for one business domain. This makes features independently shippable and easy to delete.

### Why Atomic Design?

Atomic Design enforces a clear visual hierarchy:
- **Atoms**: primitive UI (toast, spinner, icon wrapper)
- **Molecules**: composed inputs (search input + clear button)
- **Organisms**: complete UI sections (KPI strip, order card)
- **Pages**: orchestrate organisms, own route state

---

## Known Limitations

1. **No authentication** — The app has no login flow; all routes are publicly accessible. A real POS would require role-based access control.
2. **In-memory mock data** — Refreshing the browser resets all data to the seeded state.
3. **No real WebSocket** — `FakeWebSocketService` uses `setTimeout` to simulate real-time events.
4. **Single-language UI** — Language selection is present in settings but i18n is not wired to Angular's `@angular/localize`.
5. **No print receipts** — Receipt printing (a core POS function) is not implemented.
6. **IndexedDB size limits** — Offline cache is bounded by browser storage quotas; no eviction policy beyond TTL.
7. **CSS budget** — Some complex feature pages (kitchen, orders) have component stylesheets approaching the budget limit; planned for refactor.

---

## Future Improvements

| Priority | Enhancement |
|---|---|
| High | Add Angular Auth (JWT + refresh token rotation) with role-based guards |
| High | Replace FakeWebSocket with a real WebSocket server (e.g., Socket.IO or native WS) |
| High | Implement receipt printing with `window.print()` and a receipt template |
| Medium | Add Angular i18n for full RTL/Arabic support (POS targets MENA restaurants) |
| Medium | Implement conflict resolution UI for sync failures |
| Medium | Add E2E tests with Playwright for critical flows (create order, advance status) |
| Medium | Integrate real analytics with Amplitude or Mixpanel |
| Low | Add a customer-facing display view (kitchen → served screen) |
| Low | Progressive Web App (PWA) manifest + install prompt |
| Low | Dark mode CSS refinement — audit all color tokens for contrast ratio |
