export const NUTRIENTS = ["calories", "protein", "carbs", "fat", "sodium", "sugar", "fiber"];

export function scaleNutrients(per100g, grams) {
  if (!(grams > 0)) throw new Error("grams must be > 0");
  const out = {};
  for (const n of NUTRIENTS) {
    const v = (Number(per100g[n]) || 0) * grams / 100;
    out[n] = Math.round(v * 10) / 10;
  }
  return out;
}
