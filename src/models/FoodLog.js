import mongoose from "mongoose";

const nutrientSnapshotSchema = new mongoose.Schema({
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 },
  sodium: { type: Number, default: 0 },
  sugar: { type: Number, default: 0 },
  fiber: { type: Number, default: 0 },
}, { _id: false });

const foodLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  foodId: { type: mongoose.Schema.Types.ObjectId, ref: "Food", required: true },
  foodName: { type: String, required: true },
  grams: { type: Number, required: true, min: 0.1 },
  mealType: { type: String, enum: ["breakfast", "lunch", "dinner", "snack"], default: "snack" },
  loggedAt: { type: Date, default: Date.now },
  nutrients: { type: nutrientSnapshotSchema, required: true },
}, { timestamps: true });

foodLogSchema.index({ userId: 1, loggedAt: -1 });

export const FoodLog = mongoose.model("FoodLog", foodLogSchema);
