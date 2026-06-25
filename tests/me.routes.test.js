import request from "supertest";
import { connect, clear, disconnect } from "./helpers/db.js";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "test-secret";
const app = createApp();

beforeAll(connect);
afterEach(clear);
afterAll(disconnect);

test("rejects without token, returns profile with token", async () => {
  const noauth = await request(app).get("/api/me");
  expect(noauth.status).toBe(401);

  const signup = await request(app).post("/api/auth/signup")
    .send({ name: "Jan", email: "jan@example.com", password: "secret123" });
  const token = signup.body.token;

  const me = await request(app).get("/api/me").set("Authorization", `Bearer ${token}`);
  expect(me.status).toBe(200);
  expect(me.body.email).toBe("jan@example.com");
});
