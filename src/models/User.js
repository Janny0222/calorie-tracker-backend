import mongoose from "mongoose";

const profileSchema = new mongoose.Schema({
  sex: { type: String, enum: ["male", "female"] },
  age: Number,
  heightCm: Number,
  weightKg: Number,
  activityLevel: { type: String, enum: ["sedentary", "light", "moderate", "active", "veryActive"] },
  goal: { type: String, enum: ["lose", "maintain", "gain"] },
}, { _id: false });

const targetsSchema = new mongoose.Schema({
  calories: Number, protein: Number, carbs: Number, fat: Number,
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  profile: profileSchema,
  targets: targetsSchema,
}, { timestamps: true });

export const User = mongoose.model("User", userSchema);
