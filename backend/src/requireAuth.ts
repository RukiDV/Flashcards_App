import { fromNodeHeaders } from "better-auth/node";
import type { NextFunction, Request, Response } from "express";
import { auth } from "./auth.js";

// Protects a route: only requests with a valid login session get through.
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  // Better Auth reads the session cookie from the headers and looks it up.
  // fromNodeHeaders converts Express headers to the format Better Auth expects.
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    res.status(401).json({ error: "Not logged in" });
    return;
  }

  // Hand the logged-in user to the next handler. The owner of a card always
  // comes from here, never from the request body.
  res.locals.user = session.user;
  next();
}
