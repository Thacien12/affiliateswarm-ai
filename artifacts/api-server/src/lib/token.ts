import crypto from "crypto";

const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET) throw new Error("SESSION_SECRET env var is required");

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function b64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromB64url(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(padded, "base64");
}

function sign(payload: string): string {
  return b64url(
    crypto.createHmac("sha256", SESSION_SECRET as string).update(payload).digest(),
  );
}

export function createToken(userId: number): string {
  const payload = b64url(JSON.stringify({ uid: userId, exp: Date.now() + TOKEN_TTL_MS }));
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string | undefined | null): number | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const sigBuf = fromB64url(sig);
  const expBuf = fromB64url(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const data = JSON.parse(fromB64url(payload).toString("utf8")) as { uid: number; exp: number };
    if (!data.exp || Date.now() > data.exp) return null;
    if (typeof data.uid !== "number") return null;
    return data.uid;
  } catch {
    return null;
  }
}

export function userIdFromRequest(req: {
  headers: Record<string, unknown>;
  session?: { userId?: number };
}): number | null {
  const auth = req.headers["authorization"];
  if (typeof auth === "string" && auth.startsWith("Bearer ")) {
    const fromToken = verifyToken(auth.slice(7).trim());
    if (fromToken) return fromToken;
  }
  return req.session?.userId ?? null;
}
