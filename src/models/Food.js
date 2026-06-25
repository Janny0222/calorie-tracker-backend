import mongoose from "mongoose";

const per100gSchema = new mongoose.Schema({
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
  sodium: { type: Number, default: 0 },
  sugar: { type: Number, default: 0 },
  fiber: { type: Number, default: 0 },
}, { _id: false });

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  source: { type: String, enum: ["usda", "off", "filipino", "custom"], required: true },
  externalId: { type: String },
  per100g: { type: per100gSchema, required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: true });

foodSchema.index({ source: 1, externalId: 1 });

export const Food = mongoose.model("Food", foodSchema);
