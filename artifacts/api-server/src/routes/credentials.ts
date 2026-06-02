import { Router } from "express";
import { db } from "@workspace/db";
import { credentialVaultTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

const ENCRYPTION_KEY = process.env.SESSION_SECRET
  ? crypto.createHash("sha256").update(process.env.SESSION_SECRET).digest()
  : crypto.randomBytes(32);

function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
}

function decrypt(data: string): string {
  try {
    const [ivHex, encHex] = data.split(":");
    const iv = Buffer.from(ivHex, "hex");
    const encrypted = Buffer.from(encHex, "hex");
    const decipher = crypto.createDecipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
  } catch {
    return "[encrypted]";
  }
}

router.post("/credentials/save", async (req, res) => {
  const { platform, credentialType, credential, accessToken, refreshToken, expiresAt, scopes } = req.body;
  if (!platform || !credentialType) {
    res.status(400).json({ error: "platform and credentialType required" });
    return;
  }

  const encryptedCredential = credential ? encrypt(credential) : null;

  await db.delete(credentialVaultTable).where(
    and(
      eq(credentialVaultTable.platform, platform),
      eq(credentialVaultTable.credentialType, credentialType),
      eq(credentialVaultTable.userId, "default")
    )
  );

  const [saved] = await db.insert(credentialVaultTable).values({
    platform,
    credentialType,
    encryptedCredential,
    accessToken: accessToken ? encrypt(accessToken) : null,
    refreshToken: refreshToken ? encrypt(refreshToken) : null,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    scopes: scopes ?? null,
    status: "active",
  }).returning();

  res.json({
    success: true,
    id: saved.id,
    platform: saved.platform,
    credentialType: saved.credentialType,
    status: saved.status,
    createdAt: saved.createdAt,
  });
});

router.get("/credentials/status", async (req, res) => {
  const rows = await db.select({
    id: credentialVaultTable.id,
    platform: credentialVaultTable.platform,
    credentialType: credentialVaultTable.credentialType,
    status: credentialVaultTable.status,
    scopes: credentialVaultTable.scopes,
    lastUsedAt: credentialVaultTable.lastUsedAt,
    createdAt: credentialVaultTable.createdAt,
  }).from(credentialVaultTable);
  res.json(rows);
});

router.delete("/credentials/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(credentialVaultTable).where(eq(credentialVaultTable.id, id));
  res.json({ success: true });
});

export { decrypt, encrypt };
export default router;
