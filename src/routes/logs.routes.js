import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { deleteLogEntry, getDailyLogs, logFoodEntry } from "../controllers/log.controller.js";

const router = Router();

// POST /api/logs  — log a food entry
router.post("/", requireAuth, logFoodEntry);

// GET /api/logs/daily?date=YYYY-MM-DD  — logs + totals for one day
router.get("/daily", requireAuth, getDailyLogs);

// DELETE /api/logs/:id  — remove own log entry
router.delete("/:id", requireAuth, deleteLogEntry);

export default router;
