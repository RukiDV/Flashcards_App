import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "./app.js";
import { auth } from "./auth.js";

afterEach(() => {
  // Remove any stub so tests don't affect each other
  vi.restoreAllMocks();
});

describe("GET /api/health", () => {
  it("answers 200 with { status: 'ok' } without a login", async () => {
    // supertest sends a fake request straight to the app, no real port needed
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});

describe("GET /api/me", () => {
  it("answers 401 when nobody is logged in", async () => {
    const response = await request(app).get("/api/me");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Not logged in" });
  });

  it("answers 200 with the user when logged in", async () => {
    // Pretend Better Auth found a valid session (no database needed)
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      session: {},
      user: { id: "user-1", name: "Test User", image: null },
    } as never);

    const response = await request(app).get("/api/me");

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Test User");
  });
});

describe("/api/cards", () => {
  it("answers 401 without a login", async () => {
    const response = await request(app).get("/api/cards");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Not logged in" });
  });
});
