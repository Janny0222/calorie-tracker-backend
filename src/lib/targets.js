export const ACTIVITY = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, veryActive: 1.9 };
const GOAL_ADJUST = { lose: -500, maintain: 0, gain: 500 };

export function bmr({ sex, age, heightCm, weightKg }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

export function dailyCalorieTarget({ sex, age, heightCm, weightKg, activityLevel, goal }) {
  const tdee = bmr({ sex, age, heightCm, weightKg }) * (ACTIVITY[activityLevel] ?? 1.2);
  return Math.round(tdee + (GOAL_ADJUST[goal] ?? 0));
}

export function macroTargets(calories) {
  return {
    protein: Math.round((calories * 0.3) / 4),
    carbs: Math.round((calories * 0.4) / 4),
    fat: Math.round((calories * 0.3) / 9),
  };
}
