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

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId } = await params;
  const col = await getSubscribersCollection();
  const sub = await col.findOne({ userId });

  if (!sub) {
    return NextResponse.json({ error: "Subscriber not found." }, { status: 404 });
  }
  if (sub.owner === true) {
    return NextResponse.json({ error: "Cannot remove the owner." }, { status: 403 });
  }

  await col.deleteOne({ userId });
  return NextResponse.json({ success: true });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId } = await params;
  const { guilds } = await req.json();
  const parsed = parseGuilds(guilds);

  if (parsed.length === 0) {
    return NextResponse.json({ error: "At least one guild ID (or *) is required." }, { status: 400 });
  }

  const col = await getSubscribersCollection();
  const sub = await col.findOne({ userId });
  if (!sub) return NextResponse.json({ error: "Subscriber not found." }, { status: 404 });

  await col.updateOne({ userId }, { $set: { guilds: parsed } });
  return NextResponse.json({ success: true });
}
