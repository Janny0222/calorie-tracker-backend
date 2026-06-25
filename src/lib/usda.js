import { NUTRIENTS } from "./nutrition.js";

// USDA nutrientNumber -> our nutrient key (all per 100g). Energy handled separately.
const NUTRIENT_MAP = {
  "203": "protein",
  "204": "fat",
  "205": "carbs",
  "307": "sodium",
  "269": "sugar",
  "291": "fiber",
};

// Energy (kcal) can be reported under different nutrientNumbers.
// 208 = Energy (SR Legacy), 957 = Atwater General (Foundation), 958 = Atwater Specific (Foundation).
// Note: nutrientId 2047/2048 maps to nutrientNumber 957/958 in the search API response.
const ENERGY_KCAL_NUMBERS = ["208", "957", "958"];

const USDA_SEARCH_URL = "https://api.nal.usda.gov/fdc/v1/foods/search";

/** Convert a USDA food object into our normalized shape. */
export function mapUsdaFood(food) {
  const per100g = Object.fromEntries(NUTRIENTS.map((n) => [n, 0]));
  const energy = {}; // number -> kcal value
  for (const fn of food.foodNutrients || []) {
    const num = String(fn.nutrientNumber);
    const val = Number(fn.value) || 0;
    const unit = (fn.unitName || "").toUpperCase();
    if (ENERGY_KCAL_NUMBERS.includes(num)) {
      // 208 has no unit guard (always kcal in this API); Atwater ones must be KCAL (not kJ)
      if (num === "208" || unit === "KCAL" || unit === "") energy[num] = val;
      continue;
    }
    const key = NUTRIENT_MAP[num];
    if (key) per100g[key] = val;
  }
  per100g.calories = energy["208"] ?? energy["957"] ?? energy["958"] ?? 0;
  return {
    name: food.description,
    source: "usda",
    externalId: String(food.fdcId),
    per100g,
  };
}

/** Search USDA FoodData Central. fetchImpl is injectable for testing. */
export async function searchUsdaFoods(query, { apiKey, fetchImpl = fetch } = {}) {
  if (!apiKey) throw new Error("USDA_API_KEY is not set");
  const url =
    `${USDA_SEARCH_URL}?query=${encodeURIComponent(query)}` +
    `&pageSize=20&dataType=${encodeURIComponent("Foundation,SR Legacy")}&api_key=${apiKey}`;
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`USDA request failed: ${res.status}`);
  const data = await res.json();
  return (data.foods || []).map(mapUsdaFood);
}
