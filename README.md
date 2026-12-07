# Knowledge Tug — Educational Multiplayer Gaming Platform

Knowledge Tug is a same-screen 2-player educational tug-of-war game built with **React**, **Redux Toolkit**, **Bootstrap 5**, **Tailwind CSS**, **Phaser 3**, **Node.js / Express**, and **MongoDB / Mongoose**.

## Key Features

- **Same-Screen 2-Player Gameplay**: No login or registration required; two students play together on one desktop, laptop, tablet, or mobile phone.
- **Independent Question Progression**: Both players receive the exact same shuffled question sequence and option ordering, yet advance completely independently at their own pace with separate 20-second timers.
- **Phaser 3 Tug-of-War Arena**: Animated teams on left (Blue) and right (Red), single shared braided rope, synchronized center marker, losing boundaries, dust particles, and victory animations.
- **450 Curated Questions**: 150 Easy (Classes 1–5), 150 Medium (Classes 6–8), and 150 Hard (Class 9–10+) across 10 subjects, plus safe reserve replenishment and exhaustion tie-breaking.
- **Responsive Desktop & Mobile Landscape**: 3-column split-screen (`32% / 36% / 32%` desktop, `34% / 32% / 34%` mobile landscape) plus a rotate-device prompt and usable portrait fallback.

## Project Structure

- `backend/` — Express REST API, Mongoose models (`Question`, `Subject`, `Match`), services, and 450-question seed script.
- `frontend/` — React + Redux Toolkit + Phaser 3 client, pure `gameRules.js`, `GameEngine.js` orchestrator, and responsive UI.

## Environment Setup

1. Configure `backend/.env` based on `backend/.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/knowledge-tug?retryWrites=true&w=majority
   ALLOW_IN_MEMORY_DB=true
   CORS_ORIGIN=http://localhost:5173
   ```
   > When `MONGODB_URI` is left as a placeholder during local development and `ALLOW_IN_MEMORY_DB=true`, the server automatically boots a local in-memory MongoDB server and seeds the 450 questions on startup.

2. Seed your MongoDB Atlas database explicitly:
   ```bash
   npm run seed
   ```

## Running Locally

Install dependencies and run both API (`:5000`) and Vite dev server (`:5173`):

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
npm run dev
```

## Testing & Production Build

```bash
npm run test:backend   # Express + Mongoose + Supertest API & seed tests
npm run test:frontend  # GameEngine rules + React Testing Library UI tests
npm run build          # Vite production bundle check
```

## Deployment Guide

- **Database**: MongoDB Atlas (`MONGODB_URI` set in backend environment; run `npm --prefix backend run seed` once against production URI).
- **Backend (Render / Node host)**: Root directory `backend`, build command `npm install`, start command `npm start`, env vars `MONGODB_URI`, `CORS_ORIGIN`, `NODE_ENV=production`, `ALLOW_IN_MEMORY_DB=false`.
- **Frontend (Vercel / Firebase Hosting)**: Root directory `frontend`, build command `npm run build`, output directory `dist`, env var `VITE_API_BASE_URL=https://your-backend-url.onrender.com`.
