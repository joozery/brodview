// Usage: npm run admin:create -- <username> <password> [display name]
// Creates the admin, or resets the password if the username already exists.
import { MongoClient } from "mongodb";
import { hashPassword } from "../src/lib/admin/password.ts";

const [usernameArg, password, ...nameParts] = process.argv.slice(2);
const username = usernameArg?.trim().toLowerCase();
if (!username || !password) {
  console.error("Usage: npm run admin:create -- <username> <password> [display name]");
  process.exit(1);
}

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set (put it in .env.local)");

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
try {
  await client.connect();
  const admins = client.db(process.env.MONGODB_DB || "brodingview").collection("admins");
  await admins.createIndex({ username: 1 }, { unique: true });
  const res = await admins.updateOne(
    { username },
    {
      $set: { passwordHash: await hashPassword(password) },
      $setOnInsert: { username, name: nameParts.join(" ") || username, createdAt: new Date() },
    },
    { upsert: true },
  );
  console.log(res.upsertedCount ? `created admin "${username}"` : `reset password for "${username}"`);
} finally {
  await client.close();
}
