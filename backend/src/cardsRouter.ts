import { Router } from "express";
import mongoose from "mongoose";
import { CardModel, toCard } from "./cardModel.js";
import {
  validateCardFilter,
  validateCardUpdate,
  validateNewCard,
} from "./validateCard.js";

// The router is mounted behind requireAuth in app.ts, so every route in it is protected.
export const cardsRouter = Router();

// GET /api/cards: list the cards of the logged-in user (and only theirs)
// Optional filters: ?known=true|false and ?topic=text (can be combined)
cardsRouter.get("/", async (req, res) => {
  const result = validateCardFilter(req.query);
  if ("error" in result) {
    res.status(400).json({ error: result.error });
    return;
  }

  // The owner is added LAST and is always part of the query. It is what keeps
  // other users' cards out of the list, whatever the filters say.
  // Newest cards first.
  const cards = await CardModel.find({
    ...result.filter,
    owner: res.locals.user.id,
  }).sort({ _id: -1 });

  res.status(200).json(cards.map(toCard));
});

// PUT /api/cards/:id: replace question, answer, topic and known of one of my cards
cardsRouter.put("/:id", async (req, res) => {
  const { id } = req.params;

  // Not a valid id: same answer as an unknown id, so nothing leaks
  if (!mongoose.isValidObjectId(id)) {
    res.status(404).json({ error: "Card not found" });
    return;
  }

  const result = validateCardUpdate(req.body);
  if ("error" in result) {
    res.status(400).json({ error: result.error });
    return;
  }

  // Match the id AND the owner: a card of another user simply is not found.
  // returnDocument: "after" gives back the card as it is after the update.
  const card = await CardModel.findOneAndUpdate(
    { _id: id, owner: res.locals.user.id },
    result.data,
    { returnDocument: "after" },
  );

  if (!card) {
    res.status(404).json({ error: "Card not found" });
    return;
  }

  res.status(200).json(toCard(card));
});

// DELETE /api/cards/:id: delete one of my cards
cardsRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;

  // Not a valid id: same answer as an unknown id, so nothing leaks
  if (!mongoose.isValidObjectId(id)) {
    res.status(404).json({ error: "Card not found" });
    return;
  }

  // Match the id AND the owner: a card of another user simply is not found
  const card = await CardModel.findOneAndDelete({
    _id: id,
    owner: res.locals.user.id,
  });

  if (!card) {
    res.status(404).json({ error: "Card not found" });
    return;
  }

  // 204 means success without a body
  res.status(204).send();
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
