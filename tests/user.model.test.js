import { connect, clear, disconnect } from "./helpers/db.js";
import { User } from "../src/models/User.js";

beforeAll(connect);
afterEach(clear);
afterAll(disconnect);

test("creates a user and enforces unique email", async () => {
  await User.create({ name: "Jan", email: "Jan@Example.com", passwordHash: "x" });
  const found = await User.findOne({ email: "jan@example.com" });
  expect(found.name).toBe("Jan");
  await expect(User.create({ name: "Dup", email: "jan@example.com", passwordHash: "y" }))
    .rejects.toThrow();
});
