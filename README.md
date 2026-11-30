# Flashcards App

A full-stack flashcard app. Users log in with GitHub and manage their own cards: a question on the front, an answer on the back. While practicing, a card can be marked as "known".

**Stack**

- Backend: Node.js, Express 5, TypeScript, MongoDB (mongoose), Better Auth (GitHub login), Vitest + Supertest
- Frontend: React, Vite, TypeScript, SWR, Vitest + Testing Library

## Project structure

```
flashcards/
├── README.md
├── backend/    # Express API, port 3001
└── frontend/   # React app, port 5173
```

The two projects are independent: each has its own `package.json`, dependencies, scripts and `.gitignore`.

## Setup

You need Node.js, a MongoDB Atlas cluster and a GitHub OAuth App (callback URL: `http://localhost:5173/api/auth/callback/github`).

1. Install the dependencies of both projects:

   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Create the backend environment file and fill in your values:

   ```bash
   cd backend
   cp .env.example .env
   ```

   `.env` is ignored by git. Never commit it.

## Run the app

Start both projects in two separate terminals:

```bash
# Terminal 1: backend on http://localhost:3001
cd backend
npm run dev
```

```bash
# Terminal 2: frontend on http://localhost:5173
cd frontend
npm run dev
```

Open <http://localhost:5173>. The frontend forwards all `/api` requests to the backend, so use port 5173 in the browser.

## Run the tests

Each project has its own tests. They run once and exit:

```bash
cd backend && npm test
cd frontend && npm test
```
