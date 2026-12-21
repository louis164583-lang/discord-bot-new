import crypto from "crypto";

// Shared secret, base64-encoded 32 bytes. Generate once with:
//   openssl rand -base64 32
// The SAME value must be set as TOKEN_ENC_KEY for both this web app and the
// selfbot (selfbot-monitor/.env), so the selfbot can decrypt what we store.
function getKey(): Buffer {
  const raw = process.env.TOKEN_ENC_KEY;
  if (!raw) throw new Error("TOKEN_ENC_KEY is not set");
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) {
    throw new Error("TOKEN_ENC_KEY must decode to 32 bytes (use: openssl rand -base64 32)");
  }
  return key;
}

// Output format: "v1:<base64 iv>:<base64 ciphertext>:<base64 tag>"
// AES-256-GCM. Python side concatenates ciphertext+tag for AESGCM.decrypt().
export function encryptToken(plain: string): string {
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("base64")}:${ct.toString("base64")}:${tag.toString("base64")}`;
}

export function decryptToken(enc: string): string {
  const key = getKey();
  const [v, ivb, ctb, tagb] = enc.split(":");
  if (v !== "v1") throw new Error("unrecognized token ciphertext format");
  const iv = Buffer.from(ivb, "base64");
  const ct = Buffer.from(ctb, "base64");
  const tag = Buffer.from(tagb, "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]).toString("utf8");
}

// Show just enough to recognize a token without exposing it.
export function maskToken(plain: string): string {
  if (plain.length <= 8) return "••••";
  return `${plain.slice(0, 4)}••••${plain.slice(-4)}`;
}
