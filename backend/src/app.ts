import express from "express";
import type { NextFunction, Request, Response } from "express";

export const app = express();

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
