# StockIt Collaborator Context

This is the current handoff reference for contributors working on StockIt.

## Project

StockIt is a web-based inventory management system for small businesses. It uses PostgreSQL for persistent storage, Express and Node.js for the REST API, and React with Vite for the browser client.

Repository: <https://github.com/Somasekhar711/IMS>

## Current state

The application is implemented end to end. The React client in `client/` calls the Express API in `server/`, and the API stores account-scoped data in PostgreSQL. The schema is built by 19 ordered migrations in `server/db/`.

The project includes unit tests, API integration tests, Selenium browser tests, and JUnit black-box API tests. The documented test result is 157 passing runs. See `docs/TESTING.md` for the test plan and results.

## Implemented features

### Authentication and access control

- Admin registration and sign-in using JWTs
- Password-strength validation on both client and server
- Password recovery using a stored security question and bcrypt-hashed answer
- Admin profile, password, security-question, and preference management
- Employee sign-in using warehouse ID, employee ID, and password
- Required first password change for an employee account using a temporary password
- Per-module employee permissions: `none`, `read`, or `write`
- Server-enforced account isolation and employee permissions

### Inventory operations

- Product create, search, update, and delete
- Product fields for HSN, category, price, GST, discount, manufacture/expiry dates, stock, and stock threshold
- Category management with protection against deleting a category used by products
- Stock adjustments with a reason
- Inventory summaries, low-stock and out-of-stock indicators, and expiry alerts
- Supplier and customer directories
- Purchase orders with line items; saving an order adds stock
- Sales orders with line items; saving an order removes stock and rejects overselling
- Order deletion reverses its stock effect when the reversal is valid
- Filterable stock movement ledger for purchases, sales, and manual adjustments
- Reports for sales/purchase totals, order counts, top-selling products, and stock health over selected date ranges

### Administration and audit

- Account-scoped team roster and employee account creation
- Admin-only activity log for create, update, and delete actions
- User preferences, including currency symbol and low-stock alert setting

### Interface

- Responsive dashboard with desktop sidebar and mobile navigation drawer
- Dashboard cards derived from live product and stock data
- Product search, notifications, recent movement panel, and module navigation
- Shared stylesheet in `client/src/styles.css` and Lucide icons throughout the UI

## Key implementation flow

1. `client/src/main.jsx` manages authentication state and stores the JWT session in browser local storage.
2. After authentication, `DashboardPage.jsx` loads products and recent inventory movements, then renders feature pages based on the selected module.
3. `client/src/api.js` centralizes authenticated API requests to `http://localhost:3000/api` by default; `VITE_API_URL` can override this for tests or deployment.
4. `server/app.js` mounts each API router, applies CORS and JSON middleware, and returns JSON errors.
5. Route middleware authenticates the JWT, determines whether the actor is an admin or employee, and enforces module permissions.
6. PostgreSQL constraints and transactions preserve stock integrity during orders and reversals.

## Project layout

```text
IMS/
├── client/
│   └── src/                   # Pages, API client, settings context, styles, entry point
├── server/
│   ├── config/                # Database, password, permission, and audit helpers
│   ├── middleware/            # Authentication, permission, and ID validation
│   ├── routes/                # Feature-specific REST endpoints
│   ├── db/                    # Migrations, migration runner, and demo seed data
│   └── tests/                 # Jest unit and integration tests
├── e2e/                       # Selenium system tests and isolated stack helper
├── junit/                     # JUnit black-box API tests
├── docs/                      # Project report, test plan, and UML diagrams
└── README.md
```

## Local development

For a persistent PostgreSQL database, create `server/.env` from `server/.env.example`, then run:

```bash
cd server
npm install
npm run migrate
npm run seed
npm start
```

In another terminal, run the client:

```bash
cd client
npm install
npm run dev
```

The client runs at `http://localhost:5173/` and the API runs at `http://localhost:3000/` by default.

For an isolated demo environment that starts a temporary PostgreSQL database, API, and client together:

```bash
cd e2e
npm install
npm run stack
```

Open `http://localhost:5174/`. Data in this isolated environment is discarded when the stack stops.

## Test commands

```bash
cd server
npm test                 # Unit and API integration tests
npm run test:coverage    # Test coverage report

cd ../e2e
npm test                 # Selenium browser tests
npm run test:headed      # Visible browser demo run
npm run test:junit       # JUnit black-box API tests
```

## Working conventions

- Keep client feature pages in `client/src/pages/` and server endpoints in their matching route file.
- Put schema changes in a new, sequentially numbered migration; never modify a migration that may already have been run.
- Enforce business rules and permission checks on the server, not only in the client.
- Preserve account scoping in every data query and mutation.
- Use the existing API helpers in `client/src/api.js` rather than scattering `fetch` calls through pages.
- Run the applicable tests after implementation changes, and update `docs/TESTING.md` when test scope or results change.
- Do not commit dependencies, built assets, `.env` files, screenshots, or test coverage output.

## Potential future work

- Production deployment configuration, CI/CD, and containerization
- More advanced reports, exports, profit analysis, and forecasting
- Email/SMS notifications and barcode support
- Accessibility, performance/load, and penetration-testing work
- More protected production session storage than browser local storage
