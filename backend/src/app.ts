import { toNodeHandler } from "better-auth/node";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { auth } from "./auth.js";
import { cardsRouter } from "./cardsRouter.js";
import { requireAuth } from "./requireAuth.js";

export const app = express();

// Better Auth handles /api/auth/* (login, callback, logout, session).
// It must come BEFORE express.json(), because it reads the raw request body itself.
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

// Public health check: verify the server is up
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// Returns the logged-in user, or 401 (from requireAuth) if nobody is logged in
app.get("/api/me", requireAuth, (_req, res) => {
  const { id, name, image } = res.locals.user;
  res.status(200).json({ id, name, image });
});

// Every route in cardsRouter requires a login (401 otherwise)
app.use("/api/cards", requireAuth, cardsRouter);

// Order matters: Express checks middleware top to bottom.
// Everything below must stay AFTER all routes.

// 404 handler: only reached when no route above matched the request
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

// Central error handler: catches errors thrown in any route.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});
