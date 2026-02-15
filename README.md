# GuestGuard (Local Setup)

This app is a full-stack TypeScript project:
- Frontend: React + Vite
- Backend: Express
- Database: MongoDB

## 1) Prerequisites

- Node.js 20+
- npm 10+
- MongoDB running locally (or a MongoDB URI)

## 2) Install dependencies

```bash
npm install
```

## 3) Configure environment

Copy the example env file:

```bash
cp .env.example .env
```

By default, the app uses:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/securegate
PORT=5000
```

`MONGODB_URI` is optional if MongoDB is on the default local URL.

## 4) Start MongoDB

### Option A: local MongoDB service
Start your local MongoDB service (varies by OS/package manager).

### Option B: Docker

```bash
docker run --name guestguard-mongo -p 27017:27017 -d mongo:7
```

## 5) Run the app

```bash
npm run dev
```

Then open:

- `http://localhost:5000`

## Common issues

- **`ECONNREFUSED 127.0.0.1:27017`**
  - MongoDB is not running. Start MongoDB or set `MONGODB_URI` to a reachable instance.

- **Port already in use**
  - Change `PORT` in `.env`, then restart.

## Build for production

```bash
npm run build
npm run start
```
