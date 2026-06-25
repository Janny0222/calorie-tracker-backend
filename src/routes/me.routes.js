import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { getMe, updateProfile } from "../controllers/me.controller.js";

const router = Router();

router.get("/", requireAuth, getMe);
router.put("/profile", requireAuth, updateProfile);

export default router;
