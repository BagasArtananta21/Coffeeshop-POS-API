# Coffeeshop POS — Backend API

REST API backend for a **coffeeshop Point of Sale (POS)** system, built with **Node.js, Express, and MongoDB**. It handles authentication, recipe-based inventory management, cashier transactions with automatic stock deduction, simulated QRIS payments, and a reporting & dashboard suite for admins.

Final Semester Project — Platform-Based Programming.

---

## Key Features

- **Authentication & Authorization** — JWT, two roles (`admin` & `cashier`) with strict access separation.
- **Inventory Management** — raw ingredients, suppliers, and a stock ledger (supply-in, stock-out, opname/stock-take).
- **Products & Modifiers** — products with nested recipes, modifier groups (e.g. toppings, sizes) and their options.
- **Cashier Shifts** — open/close shift, cash in/out, cash reconciliation (expected vs actual).
- **Transactions** — multi-item + modifier checkout, price & COGS snapshots, automatic stock deduction, transaction void.
- **QRIS Payment (simulated)** — QR generation, payment page, status confirmation `pending → success`.
- **Reports & Dashboard** — daily dashboard, cashier performance report (overtime detection), sales reports (KPIs, top products, trends, transaction list).

---

## Tech Stack

| Category | Technology |
|---|---|
| Runtime | Node.js (ES Modules) |
| Framework | Express 5 |
| Database | MongoDB + Mongoose |
| Auth | JSON Web Token (JWT), bcryptjs |
| Security | Helmet, CORS, express-rate-limit |
| Upload | Multer (product images) |
| QR | qrcode |
| Misc | dayjs, morgan, express-validator |

---

## 📁 Project Structure

```
Backend/
├── config/         # database connection
├── controllers/    # per-module logic
├── middleware/     # auth, error handler, upload
├── models/         # Mongoose schemas
├── routes/         # endpoint definitions
├── scripts/        # seeders (admin & cashier)
├── uploads/        # product images (served statically)
└── server.js       # entry point
```

---

## Getting Started

### 1. Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)

### 2. Clone & install
```bash
git clone https://github.com/BagasArtananta21/BackendPOSPBP.git
cd Coffeeshop-POS-API
npm install
```

### 3. Configure `.env`
Create a `.env` file in the project root:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net
DB_NAME=coffeeshop_pos
JWT_SECRET=your_super_secret
JWT_EXPIRES_IN=12h
NODE_ENV=development

# URL encoded into the QRIS code. To access from a phone, use your laptop's LAN IP (not localhost).
PUBLIC_URL=http://192.168.x.x:5000
```

### 4. Seed initial accounts
```bash
npm run seed        # create admin account
npm run seedKasir   # create cashier account
```

### 5. Run
```bash
npm run dev    # development mode (auto-reload)
npm start      # production mode
```
The server runs at `http://localhost:5000`. Hit `GET /api/health` to verify it's alive.

---

## 📡 Endpoint Overview

All endpoints are prefixed with `/api`. Most require the `Authorization: Bearer <token>` header.

| Group | Base Path | Access |
|---|---|---|
| Auth | `/api/auth` | Public (login) |
| Ingredient | `/api/ingredients` | Admin |
| Supplier | `/api/suppliers` | Admin |
| Stock | `/api/stocks` | Admin |
| Modifier | `/api/modifiers` | Admin (write) |
| Modifier Group | `/api/modifier-groups` | Admin (write) |
| Product | `/api/products` | Read: all, Write: admin |
| Shift | `/api/shift` | Cashier |
| Cashflow | `/api/cashflow` | Cashier |
| Transaction | `/api/transactions` | Cashier |
| Payment (QRIS) | `/pay` | Public (no token) |
| User Management | `/api/users` | Admin |
| Dashboard | `/api/dashboard` | Admin |
| Staff Report | `/api/staff-reports` | Admin |
| Transaction Report | `/api/transaction-reports` | Admin |

---

## 💳 QRIS Payment Flow

1. Cashier checks out with `payment_method: "qris"` → transaction is created with status **`pending`**.
2. `GET /api/transactions/:id/qris` → generates the QR image.
3. Customer scans the QR → opens the `/pay/:id` page (amount + Pay button).
4. Clicking **Pay** → status becomes **`success`**, and QRIS revenue is added to the shift.

> This is a simulated QRIS flow for demo purposes, not a real payment gateway integration.
> To access from a phone, the laptop & phone must be on the same network; use the LAN IP (not `localhost`).

---

## 👥 Team

| Name | Role |
|---|---|
| Bagas Artananta | Backend |
| David Banurea | Web Frontend (React) |
| Beverly Ponto | Mobile Frontend (Kotlin) |

---

## 📄 License

ISC — for academic purposes.
