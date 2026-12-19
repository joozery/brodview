import { MongoClient, type Db } from "mongodb";

// Reuse one client across hot reloads in dev and across requests in production.
const globalForMongo = globalThis as unknown as { _mongoClient?: Promise<MongoClient> };

export function isMongoConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (see .env.example)");
  globalForMongo._mongoClient ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect();
  const client = await globalForMongo._mongoClient;
  return client.db(process.env.MONGODB_DB || "brodingview");
}
