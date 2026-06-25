import { bmr, dailyCalorieTarget, macroTargets, ACTIVITY } from "../src/lib/targets.js";

const male = { sex: "male", age: 30, heightCm: 175, weightKg: 75 };

test("Mifflin-St Jeor BMR for male", () => {
  // 10*75 + 6.25*175 - 5*30 + 5 = 1698.75
  expect(bmr(male)).toBeCloseTo(1698.75, 2);
});

test("maintain target = round(BMR * activity)", () => {
  const t = dailyCalorieTarget({ ...male, activityLevel: "sedentary", goal: "maintain" });
  expect(t).toBe(Math.round(1698.75 * ACTIVITY.sedentary)); // 2039
});

test("lose subtracts 500", () => {
  const maintain = dailyCalorieTarget({ ...male, activityLevel: "sedentary", goal: "maintain" });
  const lose = dailyCalorieTarget({ ...male, activityLevel: "sedentary", goal: "lose" });
  expect(lose).toBe(maintain - 500);
});

test("macro split 30/40/30", () => {
  const m = macroTargets(2000);
  expect(m.protein).toBe(150); // 2000*0.3/4
  expect(m.carbs).toBe(200);   // 2000*0.4/4
  expect(m.fat).toBe(67);      // 2000*0.3/9 = 66.7 -> 67
});
