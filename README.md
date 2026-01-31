<<<<<<< HEAD
# Experiment 8: Classified Ads Platform (MERN)

This project scaffolds a MERN app (separate frontend and backend) for a classified ads platform with:

- Authentication (JWT)
- Product listings and search
- Real-time chat (Socket.io)
- Payment gateway placeholder (mock)

Both servers are minimal and immediately runnable. By default, the backend uses an in-memory store so you can run without MongoDB. Switch to MongoDB by setting MONGO_URI and turning off USE_MEMORY_DB.

## Folder Structure

- `backend/` Express API + Socket.io
- `frontend/` React (Vite)

## Quick Start

1) Backend
```
cd backend
npm install
cp .env.example .env  # On Windows: copy .env.example .env
npm run dev
```
Backend runs at http://localhost:5000

2) Frontend
```
cd frontend
npm install
npm run dev
```
Frontend runs at http://localhost:5173

## Environment Variables

Backend `.env` example (stored in `backend/.env.example`):
```
PORT=5000
JWT_SECRET=dev_secret_change_me
USE_MEMORY_DB=true
MONGO_URI=
CLIENT_ORIGIN=http://localhost:5173
```

Frontend `.env` (optional):
```
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## API Overview

- `POST /api/auth/register` { name, email, password }
- `POST /api/auth/login` { email, password }
- `GET /api/listings` (query: q)
- `POST /api/listings` (auth) { title, description, price }
- `GET /api/search` (query: q)
- `POST /api/payments/create-intent` (auth) -> { clientSecret }

Socket.io (namespace `/chat`):
- `join`, `message` events. Room can be a `conversationId` you decide (e.g., listingId-userId pair).

## Notes

- For production or DB demo, set `USE_MEMORY_DB=false` and provide `MONGO_URI`.
- This is a teaching scaffold; security/hardening and full validations are simplified.
=======
# Classified-Ads
>>>>>>> 06b5cc840ee76ac49bba6395a61ded97aae5e7bb
