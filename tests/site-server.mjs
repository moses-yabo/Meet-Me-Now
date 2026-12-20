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
const messages = [];
mongoose.models.Message.collection.find = ({ thread }) => ({
  toArray: async () =>
    messages.filter((m) => !thread || m.thread === thread).reverse(),
});
mongoose.models.Message.collection.insertOne = async (row) => {
  messages.push(row);
  return { acknowledged: true, insertedId: row._id };
};
await import("../server.mjs");
