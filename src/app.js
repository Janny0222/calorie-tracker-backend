import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import meRoutes from "./routes/me.routes.js";
import foodsRoutes from "./routes/foods.routes.js";
import logsRoutes from "./routes/logs.routes.js";
import weightRoutes from "./routes/weight.routes.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/auth", authRoutes);
  app.use("/api/me", meRoutes);
  app.use("/api/foods", foodsRoutes);
  app.use("/api/logs", logsRoutes);
  app.use("/api/weight", weightRoutes);
  return app;
}
