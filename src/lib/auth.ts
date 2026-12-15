import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required for BetterAuth");

const client = new MongoClient(uri);
const db = client.db(process.env.MONGODB_DATABASE_OVERRIDE || undefined);

type AuthStorageDocument = {
  _id: string;
  _kind: "better-auth-kv";
  email: string;
  recordType: "auth-kv";
  value?: string;
  counter?: number;
  expiresAt?: Date | null;
};

const authRecords = db.collection<AuthStorageDocument>("users");

async function getAuthRecords() {
  await client.connect();
  return authRecords;
}

const storageFilter = (key: string) => ({
  _id: "__ba_kv:" + key,
  _kind: "better-auth-kv" as const,
});

// BetterAuth auth records share the users collection. This avoids creating
// separate session, account or verification collections in MongoDB.
const secondaryStorage = {
  async get(key: string): Promise<string | null> {
    const collection = await getAuthRecords();
    const item = await collection.findOne(storageFilter(key));
    if (!item) return null;

    if (item.expiresAt && item.expiresAt <= new Date()) {
      await collection.deleteOne({ _id: item._id });
      return null;
    }

    return typeof item.value === "string" ? item.value : null;
  },

  async set(key: string, value: string, ttl?: number): Promise<void> {
    const collection = await getAuthRecords();
    await collection.updateOne(
      storageFilter(key),
      {
        $set: {
          email: "__better-auth-kv__:" + key,
          _kind: "better-auth-kv",
          recordType: "auth-kv",
          value,
          expiresAt: ttl ? new Date(Date.now() + ttl * 1000) : null,
        },
      },
      { upsert: true },
    );
  },

  async delete(key: string): Promise<void> {
    const collection = await getAuthRecords();
    await collection.deleteOne(storageFilter(key));
  },

  async getAndDelete(key: string): Promise<string | null> {
    const collection = await getAuthRecords();
    const item = await collection.findOneAndDelete(storageFilter(key));
    if (!item || (item.expiresAt && item.expiresAt <= new Date())) return null;
    return typeof item.value === "string" ? item.value : null;
  },

  async increment(key: string, ttl: number): Promise<number> {
    const collection = await getAuthRecords();
    await collection.updateOne(
      storageFilter(key),
      {
        $set: {
          email: "__better-auth-kv__:" + key,
          _kind: "better-auth-kv",
          recordType: "auth-kv",
          expiresAt: new Date(Date.now() + ttl * 1000),
        },
        $inc: { counter: 1 },
      },
      { upsert: true },
    );
    const item = await collection.findOne(storageFilter(key), { projection: { counter: 1 } });
    return item?.counter ?? 0;
  },
};

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3600",
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", required: true, defaultValue: "student", input: true },
      plan: { type: "string", required: false, defaultValue: "free", input: false },
      recordType: { type: "string", required: false, defaultValue: "user", input: false },
    },
  },
  account: {
    modelName: "users",
    fields: { accountId: "email" },
  },
  session: { modelName: "users", storeSessionInDatabase: false },
  verification: { modelName: "users", storeInDatabase: false },
  secondaryStorage,
  rateLimit: { storage: "secondary-storage" },
});
