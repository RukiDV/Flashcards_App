import { toNodeHandler } from "better-auth/node";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { auth } from "./auth.js";

export const app = express();

// Better Auth handles /api/auth/* (login, callback, logout, session).
// It must come BEFORE express.json(), because it reads the raw request body itself.
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

// Public health check: verify the server is up
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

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
