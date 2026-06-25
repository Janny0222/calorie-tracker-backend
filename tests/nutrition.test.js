import { scaleNutrients, NUTRIENTS } from "../src/lib/nutrition.js";

const chicken = { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 74, sugar: 0, fiber: 0 };

test("scales nutrients by grams", () => {
  const r = scaleNutrients(chicken, 200);
  expect(r.calories).toBe(330);
  expect(r.protein).toBe(62);
  expect(r.fat).toBe(7.2);
  expect(r.sodium).toBe(148);
});

test("covers all tracked nutrients", () => {
  const r = scaleNutrients(chicken, 100);
  expect(Object.keys(r).sort()).toEqual([...NUTRIENTS].sort());
});

test("rejects non-positive grams", () => {
  expect(() => scaleNutrients(chicken, 0)).toThrow("grams must be > 0");
});
