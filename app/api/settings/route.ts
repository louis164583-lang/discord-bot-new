import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSettingsCollection, getSubscribeMode } from "@/lib/mongodb";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const subscribeMode = await getSubscribeMode();
  return NextResponse.json({ subscribeMode });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const subscribeMode = Boolean(body.subscribeMode);

  const col = await getSettingsCollection();
  await col.updateOne(
    { _id: "config" as unknown as never },
    { $set: { subscribeMode } },
    { upsert: true },
  );

  return NextResponse.json({ success: true, subscribeMode });
}
