import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI!;
let client: MongoClient;
let clientPromise: Promise<MongoClient>;

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const options = {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 10000,
  connectTimeoutMS: 5000,
};

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export interface Subscriber {
  userId: string;
  username?: string;
  guilds: string[]; // guild IDs, or ["*"] for every server the bot is in
  owner?: boolean;
}

export async function getSubscribersCollection() {
  const client = await clientPromise;
  return client.db("discord_bot").collection<Subscriber>("subscribers");
}

export interface MonitorToken {
  label: string; // human name, e.g. "Client A — alt"
  tokenEnc: string; // AES-256-GCM ciphertext of the user token (never plaintext)
  notifyUserId: string; // Discord user ID the bot DMs when this token sees a join
  watchGuildIds: string[]; // guild IDs to watch; empty = all servers the account is in
  active: boolean;
  createdAt: Date;
}

export async function getTokensCollection() {
  const client = await clientPromise;
  return client.db("discord_bot").collection<MonitorToken>("tokens");
}

export async function getSettingsCollection() {
  const client = await clientPromise;
  return client.db("discord_bot").collection("settings");
}

// true  = manual subscribe mode (only subscribers get DMs)
// false = auto mode (DM each server's owner on every join)
// Defaults to true when unset.
export async function getSubscribeMode(): Promise<boolean> {
  const col = await getSettingsCollection();
  const doc = await col.findOne({ _id: "config" as unknown as never });
  return (doc as { subscribeMode?: boolean } | null)?.subscribeMode !== false;
}

export async function getBotStatus() {
  const client = await clientPromise;
  const doc = await client
    .db("discord_bot")
    .collection("bot_status")
    .findOne({ _id: "bot" as unknown as never });
  return doc as { status?: string; updatedAt?: Date } | null;
}

export default clientPromise;
