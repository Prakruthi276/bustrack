# BusTrack — Smart Bus Ticketing & Fare Enforcement System

## The Real-World Problem

In most buses across India, ticket checking is entirely manual. A conductor or ticket inspector walks through the aisle one by one, asks every passenger to show their ticket, and visually checks a paper slip. This process has serious flaws:

- **Paper tickets are easy to fake** — anyone can reuse or replicate them
- **Same ticket can be used multiple times** — no way to detect reuse
- **Crowded buses mean some passengers never get checked** — free travel goes unnoticed
- **Fines are written on paper slips** — easy to lose, no central record
- **Zero data** — operators have no visibility into revenue, evasion rates, or route performance

This is not a small problem. Fare evasion costs public transport operators crores of rupees every year, and without data, there is no way to even measure it.

---

## Does This Already Exist?

**In some places, yes:**
- **Bengaluru BMTC** — "Namma BMTC" app supports digital QR tickets
- **Kerala KSRTC** — WhatsApp-based ticket booking with QR codes
- **London TfL, Singapore TransitLink, Tokyo Metro** — fully digital ticketing with QR or NFC, inspector scan on every bus

**But in most of India, no:**
- Hundreds of small and mid-sized cities still run entirely on paper ticket rolls
- Town buses, village routes, and state transport in many regions have zero digitization
- The government has been pushing digital payments since 2016 (UPI, etc.) but bus ticketing has largely been left behind
- This is an actively unsolved problem that local municipalities and state transport corporations are looking to fix

BusTrack is built for exactly this gap — the cities and operators who still have nothing.

---

## How BusTrack Solves It

The inspector still walks one by one through the bus — that part does not change. What changes is the **paper ticket + eye check** is replaced with a **QR scan + database check**:

1. Passenger buys a ticket on their phone before or during the journey
2. Gets a QR code instantly — valid for 2 hours, tied to a specific route
3. Inspector opens the app, points the camera at the QR
4. In under a second — **Valid ✅** or **Invalid ❌** with the reason
5. If invalid or no ticket — fine is issued and logged digitally on the spot
6. The same QR can never be used twice (single-use enforcement)
7. Everything is recorded automatically — admin sees live revenue and enforcement data

---

## Features

### Passenger
- Register and log in securely
- Select from predefined bus routes and buy a digital ticket (₹15–₹50 depending on route)
- Receive a QR code instantly, valid for 2 hours
- View full ticket history with status (valid / used / expired)
- View fines issued against their account

### Inspector
- Scan passenger QR codes using the phone camera
- Real-time verification — checks validity, expiry, and single-use enforcement
- Cryptographic signature verification — forged QR codes are rejected immediately
- Issue a ₹500 fine for ticketless or invalid travel, logged to the database
- Manual QR input for debugging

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
| Auth | JWT with role-based access control |
| QR Generation | `qrcode` (server-side) |
| QR Scanning | `react-qr-reader` (camera-based) |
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
│   │   ├── api.js
│   │   └── App.jsx
│   └── package.json
│
└── server/                  # Express backend
    ├── models/
    │   ├── User.js
    │   ├── Ticket.js
    │   └── Fine.js
    ├── routes/
    │   ├── auth.js
    │   ├── tickets.js
    │   ├── verify.js
    │   ├── fines.js
    │   └── admin.js
    ├── middleware/
    │   └── auth.js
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

Self-registration is locked to the passenger role. To create an inspector or admin account, use the seed endpoint:

```bash
curl -X POST http://localhost:5000/api/auth/seed-admin \
  -H "Content-Type: application/json" \
  -d '{"name":"Inspector A","email":"inspector@bus.com","password":"pass1234","role":"inspector"}'
```

---

## Author

**Prakruthi MV**
[GitHub](https://github.com/Prakruthi276)
