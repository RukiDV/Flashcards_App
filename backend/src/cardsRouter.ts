import { Router } from "express";

// The router is mounted behind requireAuth in app.ts, so every route in it is protected.
export const cardsRouter = Router();
