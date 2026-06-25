import mongoose from "mongoose";

const weightLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  weightKg: { type: Number, required: true, min: 1 },
  loggedAt: { type: Date, default: Date.now },
  note: { type: String, default: "" },
}, { timestamps: true });

weightLogSchema.index({ userId: 1, loggedAt: -1 });

export const WeightLog = mongoose.model("WeightLog", weightLogSchema);
