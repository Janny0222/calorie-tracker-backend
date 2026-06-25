import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const hashPassword = (plain) => bcrypt.hash(plain, 10);
export const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);
export const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
export const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);
