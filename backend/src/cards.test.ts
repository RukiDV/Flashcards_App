import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "./app.js";
import { auth } from "./auth.js";
import { CardModel } from "./cardModel.js";

// A valid id format, so the request gets past the id check
const CARD_ID = "6740c1f0a1b2c3d4e5f60718";

// Pretend Better Auth found a valid session for this user (no database needed)
function loginAs(userId: string) {
  vi.spyOn(auth.api, "getSession").mockResolvedValue({
    session: {},
    user: { id: userId, name: "Test User", image: null },
  } as never);
}

afterEach(() => {
  // Remove all stubs so tests don't affect each other
  vi.restoreAllMocks();
});

describe("POST /api/cards", () => {
  it("answers 400 for an invalid card and saves nothing", async () => {
    loginAs("user-1");
    const create = vi.spyOn(CardModel, "create");

    const response = await request(app)
      .post("/api/cards")
      .send({ question: "   ", answer: "An answer" });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Question is required" });
    expect(create).not.toHaveBeenCalled();
  });
});

describe("card of another user", () => {
  // The card belongs to user-2. A fake database that behaves like MongoDB:
  // it only finds the card if the filter contains the right owner.
  const owner = "user-2";
  function fakeFind(filter: { _id?: string; owner?: string }) {
    return filter._id === CARD_ID && filter.owner === owner
      ? { id: CARD_ID, question: "Q", answer: "A", topic: "", known: false }
      : null;
  }

  it("cannot be changed: PUT answers 404", async () => {
    loginAs("user-1");
    const update = vi
      .spyOn(CardModel, "findOneAndUpdate")
      .mockImplementation(((filter: never) => fakeFind(filter)) as never);

    const response = await request(app)
      .put(`/api/cards/${CARD_ID}`)
      .send({ question: "Hacked", answer: "A", topic: "", known: true });

    expect(response.status).toBe(404);
    // The filter must contain the logged-in user as owner
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ owner: "user-1" }),
      expect.anything(),
      expect.anything(),
    );
  });

  it("cannot be deleted: DELETE answers 404", async () => {
    loginAs("user-1");
    const remove = vi
      .spyOn(CardModel, "findOneAndDelete")
      .mockImplementation(((filter: never) => fakeFind(filter)) as never);

    const response = await request(app).delete(`/api/cards/${CARD_ID}`);

    expect(response.status).toBe(404);
    expect(remove).toHaveBeenCalledWith(
      expect.objectContaining({ owner: "user-1" }),
    );
  });
});
