import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { search, createCustomFood, getNutrition } from "../controllers/food.controller.js";

const router = Router();

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/foods/search?q=chicken
router.get("/search", requireAuth, search);

// POST /api/foods  (custom food)
router.post("/", requireAuth, createCustomFood);

// GET /api/foods/:id/nutrition?grams=200
router.get("/:id/nutrition", requireAuth, getNutrition);

export default router;
