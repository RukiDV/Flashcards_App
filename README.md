# FlashFlip

FlashFlip is a full-stack flashcard app. Users log in with GitHub and manage their own cards: a question on the front, an answer on the back. While practicing, a card can be marked as "known".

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

The two projects are independent: each has its own `package.json`, dependencies, scripts and `.gitignore`. Nothing is shared between them. The `Card` type is written once in each project on purpose.

### Backend (`backend/src`)

| File | Purpose |
| --- | --- |
| `server.ts` | Connects to MongoDB, then starts the server on port 3001 |
| `app.ts` | Builds the Express app: auth routes, JSON parser, `/api/me`, `/api/cards`, 404 and error handler |
| `auth.ts` | Better Auth configuration (GitHub login, MongoDB storage) |
| `requireAuth.ts` | Middleware: answers 401 unless a valid session exists, and provides the user |
| `cardsRouter.ts` | The card routes (list, create, update, delete) |
| `validateCard.ts` | Validation of the request bodies (create, update) and of the list filters (`known`, `topic`) |
| `cardModel.ts` | The mongoose `Card` model and the `toCard` function that shapes API responses |
| `db.ts` | Opens the MongoDB connection |
| `seed.ts`, `sampleCards.ts` | Developer tool: fills the database with example cards for one user (see "Sample data") |
| `*.test.ts` | Tests (Vitest + Supertest) |

### Frontend (`frontend/src`)

| File | Purpose |
| --- | --- |
| `main.tsx` | Entry point; wraps the app in the router |
| `App.tsx` | Header, login and logout, navigation, the routes, and the states "loading", "server unreachable" and "logged out" |
| `Cards.tsx` | The card list (`/`): loads it with SWR, filter buttons (All / Not known / Known), loading, error and empty states |
| `CardForm.tsx` | Form to add a card; shows the error message of the API |
| `CardItem.tsx` | One card: known checkbox, edit and delete buttons |
| `CardEditForm.tsx` | Form to edit question, answer and topic of a card |
| `Practice.tsx` | The practice page (`/practice`): choose a topic as a tile, or practice the chosen one (`/practice?topic=...`) |
| `PracticeSession.tsx` | Practices the not known cards of one topic: "I knew it" saves `known: true`, "Not yet" goes on; arrow keys work too |
| `FlipCard.tsx` | A card with a question side and an answer side that turns around on click |
| `topics.ts` | Groups the cards by topic (`summarizeTopics`) and gives each topic a color (`topicHue`) |
| `Icons.tsx` | Small inline SVG icons |
| `api.ts` | All requests to the backend, the filter helpers, and the frontend `Card` type |
| `*.test.ts(x)` | Tests (Vitest + Testing Library) |

### Pages

| Address | Page |
| --- | --- |
| `/` | My cards: add, edit, mark as known, delete, filter |
| `/practice` | Choose a topic to practice |
| `/practice?topic=web` | Practice the cards of one topic (`?topic=` without a value: cards without a topic) |

The pages need a login. Logged-out visitors see the login screen on every address.

## Setup

You need Node.js, a MongoDB Atlas cluster and a GitHub OAuth App with the callback URL `http://localhost:5173/api/auth/callback/github` (the address of the page, port 5173, not 3001).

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

### Environment variables (`backend/.env`)

| Variable | Description |
| --- | --- |
| `PORT` | Port of the backend (default `3001`) |
| `MONGODB_URI` | MongoDB Atlas connection string, with the database name (e.g. `flashcards`) |
| `BETTER_AUTH_SECRET` | Long random string that signs the session cookie (e.g. `openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Address of the **page**: `http://localhost:5173` |
| `GITHUB_CLIENT_ID` | Client ID of your GitHub OAuth App |
| `GITHUB_CLIENT_SECRET` | Client secret of your GitHub OAuth App |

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

Open <http://localhost:5173>. Vite forwards all `/api` requests to the backend, so page and API are one address for the browser. The login cookie travels by itself and the backend needs no CORS settings.

## Sample data

To fill the app with example cards (for a demo), log in once and then run this in `backend/`:

```bash
npm run seed                    # if there is only one user
npm run seed -- "Name or email" # to choose the user
```

The script is a developer tool: the app never uses it. It adds the cards of `src/sampleCards.ts` for that user and skips cards that already exist, so running it twice is safe.

## Run the tests

Each project has its own tests. They run once and exit. The backend tests use no real database and need no `.env`.

```bash
cd backend && npm test
cd frontend && npm test
```

## API

All errors have the shape `{ "error": "message" }`. A card in a response looks like this (no `_id`, `__v` or owner):

```json
{
  "id": "6740c1f0a1b2c3d4e5f60718",
  "question": "What does CORS stand for?",
  "answer": "Cross-Origin Resource Sharing",
  "topic": "web",
  "known": false
}
```

| Route | Request body | Success | Errors |
| --- | --- | --- | --- |
| `GET /api/health` | | `200` `{ "status": "ok" }` | |
| `GET /api/me` | | `200` the user (`id`, `name`, `image`) | `401` not logged in |
| `GET /api/cards` | | `200` array of your cards, newest first (optional filters: see below) | `400` invalid filter, `401` |
| `POST /api/cards` | `{ question, answer, topic? }` | `201` the new card, `known` is `false` | `400` invalid, `401` |
| `PUT /api/cards/:id` | `{ question, answer, topic, known }` | `200` the updated card | `400` invalid, `401`, `404` |
| `DELETE /api/cards/:id` | | `204` without body | `401`, `404` |

### Filters for `GET /api/cards`

Both query parameters are optional and can be combined. The filtering is done by the API, and the filters only ever narrow down **your own** cards.

| Parameter | Values | Result |
| --- | --- | --- |
| `known` | `true` or `false` | only cards that are known, or only cards that are not known yet |
| `topic` | a text | only cards with exactly this topic; an empty value (`?topic=`) means cards without a topic |

Examples:

```
GET /api/cards?known=false              # cards I do not know yet
GET /api/cards?topic=web                # cards of the topic "web"
GET /api/cards?known=false&topic=web    # both together
```

Any other value for `known` (for example `?known=maybe`), or a repeated parameter (`?topic=a&topic=b`), answers `400` with `{ "error": "..." }`.

### Rules

- **Validation:** `question` and `answer` are required and must not be empty after trimming. Maximum length: question 200, answer 500, topic 40. `topic` is optional; a missing topic means an empty topic.
- **PUT replaces all four fields.** `question`, `answer` and `known` are required, and `known` must be `true` or `false`. A request that breaks a rule answers `400` and changes nothing.
- **Ownership:** a card belongs to the user who created it. The owner always comes from the session, never from the request body.
- **404, never 403:** an id that does not exist, is not a valid id, or belongs to another user answers `404`, so that ids of other users do not leak.
- **Protected routes:** all `/api/cards` routes and `/api/me` need a login (`401` otherwise). `/api/health` is public.

### Login routes

Login, callback and logout are provided by [Better Auth](https://www.better-auth.com) under `/api/auth/*`. GitHub is the only login method (no passwords, no registration). The page uses:

| Route | Purpose |
| --- | --- |
| `POST /api/auth/sign-in/social` | Starts the GitHub login (`{ provider: "github", callbackURL: "/" }`); answers with the GitHub URL |
| `GET /api/auth/callback/github` | Where GitHub sends the user back after the login |
| `POST /api/auth/sign-out` | Ends the session |
