# 🍦 Ice Cream Shop API

A RESTful backend for an ice cream shop — menu management, order placement with live inventory tracking, and JWT-based authentication. Built with **NestJS**, **TypeORM**, and **PostgreSQL**.

---

## Architecture Overview

The application follows NestJS's modular architecture, with 3 modules — **IceCream**, **Order**, and **Auth** — each owning its own controller, service, entities, and DTOs.

The **IceCream** module exposes the shop menu. Each flavor carries a `stock` count and an `available` flag; TypeORM `synchronize` mode keeps the `ice_creams` table in sync with the entity on startup.

The **Order** module handles order creation inside a single PostgreSQL **transaction**: it validates stock availability for every requested item, decrements inventory atomically, and auto-marks a flavor unavailable when stock reaches zero. Orders and their line items are stored across two related tables (`orders`, `order_items`), preserving the price at the time of purchase in `priceAtTime`.

The **Auth** module uses **bcrypt** for password hashing and issues signed **JWT** tokens via `@nestjs/jwt`. Order endpoints are protected by a `JwtAuthGuard` (Passport JWT strategy); the menu is intentionally public so unauthenticated clients can browse.

Configuration is driven entirely by environment variables (`.env` locally, Docker environment block in production), injected globally through `@nestjs/config`. The database is **PostgreSQL 16**, containerised via Docker Compose with a named volume for persistence.

---

## Project Structure

```
src/
├── auth/               # JWT auth — User entity, register, login, guard, strategy
│   ├── dto/
│   ├── guards/
│   └── strategies/
├── ice-cream/          # Menu — IceCream entity, CRUD endpoints, DTOs
│   └── dto/
├── order/              # Orders — Order + OrderItem entities, transactional service
│   └── dto/
├── seed.ts             # One-time database seeder (20 flavors)
└── main.ts             # Bootstrap — ValidationPipe, port 3000
```

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/register` | No | Register a new account |
| `POST` | `/auth/login` | No | Login — returns `accessToken` |
| `GET` | `/ice-creams` | **JWT** | List the full menu |
| `GET` | `/ice-creams/:id` | **JWT** | Get a single flavor |
| `POST` | `/ice-creams` | **JWT** | Add a flavor to the menu |
| `PATCH` | `/ice-creams/:id` | **JWT** | Update a flavor |
| `DELETE` | `/ice-creams/:id` | **JWT** | Remove a flavor |
| `POST` | `/orders` | **JWT** | Place an order |
| `GET` | `/orders` | **JWT** | List all past orders |
| `GET` | `/orders/:id` | **JWT** | Get a specific order |

Protected endpoints require the header:
```
Authorization: Bearer <accessToken>
```

---

## How to Run

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for the containerised path)
- **or** Node.js 18+ and a local PostgreSQL 16 instance (for the local dev path)

---

### Option A — Docker Compose (recommended)

```bash
# 1. Copy and edit environment variables
cp .env.example .env

# 2. Start the database and API
docker compose up -d

# 3. Seed the menu (safe to re-run — skips if data already exists)
docker compose exec api node dist/seed.js
```

The API is now available at **http://localhost:3000**.

---

### Option B — Local development

```bash
# 1. Install dependencies
npm install

# 2. Create the database
psql -U postgres -c "CREATE DATABASE ice_cream_db;"

# 3. Configure environment
cp .env.example .env     # adjust values to match your local postgres

# 4. Seed the menu
npm run seed

# 5. Start in watch mode
npm run start:dev
```

---

### Running Tests

```bash
npm test              # unit tests (jest)
npm run test:cov      # with coverage report
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | `localhost` | Postgres host |
| `DB_PORT` | `5432` | Postgres port |
| `DB_USERNAME` | `postgres` | Postgres user |
| `DB_PASSWORD` | — | Postgres password |
| `DB_NAME` | `ice_cream_db` | Database name |
| `JWT_SECRET` | — | Secret used to sign JWT tokens |

---
