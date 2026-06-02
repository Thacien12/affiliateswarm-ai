import { Router } from "express";
import { db } from "@workspace/db";
import { agentTrainingProfileTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.post("/agent-training/save", async (req, res) => {
  const { agentName, roleDescription, allowedActions, blockedActions, tone, targetAudience, productCategories, approvalRequired, automationLevel, extraSettings } = req.body;
  if (!agentName) { res.status(400).json({ error: "agentName required" }); return; }

  const existing = await db.select().from(agentTrainingProfileTable)
    .where(and(eq(agentTrainingProfileTable.agentName, agentName), eq(agentTrainingProfileTable.userId, "default")))
    .limit(1);

  if (existing.length > 0) {
    const [updated] = await db.update(agentTrainingProfileTable)
      .set({ roleDescription, allowedActions, blockedActions, tone, targetAudience, productCategories, approvalRequired: approvalRequired ?? true, automationLevel: automationLevel ?? "semi-autopilot", extraSettings, updatedAt: new Date() })
      .where(eq(agentTrainingProfileTable.id, existing[0].id))
      .returning();
    res.json({ success: true, profile: updated });
  } else {
    const [created] = await db.insert(agentTrainingProfileTable)
      .values({ agentName, roleDescription, allowedActions, blockedActions, tone, targetAudience, productCategories, approvalRequired: approvalRequired ?? true, automationLevel: automationLevel ?? "semi-autopilot", extraSettings })
      .returning();
    res.json({ success: true, profile: created });
  }
});

router.get("/agent-training/:agentName", async (req, res) => {
  const rows = await db.select().from(agentTrainingProfileTable)
    .where(and(eq(agentTrainingProfileTable.agentName, req.params.agentName), eq(agentTrainingProfileTable.userId, "default")))
    .limit(1);
  res.json(rows[0] ?? null);
});

router.get("/agent-training", async (req, res) => {
  const rows = await db.select().from(agentTrainingProfileTable)
    .where(eq(agentTrainingProfileTable.userId, "default"));
  res.json(rows);
});

export default router;
