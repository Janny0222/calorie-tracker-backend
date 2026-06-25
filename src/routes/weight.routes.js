import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { logWeight, getWeightHistory, deleteWeight } from "../controllers/weight.controller.js";

const router = Router();

router.post("/", requireAuth, logWeight);
router.get("/", requireAuth, getWeightHistory);
router.delete("/:id", requireAuth, deleteWeight);

export default router;
