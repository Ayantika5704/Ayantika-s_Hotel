# Saffron & Olive — Indian Fine-Dining Bistro Reservation & Online Ordering System

A full-stack **Indian Fine-Dining / Bistro Restaurant Reservation & Online Food Ordering System** built with **Angular 21**, **Tailwind CSS v4**, **Zustand**, **Express.js v5**, and **MongoDB Atlas** (with automatic local & persistent embedded `MongoMemoryServer` fallback).

Styled in a warm **editorial botanical bistro** aesthetic inspired by printed seasonal café menus — combining cream parchment surfaces, botanical olive accents, serif display typography (`Cormorant Garamond`), crisp sans-serif readability (`DM Sans`), Indian INR (`₹`) pricing, and `+91` Indian mobile phone formatting.

---

## Architecture & Tech Stack

### Frontend (`client/`)
- **Framework**: Angular 21 (`@angular/core` ^21.2, Standalone Components only, `provideZonelessChangeDetection()`, `provideRouter` with `withComponentInputBinding()`, lazy-loaded routes).
- **Styling**: Tailwind CSS v4 configured via `@theme` design tokens in `client/src/styles.css`.
- **State Management**: `zustand/vanilla` stores (`auth.store.ts`, `catalog.store.ts`, `order.store.ts`, `reservation.store.ts`, `admin.store.ts`) bridged to Angular Signals via `select(store, selector)`.
- **Localization**: Default currency `INR` (`₹`), `+91 XXXXX XXXXX` Indian mobile validation & formatting, and Indian lunch/dinner reservation slots.
- **Icons & Testing**: Single standalone `<app-icon>` inline SVG component + Vitest (`npm test`).

### Backend (`server/`)
- **Runtime & Framework**: Node.js (ESM) + Express.js v5 (`express` ^5.2).
- **Database**: MongoDB Atlas (`MONGODB_URI` with `mongodb+srv://...`) + Mongoose v9, with automatic fallback in `server/src/db/db.js`:
  1. `process.env.MONGODB_URI` (MongoDB Atlas or custom MongoDB URI).
  2. Local MongoDB at `mongodb://127.0.0.1:27017` (2-second timeout).
  3. Persistent embedded `MongoMemoryServer` (`wiredTiger` stored in `server/.data/mongodb`) for offline demos.
- **Authentication**: JWT stored in `httpOnly`, `sameSite` cookies (`userAccessToken` & `restaurantAccessToken`) + `bcrypt` password hashing.
- **Media Upload**: `multer` multipart upload + `imagekit` SDK with automatic base64 Data URL fallback.

---

## Connecting MongoDB Atlas (Recommended)

1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com/) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, add your IP address (or `0.0.0.0/0` for university/demo testing).
4. Click **Connect → Drivers (Node.js)**, copy your SRV connection string, and paste it into `server/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority&appName=SaffronAndOlive
   DB_NAME=saffron_and_olive
   ```
5. Start the backend (`cd server && npm run dev`). You should see:
   ```text
   [db] Connecting to MongoDB Atlas (mongodb+srv://****@...)
   [db] Connected to MongoDB Atlas (database: saffron_and_olive)
   ```
   On first startup against an empty Atlas database, `seedDefaults()` automatically populates the restaurant brand, demo accounts, 17 Indian dishes, 6 dining tables, a sample reservation, and sample orders.

---

## Quick Start

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
The API listens on **`http://localhost:8000`**.

### 2. Start the Frontend Client
```bash
cd client
npm install
npm start
```
The Angular app runs on **`http://localhost:4200`**.

### 3. Production Build & Tests
```bash
cd client
npm run build
npm test
```

---

## Seeded Demo Credentials

| Role | Portal URL | Email | Password |
| :--- | :--- | :--- | :--- |
| **Customer Guest** | `/login` | `guest@saffronandolive.in` | `guestpassword123` |
| **Restaurant Admin** | `/restaurant/login` | `admin@restaurant.com` | `adminpassword123` |

*(Both login pages also include a one-click **Demo Fill** button.)*

---

## REST API Reference

- **User Auth (`/api/user`)**: `POST /register`, `POST /login`, `POST /logout` (auth), `GET /current` (auth)
- **Restaurant (`/api/restaurant`)**: `POST /login`, `GET /info`, `POST /logout` (admin), `GET /current` (admin), `POST /addDetails` (admin + multipart)
- **Menu Dishes (`/api/food`)**: `GET /all`, `POST /create` (admin + multipart), `PATCH /update/:id` (admin + multipart), `DELETE /delete/:id` (admin)
- **Dining Tables (`/api/table`)**: `GET /all`, `POST /create` (admin + multipart), `DELETE /delete/:id` (admin)
- **Reservations (`/api/reservation`)**: `POST /create` (user), `DELETE /delete/:id` (user), `GET /user` (user), `GET /restaurant` (admin)
- **Orders (`/api/order`)**: `POST /create`, `GET /restaurant` (admin), `PATCH /:id/status` (admin), `DELETE /:id` (admin)
