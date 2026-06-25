import { Food } from "../models/Food.js";
import { searchUsdaFoods } from "../lib/usda.js";
import { scaleNutrients } from "../lib/nutrition.js";

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const search = async (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.status(400).json({ error: "Query 'q' is required" });

  const rx = new RegExp(escapeRegex(q), "i");
  const cached = await Food.find({
    name: rx,
    $or: [{ ownerId: null }, { ownerId: req.userId }],
  }).limit(20);
  if (cached.length > 0) return res.json({ source: "cache", foods: cached });

  let mapped = [];
  try {
    mapped = await searchUsdaFoods(q, { apiKey: process.env.USDA_API_KEY });
  } catch (e) {
    return res.status(502).json({ error: "Food data source unavailable", detail: e.message });
  }

  const saved = [];
  for (const m of mapped) {
    const doc = await Food.findOneAndUpdate(
      { source: m.source, externalId: m.externalId },
      { $set: m },
      { upsert: true, returnDocument: "after" }
    );
    saved.push(doc);
  }
  res.json({ source: "usda", foods: saved });
};

export const createCustomFood = async (req, res) => {
  const { name, per100g } = req.body;
  if (!name || !per100g) return res.status(400).json({ error: "name and per100g are required" });
  const food = await Food.create({ name, per100g, source: "custom", ownerId: req.userId });
  res.status(201).json(food);
};

export const getNutrition = async (req, res) => {
  const grams = Number(req.query.grams);
  if (!(grams > 0)) return res.status(400).json({ error: "grams must be > 0" });
  const food = await Food.findById(req.params.id);
  if (!food) return res.status(404).json({ error: "Food not found" });
  res.json({
    foodId: food._id,
    name: food.name,
    grams,
    nutrients: scaleNutrients(food.per100g.toObject(), grams),
  });
};