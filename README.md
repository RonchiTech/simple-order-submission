# Simple Order Submission

A full-stack order submission app built with **Node.js / Express** (backend) and **React / Vite** (frontend), all in **TypeScript**.

## Getting Started

### Prerequisites
- Node.js **≥ 22** (project includes `.nvmrc` — run `nvm use` if using nvm)

### Running the App

```bash
# 1. Start the backend (port 3001)
cd server
npm install
npm run dev

# 2. In a new terminal, start the frontend (port 5173)
cd client
npm install
npm run dev
```

Open **http://localhost:5173** — the frontend proxies API calls to the backend.

### Running Tests

```bash
# Backend tests (32 tests — unit + integration)
cd server && npm test

# Frontend tests (6 tests — component)
cd client && npm test
```

---

## Project Structure

```
simple-order-submission/
├── server/                      # Express backend
│   ├── src/
│   │   ├── index.ts             # Entry point, DI wiring
│   │   ├── types.ts             # Shared interfaces
│   │   ├── models/
│   │   │   └── Order.ts         # Order model class
│   │   ├── middleware/
│   │   │   └── validateOrderRequest.ts  # Request validation
│   │   ├── repositories/
│   │   │   └── OrderRepository.ts  # In-memory storage
│   │   ├── services/
│   │   │   └── OrderService.ts  # Business logic
│   │   └── controllers/
│   │       └── OrderController.ts  # HTTP layer
│   └── tests/
│       ├── orderService.test.ts         # Unit tests
│       └── orders.integration.test.ts   # Integration tests
├── client/                      # React + Vite frontend
│   ├── src/
│   │   ├── App.tsx / App.css
│   │   ├── types.ts
│   │   ├── components/
│   │   │   ├── OrderForm.tsx
│   │   │   └── OrderForm.css
│   │   └── __tests__/
│   │       └── OrderForm.test.tsx
│   └── vite.config.ts           # Proxy + test config
└── README.md
```

---

## Key Design Decisions

| Decision | Rationale |
|---|---|
| **OOP with Service + Repository layers** | Clean separation of concerns. Repository abstracts storage; Service encapsulates business logic; Controller handles HTTP only. |
| **Validation middleware** | Request validation (required fields, types, valid IDs) is handled by Express middleware, keeping the Service layer focused on business logic. |
| **Constructor-based DI** | `OrderRepository` → `OrderService` → `OrderController`. Makes unit testing trivial — swap real repository for a mock. |
| **`IOrderRepository` interface** | Enables swapping in-memory storage for a real database without changing any business logic. |
| **PHP centavos (integers)** | All prices stored as integers (e.g., ₱750.00 = 75000 centavos) to avoid floating-point precision issues. |
| **Rejection threshold: ₱10,000** | Orders above 1,000,000 centavos are rejected with `ORDER_TOTAL_TOO_HIGH`. |
| **Catalog endpoint (`GET /orders/catalog`)** | Frontend fetches the item catalog from the backend — single source of truth for item names and prices. |
| **Vitest for both ends** | Fast, TypeScript-native test runner. Consistent DX across the stack. |

---

## Tradeoffs

- **No database**: In-memory `Map` means data is lost on restart (per spec).
- **Hard-coded item catalog**: Prices are defined in `OrderService`. In production, this would be a database-backed catalog.
- **No auth**: All orders are anonymous (out of scope per spec).
- **Minimal email validation**: Only checks for non-empty string. Production would use regex or a library.

---
