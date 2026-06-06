import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { createToken, userIdFromRequest } from "../lib/token";

const router = Router();

const signupSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  confirmPassword: z.string(),
  inviteCode: z.string().min(1),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords do not match" });

const signinSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/admin/signup", async (req, res): Promise<void> => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const INVITE_CODE = process.env.ADMIN_INVITE_CODE;
  if (!INVITE_CODE) { res.status(500).json({ error: "Admin signup is not configured" }); return; }
  if (parsed.data.inviteCode !== INVITE_CODE) { res.status(403).json({ error: "Invalid invite code" }); return; }

  const { fullName, email, password } = parsed.data;
  try {
    const existing = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length > 0) { res.status(409).json({ error: "An account with that email already exists" }); return; }
    const passwordHash = await bcrypt.hash(password, 12);
    const [user] = await db.insert(usersTable).values({
      fullName, email, passwordHash, role: "admin", isAdmin: true, adminApproved: true,
    }).returning({ id: usersTable.id, fullName: usersTable.fullName, email: usersTable.email, role: usersTable.role });
    req.session.userId = user.id;
    res.status(201).json({ user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }, token: createToken(user.id) });
  } catch (err) {
    req.log.error(err, "admin signup error");
    res.status(500).json({ error: "Signup failed" });
  }
});

router.post("/admin/signin", async (req, res): Promise<void> => {
  const parsed = signinSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid email or password" }); return; }
  const { email, password } = parsed.data;
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (!user || !user.isAdmin || !user.adminApproved) { res.status(401).json({ error: "Invalid email or password" }); return; }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) { res.status(401).json({ error: "Invalid email or password" }); return; }
    await db.update(usersTable).set({ lastLoginAt: new Date() }).where(eq(usersTable.id, user.id));
    req.session.userId = user.id;
    res.json({ user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role }, token: createToken(user.id) });
  } catch (err) {
    req.log.error(err, "admin signin error");
    res.status(500).json({ error: "Sign in failed" });
  }
});

router.post("/admin/logout", (req, res): void => {
  req.session.destroy(() => { res.clearCookie("sid"); res.json({ ok: true }); });
});

router.get("/me", async (req, res): Promise<void> => {
  const userId = userIdFromRequest(req);
  if (!userId) { res.status(401).json({ user: null }); return; }
  try {
    const [user] = await db.select({
      id: usersTable.id, fullName: usersTable.fullName, email: usersTable.email, role: usersTable.role,
    }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    if (!user) { res.status(401).json({ user: null }); return; }
    res.json({ user });
  } catch { res.status(500).json({ user: null }); }
});

export default router;
