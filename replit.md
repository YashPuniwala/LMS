# E-Learning LMS

A full-stack Learning Management System with separate student and admin interfaces, course purchasing via Stripe, progress tracking, and media handling via Cloudinary.

## Architecture

- **Frontend**: React 18 + TypeScript + Vite, runs on port 5000
- **Backend**: Node.js + Express + TypeScript, runs on port 3000
- **Database**: MongoDB (via Mongoose)
- **Auth**: JWT with cookie-based storage
- **Payments**: Stripe
- **Media**: Cloudinary + FFmpeg

## Workflows

- `Start application` — Vite dev server for the React frontend (port 5000)
- `Backend API` — Express API server with nodemon (port 3000)

## Environment Variables / Secrets Required

- `MONGODB_CONNECTION_STRING` — MongoDB Atlas connection string
- `JWT_SECRET` — Secret key for signing JWT tokens
- `CLOUDINARY_CLOUD_NAME` — Cloudinary cloud name
- `CLOUDINARY_API_KEY` — Cloudinary API key
- `CLOUDINARY_API_SECRET` — Cloudinary API secret
- `STRIPE_SECRET_KEY` — Stripe secret key
- `STRIPE_WEBHOOK_SECRET` — Stripe webhook endpoint secret (optional)

## Frontend Config

- `frontend/.env` — Set `VITE_BACKEND_URL` to your backend URL
- Vite is configured to serve on `0.0.0.0:5000` with `allowedHosts: true` for Replit proxy compatibility

## User Preferences

- Keep frontend and backend as separate directories with their own `package.json`
