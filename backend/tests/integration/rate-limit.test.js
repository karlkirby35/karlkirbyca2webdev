import { describe, expect, test, vi } from "vitest";

// Set a low limit before the app and its middleware are imported.
vi.hoisted(() => {
  process.env.AUTH_RATE_LIMIT = "3";
});

import request from "supertest";
import app from "../../src/app.js";

describe("rate limiting authentication endpoints", () => {
  test("blocks the fourth login attempt", async () => {
    for (let i = 0; i < 3; i++) {
      const res = await request(app).post("/api/auth/login").send({});
      expect(res.status).toBe(400);
    }

    const res = await request(app).post("/api/auth/login").send({});

    expect(res.status).toBe(429);
    expect(res.body).toEqual({
      error: "Too many login attempts. Please try again in 15 minutes.",
    });
  });

  test("blocks the fourth registration attempt", async () => {
    for (let i = 0; i < 3; i++) {
      const res = await request(app).post("/api/auth/register").send({});
      expect(res.status).toBe(400);
    }

    const res = await request(app).post("/api/auth/register").send({});

    expect(res.status).toBe(429);
    expect(res.body).toEqual({
      error: "Too many registration attempts. Please try again in 15 minutes.",
    });
  });
});
