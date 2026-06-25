import request from "supertest";
import { connect, clear, disconnect } from "./helpers/db.js";
import { createApp } from "../src/app.js";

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

test("update profile requires auth", async () => {
  const res = await request(app).put("/api/me/profile").send({ sex: "male" });
  expect(res.status).toBe(401);
});

test("update profile rejects empty body", async () => {
  const token = await authToken();
  const res = await request(app).put("/api/me/profile")
    .set("Authorization", `Bearer ${token}`)
    .send({});
  expect(res.status).toBe(400);
});

test("update profile saves partial fields", async () => {
  const token = await authToken();
  const res = await request(app).put("/api/me/profile")
    .set("Authorization", `Bearer ${token}`)
    .send({ sex: "male", age: 25 });

  expect(res.status).toBe(200);
  expect(res.body.profile.sex).toBe("male");
  expect(res.body.profile.age).toBe(25);
});

test("update profile auto-computes targets when complete", async () => {
  const token = await authToken();
  const res = await request(app).put("/api/me/profile")
    .set("Authorization", `Bearer ${token}`)
    .send({
      sex: "male",
      age: 25,
      heightCm: 175,
      weightKg: 70,
      activityLevel: "moderate",
      goal: "maintain",
    });

  expect(res.status).toBe(200);
  expect(res.body.targets.calories).toBeGreaterThan(0);
  expect(res.body.targets.protein).toBeGreaterThan(0);
  expect(res.body.targets.carbs).toBeGreaterThan(0);
  expect(res.body.targets.fat).toBeGreaterThan(0);
});

test("targets update correctly when goal changes to lose", async () => {
  const token = await authToken();
  const maintain = await request(app).put("/api/me/profile")
    .set("Authorization", `Bearer ${token}`)
    .send({ sex: "female", age: 28, heightCm: 162, weightKg: 60, activityLevel: "light", goal: "maintain" });

  const lose = await request(app).put("/api/me/profile")
    .set("Authorization", `Bearer ${token}`)
    .send({ goal: "lose" });

  expect(lose.body.targets.calories).toBe(maintain.body.targets.calories - 500);
});

test("profile update ignores unknown fields", async () => {
  const token = await authToken();
  const res = await request(app).put("/api/me/profile")
    .set("Authorization", `Bearer ${token}`)
    .send({ sex: "male", hacker: "injected" });

  expect(res.status).toBe(200);
  expect(res.body.profile.hacker).toBeUndefined();
});
