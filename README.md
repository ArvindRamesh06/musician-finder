# Musician Finder

A platform to find and connect with musicians. This project is a monorepo consisting of a web app, a mobile app, and a backend server.

## Prerequisites

- **Node.js**: Version 18 or higher.
- **Supabase**: You will need a Supabase project for authentication and database services.

## Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Copy the `.env.example` files to `.env` in each workspace and fill in your Supabase credentials.

   - `apps/web/.env`
   - `apps/mobile/.env`
   - `backend/server/.env`

## Running the Project

You can run each component individually from the root directory using the following commands:

### Web Application (Vite + React)
```bash
npm run dev:web
```
Or navigate to `apps/web` and run `npm run dev`.

### Backend Server (Express + TypeScript)
```bash
npm run dev:backend
```
Or navigate to `backend/server` and run `npm run dev`.

### Mobile Application (Expo)
Navigate to the mobile directory and start Expo:
```bash
cd apps/mobile
npm run start
```
You can then press `i` for iOS simulator, `a` for Android, or `w` for web.

### Shared Package
The shared package contains common logic and types used by both the frontend and backend.
```bash
npm run build:shared
```

## Project Structure

- `apps/web`: React frontend.
- `apps/mobile`: Expo/React Native app.
- `backend/server`: Express.js backend.
- `packages/shared`: Common types and utilities.
- `supabase`: Database migrations.
