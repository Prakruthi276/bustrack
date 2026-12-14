# BusTrack — Smart Bus Ticketing & Fare Enforcement System

## Problem Statement

Public bus systems face persistent challenges with fare evasion, manual ticketing errors, and lack of real-time enforcement. Paper tickets are easy to forge, inspectors have no reliable way to verify them on the spot, and there is no centralized visibility into revenue or fine collection.

BusTrack solves this by digitizing the entire ticketing workflow — passengers buy QR-code tickets on their phones, inspectors scan and verify them on-board in real time, and admins get a live analytics dashboard. Every ticket is single-use, cryptographically signed, and tied to a specific route and time window, making forgery and reuse impossible.

---

## Features

### Passenger
- Register and log in securely
- Select from predefined bus routes and buy a digital ticket
- Receive a QR code instantly (valid for 2 hours)
- View full ticket history with status (valid / used / expired)
- View fines issued against their account

### Inspector
- Scan passenger QR codes using the device camera
- Real-time verification — checks validity, expiry, and single-use enforcement
- Issue a ₹500 fine for ticketless or invalid travel
- Manual QR payload input for debugging

### Admin
- Dashboard showing total tickets sold, revenue collected, fines issued, and amount collected
- Ticket status breakdown (valid / used / expired)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB (Mongoose) |
| Auth | JWT (role-based: passenger / inspector / admin) |
| QR | `qrcode` (server-side generation), `react-qr-reader` (scanning) |
| Security | HMAC-SHA256 QR signatures, bcrypt password hashing |

---

## Project Structure

```
bustrack/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx
│   │   │   ├── PassengerDashboard.jsx
│   │   │   ├── InspectorDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── api.js           # Axios instance
│   │   └── App.jsx
│   └── package.json
│
└── server/                  # Express backend
    ├── models/
    │   ├── User.js
    │   ├── Ticket.js
    │   └── Fine.js
    ├── routes/
    │   ├── auth.js          # Register / Login / Seed
    │   ├── tickets.js       # Buy ticket / List routes / My tickets
    │   ├── verify.js        # Scan QR / Issue fine
    │   ├── fines.js         # Passenger fine history
    │   └── admin.js         # Analytics summary
    ├── middleware/
    │   └── auth.js          # JWT + role guard
    ├── config/
    │   └── db.js
    └── server.js
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repository

```bash
git clone https://github.com/Prakruthi276/bustrack.git
cd bustrack
```

### 2. Setup the server

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_ORIGIN=http://localhost:5173
```

Start the server:

```bash
npm run dev
```

### 3. Setup the client

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the client:

```bash
npm run dev
```

---

## API Overview

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register (always as passenger) |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/seed-admin` | Public | Seed an admin/inspector account |
| GET | `/api/tickets/routes` | Public | List available bus routes |
| POST | `/api/tickets/buy` | Passenger | Buy a ticket |
| GET | `/api/tickets/mine` | Passenger | My ticket history |
| GET | `/api/fines/mine` | Passenger | Fines issued against me |
| POST | `/api/verify/scan` | Inspector | Verify a QR code |
| POST | `/api/verify/fine` | Inspector | Issue a fine |
| GET | `/api/admin/analytics/summary` | Admin | Revenue and enforcement stats |

---

## Creating Inspector / Admin Accounts

Self-registration is locked to the passenger role. To create an inspector or admin, use the seed endpoint:

```bash
curl -X POST http://localhost:5000/api/auth/seed-admin \
  -H "Content-Type: application/json" \
  -d '{"name":"Inspector A","email":"inspector@bus.com","password":"pass1234","role":"inspector"}'
```

---

## Author

**Prakruthi MV**  
[GitHub](https://github.com/Prakruthi276)
