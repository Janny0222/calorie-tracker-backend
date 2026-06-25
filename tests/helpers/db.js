import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongod;

export async function connect() {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}
export async function clear() {
  for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({});
}
export async function disconnect() {
  await mongoose.disconnect();
  await mongod.stop();
}
