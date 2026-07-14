# API Reference — Mock Backend (MSW)

All endpoints are intercepted by **Mock Service Worker** running in the browser. There is no real backend server.

Base URL: `/api` (relative)

---

## Table of Contents

- [Health & Network](#health--network)
- [Orders](#orders)
- [Products & Search](#products--search)
- [Inventory](#inventory)
- [Kitchen](#kitchen)
- [Reports](#reports)
- [Notifications](#notifications)
- [AI Assistant](#ai-assistant)

---

## Health & Network

### `GET /api/health`

Health check endpoint.

**Response `200`**
```json
{ "status": "ok", "timestamp": "2024-01-01T12:00:00.000Z" }
```

---

### `GET /api/network/status`

Returns the current simulated network mode.

**Response `200`**
```json
{ "mode": "normal", "latencyMs": 100 }
```

---

### `POST /api/network/simulate`

Toggle a network simulation mode (normal, slow, offline).

**Request body**
```json
{ "mode": "slow" }
```

**Response `200`**
```json
{ "mode": "slow", "message": "Network simulation updated" }
```

---

## Orders

### `GET /api/orders`

Returns all active orders. Supports filtering.

**Query parameters**

| Param | Type | Description |
|---|---|---|
| `status` | `string` | Filter by status: `new`, `in-progress`, `ready`, `delivered`, `completed` |
| `channel` | `string` | Filter by channel: `dine-in`, `takeaway`, `delivery` |
| `priority` | `string` | Filter by priority: `normal`, `priority`, `vip` |

**Response `200`**
```json
[
  {
    "id": "ord-001",
    "orderNumber": 1042,
    "status": "new",
    "channel": "dine-in",
    "priority": "normal",
    "tableNumber": "T4",
    "customerName": "Mohammed Al-Rashid",
    "serverName": "Ahmed Hassan",
    "items": [...],
    "subtotalCents": 8500,
    "taxCents": 722,
    "serviceChargeCents": 0,
    "totalCents": 9222,
    "createdAt": "2024-01-01T11:00:00.000Z",
    "updatedAt": "2024-01-01T11:00:00.000Z"
  }
]
```

---

### `GET /api/orders/:id`

Returns a single order by ID.

**Response `200`** — Order object (see above)

**Response `404`**
```json
{ "error": "Order not found" }
```

---

### `PATCH /api/orders/:id/status`

Advance an order's status.

**Request body**
```json
{ "status": "in-progress" }
```

**Response `200`** — Updated order object

**Response `404`** — Order not found

---

### `POST /api/orders`

Create a new order.

**Request body**
```json
{
  "channel": "dine-in",
  "tableNumber": "T5",
  "customerName": "Sara",
  "serverName": "Ahmed",
  "items": [
    { "productId": "p1", "quantity": 2 }
  ]
}
```

**Response `201`** — Created order object

---

### `POST /api/orders/:id/cancel`

Cancel an order.

**Response `200`**
```json
{ "success": true, "id": "ord-001" }
```

---

### `POST /api/orders/random`

Generate a random seeded order (used by FakeWebSocketService for live simulation).

**Response `201`** — Randomly generated order object

---

## Products & Search

### `GET /api/products/search`

Full-text search over the product catalog.

**Query parameters**

| Param | Type | Default | Description |
|---|---|---|---|
| `q` | `string` | `""` | Search query (name, SKU, barcode, category) |
| `categories` | `string` | — | Comma-separated category names |
| `inStockOnly` | `boolean` | `false` | Restrict to in-stock items |
| `page` | `number` | `1` | Page number (1-indexed) |
| `limit` | `number` | `12` | Items per page |

**Response `200`**
```json
{
  "products": [...],
  "total": 47,
  "page": 1,
  "hasMore": true
}
```

**Product object**
```json
{
  "id": "p-001",
  "sku": "SKU-WGY-001",
  "barcode": "9781234567890",
  "name": "Wagyu Ribeye 300g",
  "description": "Premium A5 Wagyu beef...",
  "category": "Mains",
  "priceCents": 18500,
  "inStock": true,
  "qtySold": 142,
  "trendPercent": 8.5
}
```

---

### `GET /api/categories`

Returns all available product categories.

**Response `200`**
```json
[
  { "id": "cat-1", "name": "Mains", "count": 18 },
  { "id": "cat-2", "name": "Starters", "count": 12 }
]
```

---

### `POST /api/search/analytics`

Records a search analytics event.

**Request body**
```json
{
  "query": "wagyu",
  "resultCount": 3,
  "duration": 120,
  "selectedId": "p-001"
}
```

**Response `204`** — No content

---

## Inventory

### `GET /api/inventory/popular`

Returns the most popular items by sales volume.

**Query parameters**

| Param | Type | Default | Description |
|---|---|---|---|
| `period` | `string` | `today` | `today`, `week`, `month` |
| `limit` | `number` | `5` | Number of items |

**Response `200`** — Array of product objects with `qtySold`

---

### `GET /api/inventory`

Returns the full inventory list.

**Query parameters**

| Param | Type | Description |
|---|---|---|
| `category` | `string` | Filter by category |
| `inStockOnly` | `boolean` | Show only in-stock items |

**Response `200`** — Array of inventory items

---

### `GET /api/inventory/:id`

Returns a single inventory item.

**Response `200`** — Inventory item object  
**Response `404`** — Not found

---

### `PATCH /api/inventory/:id`

Update inventory item (e.g., adjust stock level).

**Request body**
```json
{ "inStock": false }
```

**Response `200`** — Updated item

---

## Kitchen

### `GET /api/kitchen/overview`

Returns kitchen KPI metrics.

**Response `200`**
```json
{
  "activeTickets": 7,
  "avgPrepTimeMinutes": 14.2,
  "lateOrders": 2,
  "completedToday": 84
}
```

---

### `GET /api/kitchen/stations`

Returns all kitchen stations with their current load.

**Response `200`** — Array of station objects:
```json
{
  "id": "st-grill",
  "name": "Grill",
  "capacity": 8,
  "currentLoad": 5,
  "status": "normal",
  "orders": [...]
}
```

---

### `GET /api/kitchen/queue`

Returns all active kitchen tickets ordered by priority then creation time.

**Response `200`** — Array of kitchen ticket objects

---

### `GET /api/kitchen/events/history`

Returns the recent kitchen activity event log.

**Query parameters**

| Param | Type | Default |
|---|---|---|
| `limit` | `number` | `20` |

**Response `200`** — Array of event objects with `type`, `message`, `timestamp`

---

### `POST /api/kitchen/orders/:id/complete`

Mark a kitchen ticket as complete.

**Response `200`**
```json
{ "success": true, "completedAt": "2024-01-01T12:30:00.000Z" }
```

---

### `POST /api/kitchen/stations/:id/simulate`

Inject a simulated load event into a kitchen station.

**Request body**
```json
{ "action": "add_load" }
```

**Response `200`** — Updated station

---

## Reports

### `GET /api/reports/overview`

Returns aggregate metrics for the selected period.

**Query parameters**

| Param | Type | Default |
|---|---|---|
| `period` | `string` | `today` |

**Response `200`**
```json
{
  "totalRevenueCents": 14285050,
  "totalCovers": 214,
  "avgCheckCents": 6675,
  "activeOrders": 8,
  "revenueGrowthPercent": 12.4,
  "coverVsAvg": 182,
  "avgCheckDeltaPercent": -1.8
}
```

---

### `GET /api/reports/hourly`

Returns hourly revenue breakdown.

**Query parameters**

| Param | Type | Default |
|---|---|---|
| `period` | `string` | `today` |

**Response `200`**
```json
{
  "data": [
    { "label": "11:00", "revenueCents": 112000 },
    { "label": "12:00", "revenueCents": 245000 }
  ]
}
```

---

### `GET /api/reports/daily`

Returns daily revenue breakdown.

**Response `200`** — Same shape as `/api/reports/hourly` but with daily labels

---

### `GET /api/reports/staff`

Returns staff performance data (alternative to `/api/staff/top`).

**Response `200`** — Array of staff performance objects

---

### `GET /api/staff/top`

Returns top-performing staff by revenue.

**Query parameters**

| Param | Type | Default |
|---|---|---|
| `limit` | `number` | `10` |

**Response `200`**
```json
[
  {
    "id": "staff-1",
    "name": "Ahmed Hassan",
    "role": "Senior Waiter",
    "revenueCents": 540000,
    "orders": 22
  }
]
```

---

## Notifications

### `GET /api/notifications`

Returns all non-archived notifications ordered by most recent.

**Response `200`** — Array of notification objects:
```json
{
  "id": "notif-1",
  "title": "Low Stock Alert",
  "body": "Wagyu Ribeye is running low.",
  "type": "warning",
  "read": false,
  "archived": false,
  "createdAt": "2024-01-01T11:55:00.000Z"
}
```

Notification `type` values: `info`, `success`, `warning`, `error`

---

### `PATCH /api/notifications/:id/read`

Mark a notification as read.

**Response `200`** — Updated notification object

---

### `POST /api/notifications/read-all`

Mark all notifications as read.

**Response `200`**
```json
{ "success": true, "updated": 5 }
```

---

### `POST /api/notifications/:id/archive`

Archive a single notification (removes from the visible feed).

**Response `200`**
```json
{ "success": true }
```

---

### `DELETE /api/notifications/all`

Delete all notifications.

**Response `200`**
```json
{ "success": true }
```

---

## AI Assistant

### `GET /api/ai/orders/:orderId`

Returns AI-generated analysis for an order, including NLP parsed items and recommendations.

**Response `200`**
```json
{
  "orderId": "ord-001",
  "parsedItems": [
    { "name": "Wagyu Ribeye", "qty": 1, "confidence": 0.97 }
  ],
  "recommendations": [
    { "id": "p-005", "name": "Truffle Fries", "reason": "Frequently ordered together" }
  ],
  "upsells": [...]
}
```

---

### `POST /api/ai/orders/:orderId/retry`

Retry AI analysis for an order.

**Response `200`** — Same shape as `GET /api/ai/orders/:orderId`

---

### `POST /api/ai/orders/:orderId/refresh`

Force-refresh the AI recommendations (e.g., after adding items).

**Response `200`** — Updated AI analysis object

---

## Error Responses

All endpoints may return:

| Status | Description |
|---|---|
| `400` | Bad request — invalid body or params |
| `404` | Resource not found |
| `500` | Simulated server error (5% random rate on some mutations) |

**Error shape**
```json
{ "error": "Description of the error" }
```

---

## Simulated Delays

| Endpoint group | Simulated latency |
|---|---|
| `GET` queries | 100–250 ms |
| `POST` / `PATCH` mutations | 200–350 ms |
| AI analysis | 800–1500 ms (intentional — mimics LLM call) |
| Slow network mode | +900 ms added to every request |

---

## AI Operations Chat (Final Phase)

### `GET /api/ai/prompts`

Returns suggested prompt catalog for the Ops Assistant.

**Response `200`**
```json
{
  "prompts": [
    {
      "id": "p-del",
      "label": "Delayed Orders",
      "prompt": "Which orders are delayed?",
      "intent": "delayed_orders",
      "category": "Orders"
    }
  ]
}
```

### `GET /api/ai/history`

Returns in-memory conversation history for the MSW session.

**Response `200`**
```json
{ "conversations": [ /* OpsConversationDto[] */ ] }
```

### `POST /api/ai/conversation`

Persists a conversation payload (pin/rename/message updates).

**Body** — `OpsConversationDto`  
**Response `200`** — saved conversation

### `POST /api/ai/chat`

Operations question → structured answer. Client supplies a live `context` snapshot. MSW detects intent, simulates 400–1800ms reasoning delay, and returns markdown + rich blocks. ~8% chance of `503` to exercise retry UX.

**Body**
```json
{
  "conversationId": "conv-123",
  "message": "Which orders are delayed?",
  "intentHint": "delayed_orders",
  "memory": [{ "role": "user", "content": "…" }],
  "context": { "orders": {}, "kitchen": {}, "overview": {}, "reports": {}, "inventory": {}, "notifications": {} }
}
```

**Response `200`**
```json
{
  "conversationId": "conv-123",
  "messageId": "msg-ai-…",
  "intent": "delayed_orders",
  "thinkingSteps": ["Analyzing Orders…", "Checking Kitchen…"],
  "markdown": "## Delayed Orders\n\n…",
  "blocks": [{ "type": "table", "title": "Delayed Orders", "columns": [], "rows": [] }],
  "followUps": ["Which station is overloaded?"],
  "titleSuggestion": "Delayed orders"
}
```

**Response `503`** — temporary unavailability (retry)

