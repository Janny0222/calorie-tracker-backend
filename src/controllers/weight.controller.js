import { WeightLog } from "../models/WeightLog.js";

export const logWeight = async (req, res) => {
  const weightKg = Number(req.body.weightKg);
  if (!(weightKg > 0)) return res.status(400).json({ error: "weightKg must be > 0" });

  const entry = await WeightLog.create({
    userId: req.userId,
    weightKg,
    note: req.body.note || "",
    loggedAt: req.body.loggedAt ? new Date(req.body.loggedAt) : undefined,
  });

  res.status(201).json(entry);
};

export const getWeightHistory = async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 30, 100);
  const entries = await WeightLog.find({ userId: req.userId })
    .sort({ loggedAt: -1 })
    .limit(limit);
  res.json({ entries });
};

export const deleteWeight = async (req, res) => {
  const entry = await WeightLog.findById(req.params.id);
  if (!entry) return res.status(404).json({ error: "Entry not found" });
  if (String(entry.userId) !== String(req.userId)) {
    return res.status(403).json({ error: "Forbidden" });
  }
  await entry.deleteOne();
  res.json({ deleted: true });
};
