import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSubscribersCollection } from "@/lib/mongodb";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const botToken = process.env.DISCORD_BOT_TOKEN;
  if (!botToken) {
    return NextResponse.json({ error: "DISCORD_BOT_TOKEN not configured." }, { status: 500 });
  }

  const col = await getSubscribersCollection();
  const subs = await col
    .find({ $or: [{ username: { $exists: false } }, { username: "Unknown" }] })
    .toArray();

  let updated = 0;
  const results: unknown[] = [];
  for (const sub of subs) {
    try {
      const res = await fetch(`https://discord.com/api/v10/users/${sub.userId}`, {
        headers: { Authorization: `Bot ${botToken}` },
      });
      const body = await res.json();
      if (res.ok && body.username) {
        await col.updateOne({ userId: sub.userId }, { $set: { username: body.username } });
        updated++;
        results.push({ status: res.status, username: body.username });
      } else {
        results.push({ status: res.status, error: body });
      }
    } catch (e: unknown) {
      results.push({ error: String(e) });
    }
  }

  return NextResponse.json({ total: subs.length, updated, results });
}
