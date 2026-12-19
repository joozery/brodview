// Usage: npm run seed   (reads MONGODB_URI / MONGODB_DB from .env.local)
import { MongoClient } from "mongodb";
import { villas } from "../src/data/villas.ts";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set (put it in .env.local)");

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
try {
  await client.connect();
  const col = client.db(process.env.MONGODB_DB || "brodingview").collection("villas");
  await col.createIndex({ slug: 1 }, { unique: true });
  // Upsert by slug so re-running never duplicates.
  const res = await col.bulkWrite(
    villas.map((v, order) => ({
      updateOne: {
        filter: { slug: v.slug },
        update: { $set: { ...v, order, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
        upsert: true,
      },
    })),
  );
  console.log(`villas: ${res.upsertedCount} inserted, ${res.modifiedCount} updated (of ${villas.length})`);
} finally {
  await client.close();
}
