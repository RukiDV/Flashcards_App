import { Router } from "express";
import { CardModel, toCard } from "./cardModel.js";
import { validateNewCard } from "./validateCard.js";

// The router is mounted behind requireAuth in app.ts, so every route in it is protected.
export const cardsRouter = Router();

// GET /api/cards: list the cards of the logged-in user (and only theirs)
cardsRouter.get("/", async (_req, res) => {
  // The filter { owner } is what keeps other users' cards out of the list.
  // Newest cards first.
  const cards = await CardModel.find({ owner: res.locals.user.id }).sort({
    _id: -1,
  });

  res.status(200).json(cards.map(toCard));
});

// POST /api/cards: create a card for the logged-in user
cardsRouter.post("/", async (req, res) => {
  const result = validateNewCard(req.body);
  if ("error" in result) {
    res.status(400).json({ error: result.error });
    return;
  }

  // The owner comes from the session (set by requireAuth), never from the body
  const card = await CardModel.create({
    ...result.data,
    owner: res.locals.user.id,
  });

  res.status(201).json(toCard(card));
});
