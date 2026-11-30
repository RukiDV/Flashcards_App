import mongoose from "mongoose";

// The Card type as the backend works with it. The frontend has its own copy on purpose.
export type Card = {
  id: string;
  question: string;
  answer: string;
  topic: string;
  known: boolean;
};

// What a card looks like in the database.
const cardSchema = new mongoose.Schema({
  // The id of the user who owns the card. Always comes from the session.
  owner: { type: String, required: true, index: true },
  question: { type: String, required: true },
  answer: { type: String, required: true },
  topic: { type: String, default: "" },
  known: { type: Boolean, default: false },
});

export const CardModel = mongoose.model("Card", cardSchema);

// Turns a database document into the card shape of the API contract:
// no _id, __v or owner, just an id.
export function toCard(doc: {
  id: string;
  question: string;
  answer: string;
  topic: string;
  known: boolean;
}): Card {
  return {
    id: doc.id,
    question: doc.question,
    answer: doc.answer,
    topic: doc.topic,
    known: doc.known,
  };
}
