import request from "supertest";
import { connect, clear, disconnect } from "./helpers/db.js";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "test-secret";
const app = createApp();

beforeAll(connect);
afterEach(clear);
afterAll(disconnect);

test("signup then login", async () => {
  const signup = await request(app).post("/api/auth/signup")
    .send({ name: "Jan", email: "jan@example.com", password: "secret123" });
  expect(signup.status).toBe(201);
  expect(signup.body.token).toBeTruthy();
  expect(signup.body.user.email).toBe("jan@example.com");

  const dup = await request(app).post("/api/auth/signup")
    .send({ name: "Jan", email: "jan@example.com", password: "secret123" });
  expect(dup.status).toBe(409);

  const login = await request(app).post("/api/auth/login")
    .send({ email: "jan@example.com", password: "secret123" });
  expect(login.status).toBe(200);
  expect(login.body.token).toBeTruthy();

  const bad = await request(app).post("/api/auth/login")
    .send({ email: "jan@example.com", password: "nope" });
  expect(bad.status).toBe(401);
});
