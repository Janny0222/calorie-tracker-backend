import { User } from "../models/User.js";
import { dailyCalorieTarget, macroTargets } from "../lib/targets.js";

export const getMe = async (req, res) => {
  const u = await User.findById(req.userId);
  if (!u) return res.status(404).json({ error: "Not found" });
  res.json({ id: u._id, name: u.name, email: u.email, profile: u.profile, targets: u.targets });
};

export const updateProfile = async (req, res) => {
  const ALLOWED = ["sex", "age", "heightCm", "weightKg", "activityLevel", "goal"];
  const patch = {};
  for (const key of ALLOWED) {
    if (req.body[key] !== undefined) patch[`profile.${key}`] = req.body[key];
  }
  if (Object.keys(patch).length === 0) {
    return res.status(400).json({ error: "No valid profile fields provided" });
  }

  const updated = await User.findByIdAndUpdate(
    req.userId,
    { $set: patch },
    { returnDocument: "after", runValidators: true }
  );
  if (!updated) return res.status(404).json({ error: "Not found" });

  // Recompute targets if profile is complete enough
  const p = updated.profile;
  if (p?.sex && p?.age && p?.heightCm && p?.weightKg && p?.activityLevel && p?.goal) {
    const calories = dailyCalorieTarget(p);
    const macros = macroTargets(calories);
    await User.findByIdAndUpdate(req.userId, {
      $set: { targets: { calories, ...macros } },
    });
    updated.targets = { calories, ...macros };
  }

  res.json({ id: updated._id, name: updated.name, email: updated.email, profile: updated.profile, targets: updated.targets });
};
