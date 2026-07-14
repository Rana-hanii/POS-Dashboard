# Contributing Guide

Welcome to the Sahm POS Dashboard. This document covers everything you need to contribute effectively.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Development Setup](#development-setup)
- [Project Conventions](#project-conventions)
- [Adding a New Feature](#adding-a-new-feature)
- [Testing Standards](#testing-standards)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)
- [Code Review Checklist](#code-review-checklist)

---

## Prerequisites

| Tool | Version | Purpose |
|---|---|---|
| Node.js | ≥ 20 | JavaScript runtime |
| npm | ≥ 10 | Package manager |
| Angular CLI | ≥ 21 | `ng` commands |
| Git | ≥ 2.40 | Version control |

---

## Development Setup

```bash
# 1. Fork and clone
git clone https://github.com/your-org/Restaurant-POS-Dashboard.git
cd Restaurant-POS-Dashboard

# 2. Install dependencies
npm install

# 3. Register MSW service worker (once only)
npx msw init public/ --save

# 4. Start the dev server
npm start

# 5. Open in browser
open http://localhost:4200
```

### Environment

No environment files are needed. All API calls are intercepted by MSW in-browser. There is no backend to connect to.

---

## Project Conventions

### File naming

All file names use **kebab-case**:

```
user-profile.ts
user-profile.html
user-profile.css
user-profile.spec.ts
orders.store.ts
orders.facade.ts
orders.repository.ts
orders.model.ts
orders.dto.ts
orders.adapter.ts
```

### Angular component checklist

Every component **must**:

- [ ] Be `standalone: true`
- [ ] Use `ChangeDetectionStrategy.OnPush`
- [ ] Use `inject()` for all DI (never constructor injection)
- [ ] Use signals for all reactive state (`signal()`, `computed()`)
- [ ] Use `input()` / `output()` instead of `@Input()` / `@Output()` decorators
- [ ] Use `@if`, `@for`, `@switch` new control flow (never `*ngIf` / `*ngFor`)
- [ ] Track all `@for` loops: `@for (item of list; track item.id)`

### Signal conventions

```typescript
// ✅ CORRECT — private writable, public readonly
private readonly _count = signal(0);
readonly count = this._count.asReadonly();

// ❌ WRONG — leaking write capability
readonly count = signal(0);
```

### Naming conventions

| Pattern | Convention |
|---|---|
| Signal writable | `_camelCase` (prefixed with `_`) |
| Signal readonly | `camelCase` (no prefix) |
| Computed | `camelCase` (descriptive noun or adjective) |
| Effect | named variable `private readonly someEffect = effect(...)` |
| Services | `PascalCaseService` |
| Stores | `PascalCaseStore` |
| Facades | `PascalCaseFacade` |
| Repositories | `PascalCaseRepository` |

### Imports order

```typescript
// 1. Angular core
import { Component, inject, signal } from '@angular/core';
// 2. Angular platform / common
import { DOCUMENT } from '@angular/common';
// 3. RxJS
import { forkJoin, switchMap } from 'rxjs';
// 4. Third-party
import { LucideAngularModule } from 'lucide-angular';
// 5. Core application (services, guards, tokens)
import { IS_BROWSER } from '../../../core/providers/app.tokens';
// 6. Feature-local (models, store, facade, repo)
import { OrdersStore } from '../store/orders.store';
import { OrdersFacade } from '../facade/orders.facade';
// 7. Shared module imports
import { ToastService } from '../../../shared/ui/services/toast.service';
```

### CSS conventions

- Component CSS uses **BEM** naming: `.block__element--modifier`
- All spacing, color, and typography use **CSS custom properties** from `styles.css`
- Never use hard-coded pixel values for color or spacing — always use tokens
- Prefer utility class composition over writing new rules where tailwind suffices

---

## Adding a New Feature

Follow the **5-layer** pattern. Here is the canonical folder structure for a new `payments` feature:

```
src/app/features/payments/
├── models/
│   └── payment.model.ts          # Domain interfaces + constants
├── dto/
│   └── payment.dto.ts            # API shape interfaces
├── adapters/
│   └── payment.adapter.ts        # DTO → domain mapping functions
├── repositories/
│   └── payments.repository.ts    # HTTP calls only, returns domain models
├── store/
│   ├── payments.store.ts         # Signals state, private write / public read
│   └── payments.store.spec.ts    # Unit tests
├── services/
│   ├── payments.service.ts       # Business logic, orchestration
│   └── payments.service.spec.ts
├── facade/
│   ├── payments.facade.ts        # Public API for components
│   └── payments.facade.spec.ts
├── components/
│   └── payment-form/
│       ├── payment-form.component.ts
│       ├── payment-form.component.html
│       ├── payment-form.component.css
│       └── payment-form.component.spec.ts
├── pages/
│   └── payments-page/
│       ├── payments-page.component.ts
│       ├── payments-page.component.html
│       └── payments-page.component.css
└── routes.ts
```

### Step-by-step

1. **Define the domain model** in `models/payment.model.ts`
2. **Define the DTO** in `dto/payment.dto.ts` (mirrors API response shape)
3. **Write an adapter** in `adapters/payment.adapter.ts` — pure functions only
4. **Implement the repository** — inject `HttpClient`, call the API, apply adapter
5. **Create the store** — private signals, public readonly, `computed()` for derived state
6. **Implement the service** — business logic, uses repository + store
7. **Write the facade** — thin delegation layer, exposes signals and commands
8. **Build components** — import facade, never store or service directly
9. **Add MSW handlers** in `src/app/core/mock/handlers/payments.handlers.ts`
10. **Register route** — lazy load via `routes.ts` and `app.routes.ts`
11. **Write tests** — at minimum: store, service, facade

---

## Testing Standards

### Test co-location

Spec files live **next to** the file they test:
```
orders.store.ts
orders.store.spec.ts  ← in the same folder
```

### Test structure (Arrange-Act-Assert)

```typescript
it('should filter orders by channel', () => {
  // Arrange
  store.setOrders([order1, order2, order3]);

  // Act
  store.setFilter('channel', 'takeaway');

  // Assert
  expect(store.filteredOrders().every(o => o.channel === 'takeaway')).toBe(true);
});
```

### What to test

| Layer | What to cover |
|---|---|
| **Store** | Initial state, each mutator, each computed signal, edge cases |
| **Service** | Happy path, error path, WS subscriptions, optimistic updates |
| **Facade** | Signal delegation, command delegation, side effects |
| **Component** | Rendering, input bindings, output events, conditional states, ARIA |
| **Repository** | Adapter mapping (pure function — unit test the adapter separately) |

### Run tests

The project uses **Vitest** via `@angular/build:unit-test` (not Jest/Karma):

```bash
npm test          # Run all tests once (ng test --watch=false)
npm test -- --watch       # Watch mode
```

---

## Commit Messages

Use **Conventional Commits** format:

```
<type>(<scope>): <short description>

[optional body]
[optional footer]
```

### Types

| Type | When to use |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `refactor` | Code change with no functional impact |
| `test` | Adding or fixing tests |
| `docs` | Documentation only |
| `perf` | Performance improvement |
| `style` | Formatting, CSS only |
| `chore` | Build process, dependency updates |

### Examples

```
feat(orders): add priority filter to kanban board
fix(notifications): prevent duplicate WS notifications
test(reports): add unit tests for ReportsStore
docs: update API.md with new reports endpoints
perf(search): add TTL cache to product search results
```

---

## Pull Request Process

1. **Branch from `main`**: `git checkout -b feat/my-feature`
2. **Keep PRs small**: aim for < 400 lines changed per PR
3. **Run tests locally**: `npm test` must pass with no failures
4. **Self-review**: go through the [code review checklist](#code-review-checklist) before opening
5. **Open PR**: use the PR template (title in conventional-commit format)
6. **Respond to feedback**: address all comments before merge

### PR template

```markdown
## Summary
- What does this PR do?

## Changes
- List of key files changed

## Test plan
- [ ] Unit tests added/updated
- [ ] Manual testing done
- [ ] Edge cases covered

## Screenshots (if UI change)
```

---

## Code Review Checklist

As an author, verify your PR passes all of these before requesting review:

### Architecture
- [ ] Components only communicate with the facade (never store/service directly)
- [ ] New state added to the Signals Store, not component-local state
- [ ] HTTP calls are in repository classes only
- [ ] DTO-to-model mapping is in adapter functions

### Angular
- [ ] `ChangeDetectionStrategy.OnPush` on all components
- [ ] No `@Input()` / `@Output()` decorators — using `input()` / `output()` signals
- [ ] No `ngIf` / `ngFor` — using `@if` / `@for`
- [ ] All `@for` loops have `track`
- [ ] No `any` types
- [ ] No `subscribe()` calls in components

### Performance
- [ ] New lists use `track` in `@for`
- [ ] Heavy components use `@defer (on viewport)`
- [ ] No unnecessary `computed()` dependencies (use `untracked()` where appropriate)

### Accessibility
- [ ] All interactive elements have `aria-label` or visible text
- [ ] Decorative icons have `aria-hidden="true"`
- [ ] Dynamic content updates use `aria-live`
- [ ] Color is not the only differentiator (icons + text alongside)

### Testing
- [ ] New store has spec covering initial state + all mutators + computed signals
- [ ] New service has spec covering happy path + error path
- [ ] New facade has spec covering delegation to store and service

### Documentation
- [ ] New MSW endpoints documented in `API.md`
- [ ] Complex logic has inline comments explaining *why*, not *what*
