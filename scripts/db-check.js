import "dotenv/config";
import mongoose from "mongoose";
import { connectDb } from "../src/db.js";

try {
  await connectDb(process.env.MONGODB_URI);
  console.log("DB NAME:", mongoose.connection.name);

  const Check = mongoose.model("__conn_check", new mongoose.Schema({ ts: Date }));
  const doc = await Check.create({ ts: new Date() });
  const found = await Check.findById(doc._id);
  console.log("WRITE/READ OK:", !!found);

  await mongoose.connection.dropCollection("__conn_check").catch(() => {});
  await mongoose.disconnect();
  console.log("DB CHECK OK");
  process.exit(0);
} catch (e) {
  console.error("DB CHECK FAILED:", e.message);
  process.exit(1);
}
