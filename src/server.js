import "dotenv/config";
import { createApp } from "./app.js";
import { connectDb } from "./db.js";

const port = process.env.PORT || 5000;
await connectDb(process.env.MONGODB_URI);
createApp().listen(port, () => console.log(`API on :${port}`));
