// Exercise real route actions and Mongoose query casting without a database or SMTP.
import mongoose from "mongoose";
if (process.env.NODE_ENV !== "test") throw Error("Playwright only");
const publications = new Map();
mongoose.connect = async () => mongoose;
await import("../build/server/index.js");
const collection = mongoose.models.Publication.collection;
collection.find = () => ({ toArray: async () => [...publications.values()] });
collection.updateOne = async ({ _id }, update) => {
  publications.set(_id, { _id, ...update.$set });
  return { acknowledged: true, matchedCount: 1 };
};
mongoose.models.Message.collection.find = () => {
  throw Error("Chat offline in browser tests");
};
await import("../server.mjs");
