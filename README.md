# 🌸 Flora BE — Flower Shop Backend

Node.js + Express + Prisma + EJS backend for an online flower shop. Includes a REST API for the frontend and an admin panel for managing products, orders, and reviews.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20 |
| Framework | Express 5 |
| ORM | Prisma 6 + PostgreSQL |
| Admin UI | EJS templates |
| Auth | express-session + bcrypt |
| File upload | multer (image → base64) |
| Form methods | method-override (PUT/DELETE) |
| API docs | swagger-jsdoc + swagger-ui-express |
| Testing | Jest + Supertest |
| Seed data | @faker-js/faker |

---

## Project Structure

```
flora-be/
├── prisma/
│   ├── schema.prisma       # DB models
│   └── seed.js             # Seed script
├── src/
│   ├── config/
│   │   ├── prisma.js       # PrismaClient singleton
│   │   └── swagger.js      # Swagger spec config
│   ├── middleware/
│   │   └── auth.js         # Admin session guard
│   ├── routes/
│   │   ├── admin/
│   │   │   ├── index.js    # Login / logout
│   │   │   ├── products.js # Products CRUD
│   │   │   ├── orders.js   # Orders list + edit
│   │   │   └── reviews.js  # Reviews CRUD
│   │   └── api/
│   │       ├── products.js    # GET /api/products
│   │       ├── reviews.js     # GET /api/reviews
│   │       ├── bestsellers.js # GET /api/bestsellers
│   │       └── orders.js      # POST /api/orders
│   └── app.js
├── views/
│   ├── partials/           # head, sidebar, layout wrappers
│   └── admin/
│       ├── login.ejs
│       ├── products/       # index, new, show, edit
│       ├── orders/         # index, edit
│       └── reviews/        # index, new, edit
├── public/
│   └── css/style.css
├── tests/
│   ├── helpers/db.js       # Test DB seeding helpers
│   ├── setup.js            # Loads .env.test
│   ├── products.test.js
│   ├── reviews.test.js
│   ├── bestsellers.test.js
│   └── orders.test.js
├── .env.example
├── jest.config.js
└── package.json
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/flora_db"
SESSION_SECRET="your_long_random_secret"
ADMIN_LOGIN="admin"
ADMIN_PASSWORD="secret123"
PORT=3000
```

### 3. Run database migrations

```bash
npx prisma migrate dev --name init
```

### 4. Seed the database

Creates 1 admin, 20–25 products, 30–50 orders, and 5 positive reviews.

```bash
npm run db:seed
```

### 5. Start the server

```bash
# Development (auto-restart on file changes)
npm run dev

# Production
npm start
```

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start with `--watch` (Node.js built-in) |
| `npm start` | Start in production mode |
| `npm run db:generate` | Regenerate Prisma Client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed the database |
| `npm run db:studio` | Open Prisma Studio |
| `npm test` | Run all tests |
| `npm run test:coverage` | Run tests with coverage report |

---

## API Reference

Base URL: `http://localhost:3000/api`

### Products

```
GET /api/products?page=1
```

Returns 8 products per page.

**Response:**
```json
{
  "data": [{ "id": 1, "name": "Red Rose Bouquet", "price": 1500, ... }],
  "meta": { "page": 1, "pageSize": 8, "total": 25, "totalPages": 4 }
}
```

---

### Reviews

```
GET /api/reviews?page=1&limit=5
```

Dynamic pagination — `limit` can be 1–100 (default: 10).

**Response:**
```json
{
  "data": [{ "id": 1, "name": "Emily", "review": "Amazing flowers!" }],
  "meta": { "page": 1, "limit": 5, "total": 5, "totalPages": 1 }
}
```

---

### Bestsellers

```
GET /api/bestsellers
```

Returns top 6 products sorted by total order count.

**Response:**
```json
{
  "data": [{ "id": 3, "name": "Sunflower Bundle", "orderCount": 12, ... }]
}
```

---

### Create Order

```
POST /api/orders
Content-Type: application/json
```

**Request body:**
```json
{
  "recipient": "John Doe",
  "phone": "+380501234567",
  "address": "Kyiv, Khreshchatyk 1",
  "notes": "Please wrap nicely",
  "quantity": 2,
  "productId": 1
}
```

**Response `201`:**
```json
{
  "data": { "id": 7, "status": "new", "totalPrice": 3000, ... }
}
```

---

### Swagger UI

Interactive API documentation is available at:

```
http://localhost:3000/api/docs
```

---

## Admin Panel

URL: `http://localhost:3000/admin/login`

Login with credentials from your `.env` file (`ADMIN_LOGIN` / `ADMIN_PASSWORD`).

### Routes

| Method | Path | Description |
|---|---|---|
| GET | `/admin/login` | Login form |
| POST | `/admin/login` | Authenticate |
| DELETE | `/admin/logout` | Logout |
| GET | `/admin/products` | Product list |
| GET | `/admin/products/new` | New product form |
| POST | `/admin/products` | Create product |
| GET | `/admin/products/:id` | View product |
| GET | `/admin/products/:id/edit` | Edit form |
| PUT | `/admin/products/:id` | Update product |
| DELETE | `/admin/products/:id` | Delete product |
| GET | `/admin/orders?status=&page=` | Order list with filter + pagination |
| GET | `/admin/orders/:id/edit` | Edit form |
| PUT | `/admin/orders/:id` | Update order |
| GET | `/admin/reviews` | Review list |
| GET | `/admin/reviews/new` | New review form |
| POST | `/admin/reviews` | Create review |
| GET | `/admin/reviews/:id/edit` | Edit form |
| PUT | `/admin/reviews/:id` | Update review |
| DELETE | `/admin/reviews/:id` | Delete review |

> PUT and DELETE in HTML forms are emulated via `method-override` using `?_method=PUT` / `?_method=DELETE`.

---

## Database Schema

```
Admin       — login, password (bcrypt)
Product     — name, description, price (cents), image (base64)
Order       — recipient, phone, address, notes, status (new|open|done),
              quantity, totalPrice, productId (FK)
Review      — name, review
```

---

## Testing

Tests cover all 4 API endpoints using Jest + Supertest with a separate test database.

### Setup

Create `.env.test`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/flora_test_db"
SESSION_SECRET="test_secret"
ADMIN_LOGIN="admin"
ADMIN_PASSWORD="secret123"
PORT=3001
```

Apply migrations to the test DB:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/flora_test_db" npx prisma migrate deploy
```

Run tests:

```bash
npm test
npm run test:coverage
```
