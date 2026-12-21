import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getTokensCollection } from "@/lib/mongodb";
import { encryptToken, decryptToken, maskToken } from "@/lib/crypto";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const col = await getTokensCollection();
  const docs = await col.find({}).sort({ createdAt: -1 }).toArray();

  // Never return the plaintext token — only a short mask for recognition.
  const tokens = docs.map((d) => {
    let tokenMask = "••••";
    try {
      tokenMask = maskToken(decryptToken(d.tokenEnc));
    } catch {
      /* bad key or legacy format — leave masked */
    }
    return {
      id: d._id.toString(),
      label: d.label,
      notifyUserId: d.notifyUserId,
      watchGuildIds: d.watchGuildIds ?? [],
      active: d.active,
      createdAt: d.createdAt,
      tokenMask,
    };
  });

  return NextResponse.json({ tokens });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const label = String(body.label ?? "").trim();
  const token = String(body.token ?? "").trim();
  const notifyUserId = String(body.notifyUserId ?? "").trim();

  // Accept watchGuildIds as an array or a comma-separated string; blank = all.
  const rawWatch = body.watchGuildIds;
  const watchGuildIds: string[] = Array.isArray(rawWatch)
    ? rawWatch.map((g: unknown) => String(g).trim()).filter(Boolean)
    : String(rawWatch ?? "")
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean);

  if (!label || !token || !notifyUserId) {
    return NextResponse.json(
      { error: "label, token and notifyUserId are all required" },
      { status: 400 },
    );
  }
  if (!/^\d{5,}$/.test(notifyUserId)) {
    return NextResponse.json(
      { error: "notifyUserId must be a numeric Discord user ID" },
      { status: 400 },
    );
  }

  let tokenEnc: string;
  try {
    tokenEnc = encryptToken(token);
  } catch (e) {
    return NextResponse.json(
      { error: `Encryption failed: ${(e as Error).message}` },
      { status: 500 },
    );
  }

  const col = await getTokensCollection();
  const result = await col.insertOne({
    label,
    tokenEnc,
    notifyUserId,
    watchGuildIds,
    active: true,
    createdAt: new Date(),
  });

  return NextResponse.json({ success: true, id: result.insertedId.toString() });
}
