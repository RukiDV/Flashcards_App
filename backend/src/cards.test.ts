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

describe("GET /api/cards filters", () => {
  // Pretend the database has no cards; we only look at the query it receives
  function fakeFind() {
    return vi
      .spyOn(CardModel, "find")
      .mockReturnValue({ sort: () => Promise.resolve([]) } as never);
  }

  it("asks the database for not known cards of the logged-in user only", async () => {
    loginAs("user-1");
    const find = fakeFind();

    const response = await request(app).get("/api/cards?known=false&topic=web");

    expect(response.status).toBe(200);
    expect(find).toHaveBeenCalledWith({
      known: false,
      topic: "web",
      owner: "user-1",
    });
  });

  it("does not filter when no query is given, but still filters by owner", async () => {
    loginAs("user-1");
    const find = fakeFind();

    await request(app).get("/api/cards");

    expect(find).toHaveBeenCalledWith({ owner: "user-1" });
  });

  it("answers 400 for an invalid known value", async () => {
    loginAs("user-1");
    const find = fakeFind();

    const response = await request(app).get("/api/cards?known=maybe");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "known must be true or false" });
    expect(find).not.toHaveBeenCalled();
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
