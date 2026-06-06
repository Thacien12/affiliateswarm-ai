import { Request, Response, NextFunction } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { userIdFromRequest } from "../lib/token";

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const userId = userIdFromRequest(req);
  if (!userId) {
    res.status(401).json({ error: "Admin access required" });
    return;
  }
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    if (!user || !user.isAdmin || !user.adminApproved || !["admin", "super_admin"].includes(user.role)) {
      res.status(401).json({ error: "Admin access required" });
      return;
    }
    next();
  } catch (err) {
    req.log.error(err, "requireAdmin error");
    res.status(500).json({ error: "Internal server error" });
  }
}
