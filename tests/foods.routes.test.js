import request from "supertest";
import { connect, clear, disconnect } from "./helpers/db.js";
import { createApp } from "../src/app.js";
import { Food } from "../src/models/Food.js";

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

test("search requires auth", async () => {
  const res = await request(app).get("/api/foods/search?q=chicken");
  expect(res.status).toBe(401);
});

test("search returns cached foods (no network)", async () => {
  const token = await authToken();
  await Food.create({
    name: "Chicken Breast", source: "usda", externalId: "1",
    per100g: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 },
  });
  const res = await request(app).get("/api/foods/search?q=chicken")
    .set("Authorization", `Bearer ${token}`);
  expect(res.status).toBe(200);
  expect(res.body.source).toBe("cache");
  expect(res.body.foods[0].name).toBe("Chicken Breast");
});

test("create a custom food", async () => {
  const token = await authToken();
  const res = await request(app).post("/api/foods")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Lola's Adobo", per100g: { calories: 180, protein: 14, carbs: 3, fat: 12, sodium: 600, sugar: 1, fiber: 0 } });
  expect(res.status).toBe(201);
  expect(res.body.source).toBe("custom");
  expect(res.body.name).toBe("Lola's Adobo");
});

test("gram-based nutrition endpoint scales correctly", async () => {
  const token = await authToken();
  const food = await Food.create({
    name: "Chicken Breast", source: "usda", externalId: "1",
    per100g: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 },
  });
  const res = await request(app).get(`/api/foods/${food._id}/nutrition?grams=200`)
    .set("Authorization", `Bearer ${token}`);
  expect(res.status).toBe(200);
  expect(res.body.nutrients.calories).toBe(330);
  expect(res.body.nutrients.protein).toBe(62);
  expect(res.body.nutrients.sodium).toBe(148);
});

test("nutrition endpoint rejects bad grams", async () => {
  const token = await authToken();
  const food = await Food.create({
    name: "Rice", source: "filipino",
    per100g: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3, sodium: 1, sugar: 0, fiber: 0.4 },
  });
  const res = await request(app).get(`/api/foods/${food._id}/nutrition?grams=0`)
    .set("Authorization", `Bearer ${token}`);
  expect(res.status).toBe(400);
});
