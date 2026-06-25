import { mapUsdaFood, searchUsdaFoods } from "../src/lib/usda.js";

const fixture = {
  fdcId: 2646170,
  description: "Chicken, breast, boneless, skinless, raw",
  foodNutrients: [
    { nutrientNumber: "208", value: 120 },
    { nutrientNumber: "203", value: 22.5 },
    { nutrientNumber: "204", value: 2.6 },
    { nutrientNumber: "205", value: 0 },
    { nutrientNumber: "307", value: 65.8 },
    { nutrientNumber: "269", value: 0 },
    { nutrientNumber: "291", value: 0 },
    { nutrientNumber: "303", value: 0.354 }, // iron - ignored
  ],
};

test("maps USDA food to per100g shape", () => {
  const f = mapUsdaFood(fixture);
  expect(f.name).toBe("Chicken, breast, boneless, skinless, raw");
  expect(f.source).toBe("usda");
  expect(f.externalId).toBe("2646170");
  expect(f.per100g.calories).toBe(120);
  expect(f.per100g.protein).toBe(22.5);
  expect(f.per100g.sodium).toBe(65.8);
  expect(f.per100g).not.toHaveProperty("iron");
});

test("searchUsdaFoods uses injected fetch and maps results", async () => {
  const fakeFetch = async (url) => {
    expect(url).toContain("query=chicken");
    expect(url).toContain("api_key=test-key");
    return { ok: true, json: async () => ({ foods: [fixture] }) };
  };
  const foods = await searchUsdaFoods("chicken", { apiKey: "test-key", fetchImpl: fakeFetch });
  expect(foods).toHaveLength(1);
  expect(foods[0].per100g.calories).toBe(120);
});

test("searchUsdaFoods throws without api key", async () => {
  await expect(searchUsdaFoods("chicken", {})).rejects.toThrow("USDA_API_KEY is not set");
});
