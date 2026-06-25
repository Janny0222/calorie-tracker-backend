import { Food } from "../models/Food.js";
import { FoodLog } from "../models/FoodLog.js";
import { scaleNutrients, NUTRIENTS } from "../lib/nutrition.js";

export const logFoodEntry = async (req, res) => {
  const { foodId, grams, mealType, loggedAt } = req.body;
  if (!foodId) return res.status(400).json({ error: "foodId is required" });
  const g = Number(grams);
  if (!(g > 0)) return res.status(400).json({ error: "grams must be > 0" });

  const food = await Food.findById(foodId);
  if (!food) return res.status(404).json({ error: "Food not found" });

  const nutrients = scaleNutrients(food.per100g.toObject(), g);

  const log = await FoodLog.create({
    userId: req.userId,
    foodId: food._id,
    foodName: food.name,
    grams: g,
    mealType: mealType || "snack",
    loggedAt: loggedAt ? new Date(loggedAt) : undefined,
    nutrients,
  });

  res.status(201).json(log);
};

export const getDailyLogs = async (req, res) => {
  const dateStr = req.query.date;
  let start, end;

  if (dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return res.status(400).json({ error: "date must be YYYY-MM-DD" });
    }
    start = new Date(`${dateStr}T00:00:00.000Z`);
    end = new Date(`${dateStr}T23:59:59.999Z`);
  } else {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    start = new Date(`${today}T00:00:00.000Z`);
    end = new Date(`${today}T23:59:59.999Z`);
  }

  const logs = await FoodLog.find({
    userId: req.userId,
    loggedAt: { $gte: start, $lte: end },
  }).sort({ loggedAt: 1 });

  const totals = Object.fromEntries(NUTRIENTS.map((n) => [n, 0]));
  for (const log of logs) {
    for (const n of NUTRIENTS) {
      totals[n] = Math.round((totals[n] + (log.nutrients[n] || 0)) * 10) / 10;
    }
  }

  res.json({ date: start.toISOString().slice(0, 10), logs, totals });
};

export const deleteLogEntry = async (req, res) => {
  const log = await FoodLog.findById(req.params.id);
  if (!log) return res.status(404).json({ error: "Log entry not found" });
  if (String(log.userId) !== String(req.userId)) {
    return res.status(403).json({ error: "Forbidden" });
  }
  await log.deleteOne();
  res.json({ deleted: true });
};