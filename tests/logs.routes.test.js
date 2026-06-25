import request from "supertest";
import { connect, clear, disconnect } from "./helpers/db.js";
import { createApp } from "../src/app.js";
import { Food } from "../src/models/Food.js";
import { FoodLog } from "../src/models/FoodLog.js";

process.env.JWT_SECRET = "test-secret";
const app = createApp();

beforeAll(connect);
afterEach(clear);
afterAll(disconnect);

async function authToken(email = "jan@example.com") {
  const res = await request(app).post("/api/auth/signup")
    .send({ name: "Jan", email, password: "secret123" });
  return res.body.token;
}

async function seedFood() {
  return Food.create({
    name: "Chicken Breast",
    source: "usda",
    externalId: "1",
    per100g: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 },
  });
}

// --- POST /api/logs ---

test("log food requires auth", async () => {
  const res = await request(app).post("/api/logs").send({ foodId: "abc", grams: 150 });
  expect(res.status).toBe(401);
});

test("log food creates entry with scaled nutrients", async () => {
  const token = await authToken();
  const food = await seedFood();

  const res = await request(app).post("/api/logs")
    .set("Authorization", `Bearer ${token}`)
    .send({ foodId: food._id, grams: 200, mealType: "lunch" });

  expect(res.status).toBe(201);
  expect(res.body.foodName).toBe("Chicken Breast");
  expect(res.body.grams).toBe(200);
  expect(res.body.mealType).toBe("lunch");
  expect(res.body.nutrients.calories).toBe(330);
  expect(res.body.nutrients.protein).toBe(62);
});

test("log food rejects missing foodId", async () => {
  const token = await authToken();
  const res = await request(app).post("/api/logs")
    .set("Authorization", `Bearer ${token}`)
    .send({ grams: 100 });
  expect(res.status).toBe(400);
});

test("log food rejects grams <= 0", async () => {
  const token = await authToken();
  const food = await seedFood();
  const res = await request(app).post("/api/logs")
    .set("Authorization", `Bearer ${token}`)
    .send({ foodId: food._id, grams: 0 });
  expect(res.status).toBe(400);
});

test("log food returns 404 for unknown foodId", async () => {
  const token = await authToken();
  const res = await request(app).post("/api/logs")
    .set("Authorization", `Bearer ${token}`)
    .send({ foodId: "000000000000000000000001", grams: 100 });
  expect(res.status).toBe(404);
});

// --- GET /api/logs/daily ---

test("daily log requires auth", async () => {
  const res = await request(app).get("/api/logs/daily?date=2025-01-01");
  expect(res.status).toBe(401);
});

test("daily log returns logs and totals for a date", async () => {
  const token = await authToken();
  const food = await seedFood();

  await FoodLog.create({
    userId: (await request(app).get("/api/me").set("Authorization", `Bearer ${token}`)).body.id,
    foodId: food._id,
    foodName: food.name,
    grams: 100,
    mealType: "breakfast",
    loggedAt: new Date("2025-06-01T08:00:00.000Z"),
    nutrients: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 },
  });

  const res = await request(app).get("/api/logs/daily?date=2025-06-01")
    .set("Authorization", `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body.date).toBe("2025-06-01");
  expect(res.body.logs).toHaveLength(1);
  expect(res.body.totals.calories).toBe(165);
  expect(res.body.totals.protein).toBe(31);
});

test("daily totals sum across multiple log entries", async () => {
  const token = await authToken();
  const food = await seedFood();
  const meRes = await request(app).get("/api/me").set("Authorization", `Bearer ${token}`);
  const userId = meRes.body.id;

  const baseLog = {
    userId,
    foodId: food._id,
    foodName: food.name,
    loggedAt: new Date("2025-06-01T12:00:00.000Z"),
  };

  await FoodLog.create([
    { ...baseLog, grams: 100, mealType: "lunch", nutrients: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 } },
    { ...baseLog, grams: 100, mealType: "dinner", nutrients: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 } },
  ]);

  const res = await request(app).get("/api/logs/daily?date=2025-06-01")
    .set("Authorization", `Bearer ${token}`);

  expect(res.body.logs).toHaveLength(2);
  expect(res.body.totals.calories).toBe(330);
  expect(res.body.totals.protein).toBe(62);
});

test("daily log rejects invalid date format", async () => {
  const token = await authToken();
  const res = await request(app).get("/api/logs/daily?date=01-06-2025")
    .set("Authorization", `Bearer ${token}`);
  expect(res.status).toBe(400);
});

test("daily log only returns current user's entries", async () => {
  const tokenA = await authToken("a@example.com");
  const tokenB = await authToken("b@example.com");
  const food = await seedFood();

  const meA = await request(app).get("/api/me").set("Authorization", `Bearer ${tokenA}`);

  await FoodLog.create({
    userId: meA.body.id,
    foodId: food._id,
    foodName: food.name,
    grams: 100,
    mealType: "lunch",
    loggedAt: new Date("2025-06-01T12:00:00.000Z"),
    nutrients: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 },
  });

  const res = await request(app).get("/api/logs/daily?date=2025-06-01")
    .set("Authorization", `Bearer ${tokenB}`);

  expect(res.body.logs).toHaveLength(0);
  expect(res.body.totals.calories).toBe(0);
});

// --- DELETE /api/logs/:id ---

test("delete log requires auth", async () => {
  const res = await request(app).delete("/api/logs/000000000000000000000001");
  expect(res.status).toBe(401);
});

test("delete own log entry succeeds", async () => {
  const token = await authToken();
  const food = await seedFood();
  const meRes = await request(app).get("/api/me").set("Authorization", `Bearer ${token}`);

  const log = await FoodLog.create({
    userId: meRes.body.id,
    foodId: food._id,
    foodName: food.name,
    grams: 100,
    mealType: "snack",
    nutrients: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 },
  });

  const res = await request(app).delete(`/api/logs/${log._id}`)
    .set("Authorization", `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body.deleted).toBe(true);
  expect(await FoodLog.findById(log._id)).toBeNull();
});

test("cannot delete another user's log", async () => {
  const tokenA = await authToken("a@example.com");
  const tokenB = await authToken("b@example.com");
  const food = await seedFood();
  const meA = await request(app).get("/api/me").set("Authorization", `Bearer ${tokenA}`);

  const log = await FoodLog.create({
    userId: meA.body.id,
    foodId: food._id,
    foodName: food.name,
    grams: 100,
    mealType: "snack",
    nutrients: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 },
  });

  const res = await request(app).delete(`/api/logs/${log._id}`)
    .set("Authorization", `Bearer ${tokenB}`);

  expect(res.status).toBe(403);
});
