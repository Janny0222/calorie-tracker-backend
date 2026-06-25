import { hashPassword, verifyPassword, signToken, verifyToken } from "../src/lib/auth.js";

process.env.JWT_SECRET = "test-secret";

test("hashes and verifies passwords", async () => {
  const hash = await hashPassword("secret123");
  expect(hash).not.toBe("secret123");
  expect(await verifyPassword("secret123", hash)).toBe(true);
  expect(await verifyPassword("wrong", hash)).toBe(false);
});

test("signs and verifies a token", () => {
  const token = signToken({ sub: "abc" });
  expect(verifyToken(token).sub).toBe("abc");
});
