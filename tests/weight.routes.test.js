import request from "supertest";
import { connect, clear, disconnect } from "./helpers/db.js";
import { createApp } from "../src/app.js";
import { WeightLog } from "../src/models/WeightLog.js";

process.env.JWT_SECRET = "test-secret";
const app = createApp();

beforeAll(connect);
afterEach(clear);
afterAll(disconnect);

async function authToken() {
  const res = await request(app).post("/api/auth/signup")
    .send({ name: "Jan", email: "jan@example.com", password: "secret123" });
  return res.body.token;
}

// --- POST /api/weight ---

test("log weight requires auth", async () => {
  const res = await request(app).post("/api/weight").send({ weightKg: 70 });
  expect(res.status).toBe(401);
});

test("log weight creates entry", async () => {
  const token = await authToken();
  const res = await request(app).post("/api/weight")
    .set("Authorization", `Bearer ${token}`)
    .send({ weightKg: 72.5, note: "morning" });
  expect(res.status).toBe(201);
  expect(res.body.weightKg).toBe(72.5);
  expect(res.body.note).toBe("morning");
});

test("log weight rejects invalid weightKg", async () => {
  const token = await authToken();
  const res = await request(app).post("/api/weight")
    .set("Authorization", `Bearer ${token}`)
    .send({ weightKg: -5 });
  expect(res.status).toBe(400);
});

// --- GET /api/weight ---

test("get weight history requires auth", async () => {
  const res = await request(app).get("/api/weight");
  expect(res.status).toBe(401);
});

test("get weight history returns sorted entries", async () => {
  const token = await authToken();
  const meRes = await request(app).get("/api/me").set("Authorization", `Bearer ${token}`);
  const userId = meRes.body.id;

  await WeightLog.create([
    { userId, weightKg: 73, loggedAt: new Date("2025-06-01T08:00:00Z") },
    { userId, weightKg: 72.5, loggedAt: new Date("2025-06-02T08:00:00Z") },
    { userId, weightKg: 72, loggedAt: new Date("2025-06-03T08:00:00Z") },
  ]);

  const res = await request(app).get("/api/weight")
    .set("Authorization", `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body.entries).toHaveLength(3);
  // most recent first
  expect(res.body.entries[0].weightKg).toBe(72);
  expect(res.body.entries[2].weightKg).toBe(73);
});

test("get weight history only returns own entries", async () => {
  const tokenA = await authToken();
  const tokenB = (await request(app).post("/api/auth/signup")
    .send({ name: "B", email: "b@example.com", password: "secret123" })).body.token;

  const meA = await request(app).get("/api/me").set("Authorization", `Bearer ${tokenA}`);
  await WeightLog.create({ userId: meA.body.id, weightKg: 80 });

  const res = await request(app).get("/api/weight")
    .set("Authorization", `Bearer ${tokenB}`);

  expect(res.body.entries).toHaveLength(0);
});

// --- DELETE /api/weight/:id ---

test("delete weight entry requires auth", async () => {
  const res = await request(app).delete("/api/weight/000000000000000000000001");
  expect(res.status).toBe(401);
});

test("delete own weight entry succeeds", async () => {
  const token = await authToken();
  const meRes = await request(app).get("/api/me").set("Authorization", `Bearer ${token}`);
  const entry = await WeightLog.create({ userId: meRes.body.id, weightKg: 71 });

  const res = await request(app).delete(`/api/weight/${entry._id}`)
    .set("Authorization", `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body.deleted).toBe(true);
  expect(await WeightLog.findById(entry._id)).toBeNull();
});

test("cannot delete another user's weight entry", async () => {
  const tokenA = await authToken();
  const tokenB = (await request(app).post("/api/auth/signup")
    .send({ name: "B", email: "b@example.com", password: "secret123" })).body.token;

  const meA = await request(app).get("/api/me").set("Authorization", `Bearer ${tokenA}`);
  const entry = await WeightLog.create({ userId: meA.body.id, weightKg: 71 });

  const res = await request(app).delete(`/api/weight/${entry._id}`)
    .set("Authorization", `Bearer ${tokenB}`);

  expect(res.status).toBe(403);
});
