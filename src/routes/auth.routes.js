import { Router } from "express";
import { signup, login } from "../controllers/auth.controller.js";

const router = Router();
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

router.post("/signup", signup);
router.post("/login", login);

export default router;
