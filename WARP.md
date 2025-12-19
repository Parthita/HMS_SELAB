# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Repo layout (big picture)
- `frontend/`: React + TypeScript (Create React App via `react-scripts`). Implements the UI (customer, admin, staff dashboards).
- `backend/`: Flask + Flask-SQLAlchemy API backed by a local SQLite DB (`backend/app.db`).
- `database/`: A separate PostgreSQL schema + sample data + Docker Compose (mostly reference / optional dev DB).

When searching/grepping the repo, ignore generated/vendor dirs:
- `frontend/node_modules/`
- `backend/venv/`
- `backend/__pycache__/`
- `backend/app.db`

## Common commands

### Backend (Flask API)
From repo root:

Install deps (first time):
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Run the API server (port 5000):
```bash
cd backend
source venv/bin/activate
python app.py
```

Notes:
- `backend/app.py` runs `seed.seed_data()` at startup, which **drops and recreates all tables** and re-seeds `app.db` on every run.
- SQLite file path is configured in `backend/app.py` as `sqlite:////absolute/path/to/backend/app.db`.

### Frontend (React)
From repo root:

Install deps:
```bash
cd frontend
npm install
```

Run dev server (port 3000):
```bash
cd frontend
npm start
```

Build production bundle:
```bash
cd frontend
npm run build
```

Run tests (Jest via CRA):
```bash
cd frontend
npm test
```

Run a single test file:
```bash
cd frontend
npm test -- src/App.test.tsx
```

Run a single test by name/pattern:
```bash
cd frontend
npm test -- -t "<test name pattern>"
```

Run tests non-interactively:
```bash
cd frontend
CI=true npm test
```

### PostgreSQL dev DB (optional, Docker)
The compose file lives at `database/docker-compose.yml`.

Start Postgres + Adminer:
```bash
docker compose -f database/docker-compose.yml up -d
```

Stop:
```bash
docker compose -f database/docker-compose.yml down
```

Ports:
- Postgres: `localhost:5432`
- Adminer: `localhost:8080`

## Architecture notes

### Frontend architecture
- Routing is defined in `frontend/src/App.tsx` with three main route groups:
  - `/customer/*` uses `CustomerLayout` and protects some routes via `ProtectedRoute`.
  - `/admin/*` uses `AdminLayout`.
  - `/staff/*` uses `StaffLayout`.
- Global state is centralized in `frontend/src/context/HotelContext.tsx`:
  - Uses a `useReducer` store (`HotelState`) and a `HotelProvider`.
  - On mount, it fetches initial data via `Promise.all([...])` from `frontend/src/services/api.ts` and stores the results in context.
  - Login state is tracked via `isCustomerLoggedIn`, `isAdminLoggedIn`, and `currentUser`.
- Backend integration is via `frontend/src/services/api.ts`:
  - Base URL is hard-coded to `http://localhost:5000`.
  - Uses `fetch` + a shared `handleResponse` helper.

Implementation note for debugging:
- `HotelContext` currently calls `getHousekeepingTasks()`, `getFoodOrders()`, and `getMaintenanceRequests()`.
  - In `backend/app.py`, the staff *status update* routes exist, but corresponding GET collection routes are not present; add them in `backend/app.py` if wiring up staff dashboards.

### Backend architecture
- `backend/app.py` is the Flask entrypoint:
  - Initializes Flask, enables CORS, configures SQLAlchemy, and defines the REST API routes.
  - The server is started with `app.run(debug=True, port=5000)`.
- `backend/models.py` defines SQLAlchemy models and `to_dict()` serializers for:
  - `Room`, `Reservation`, `Bill`, `Review`, `Service`
  - Staff/support entities like `HousekeepingTask`, `FoodOrder`, `MaintenanceRequest`
  - Customer-related entities like `Customer`, plus `LaundryRequest` and `CarRentalRequest`
  - Several fields (e.g., `Room.amenities`, `Bill.items`) are stored as JSON strings and converted in `to_dict()`.
- `backend/seed.py` seeds demo data:
  - Drops and recreates all tables, then inserts rooms/customers/reservations/bills/etc.
  - The seed function is invoked automatically on backend startup (see `backend/app.py`).

### `database/` directory (Postgres schema)
- `database/db_schema.sql` and `database/sample_data.sql` define a Postgres schema + sample dataset.
- `database/docker-compose.yml` runs Postgres 15 and Adminer and mounts the SQL files into `/docker-entrypoint-initdb.d/` for first-run initialization.
- This Postgres schema is **not currently used** by the Flask app (which uses SQLite); treat `database/` as a reference or an alternative dev DB setup.