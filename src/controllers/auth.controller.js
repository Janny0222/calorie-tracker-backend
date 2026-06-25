import { User } from "../models/User.js";
import { hashPassword, verifyPassword, signToken } from "../lib/auth.js";

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

export const signup = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "Missing fields" });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ error: "Email already registered" });
  const user = await User.create({ name, email, passwordHash: await hashPassword(password) });
  res.status(201).json({ token: signToken({ sub: String(user._id) }), user: publicUser(user) });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase() });
  if (!user || !(await verifyPassword(password, user.passwordHash)))
    return res.status(401).json({ error: "Invalid credentials" });
  res.json({ token: signToken({ sub: String(user._id) }), user: publicUser(user) });
};