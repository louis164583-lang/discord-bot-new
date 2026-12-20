import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSubscribersCollection } from "@/lib/mongodb";

function parseGuilds(input: unknown): string[] {
  if (Array.isArray(input)) return input.map(String).map((s) => s.trim()).filter(Boolean);
  if (typeof input === "string") {
    return input.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

async function resolveUsername(userId: string): Promise<string> {
  const botToken = process.env.DISCORD_BOT_TOKEN;
  if (!botToken) return "Unknown";
  try {
    const res = await fetch(`https://discord.com/api/v10/users/${userId}`, {
      headers: { Authorization: `Bot ${botToken}` },
    });
    if (res.ok) {
      const user = await res.json();
      return user.username ?? "Unknown";
    }
  } catch {}
  return "Unknown";
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const col = await getSubscribersCollection();
  const subscribers = await col.find({}, { projection: { _id: 0 } }).toArray();
  return NextResponse.json(subscribers);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const userId = String(body.userId ?? "").trim();
  const guilds = parseGuilds(body.guilds);

  if (!userId) {
    return NextResponse.json({ error: "User ID is required." }, { status: 400 });
  }
  if (guilds.length === 0) {
    return NextResponse.json({ error: "At least one guild ID (or *) is required." }, { status: 400 });
  }

  const col = await getSubscribersCollection();
  const exists = await col.findOne({ userId });
  if (exists) {
    return NextResponse.json({ error: "This user is already a subscriber." }, { status: 409 });
  }

  const username = await resolveUsername(userId);

  await col.insertOne({ userId, username, guilds, owner: false });
  return NextResponse.json({ success: true }, { status: 201 });
}
