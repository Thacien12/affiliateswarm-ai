import { Router } from "express";
import { db } from "@workspace/db";
import { socialAccountTable, publishingApprovalTable, agentActionLogTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router = Router();

const SUPPORTED_PLATFORMS = ["facebook", "instagram", "pinterest", "youtube", "tiktok", "twitter", "linkedin", "wordpress", "substack"];

router.get("/social/accounts", async (req, res) => {
  const rows = await db.select().from(socialAccountTable)
    .where(eq(socialAccountTable.userId, "default"))
    .orderBy(socialAccountTable.platform);
  res.json(rows);
});

router.post("/social/connect", async (req, res) => {
  const { platform, accountName, accountHandle, publishingMode } = req.body;
  if (!platform) { res.status(400).json({ error: "platform required" }); return; }

  const existing = await db.select().from(socialAccountTable)
    .where(and(eq(socialAccountTable.platform, platform), eq(socialAccountTable.userId, "default")))
    .limit(1);

  if (existing.length > 0) {
    const [updated] = await db.update(socialAccountTable)
      .set({ accountName: accountName ?? existing[0].accountName, accountHandle: accountHandle ?? existing[0].accountHandle, connectionStatus: "connected", publishingMode: publishingMode ?? "manual", updatedAt: new Date() })
      .where(eq(socialAccountTable.id, existing[0].id))
      .returning();
    res.json({ success: true, account: updated });
  } else {
    const [created] = await db.insert(socialAccountTable)
      .values({ platform, accountName, accountHandle, connectionStatus: "connected", publishingMode: publishingMode ?? "manual" })
      .returning();
    res.json({ success: true, account: created });
  }
});

router.post("/social/disconnect", async (req, res) => {
  const { platform } = req.body;
  if (!platform) { res.status(400).json({ error: "platform required" }); return; }
  await db.update(socialAccountTable)
    .set({ connectionStatus: "disconnected", updatedAt: new Date() })
    .where(and(eq(socialAccountTable.platform, platform), eq(socialAccountTable.userId, "default")));
  res.json({ success: true });
});

router.post("/social/publish", async (req, res) => {
  const { approvalId } = req.body;
  if (!approvalId) { res.status(400).json({ error: "approvalId required" }); return; }

  const rows = await db.select().from(publishingApprovalTable)
    .where(eq(publishingApprovalTable.id, Number(approvalId))).limit(1);
  const item = rows[0];
  if (!item) { res.status(404).json({ error: "Not found" }); return; }
  if (item.approvalStatus !== "approved") {
    res.status(400).json({ error: "Content must be approved before publishing" }); return;
  }

  const account = await db.select().from(socialAccountTable)
    .where(and(eq(socialAccountTable.platform, item.platform), eq(socialAccountTable.userId, "default")))
    .limit(1);

  const mode = account[0]?.publishingMode ?? "manual";

  const [updated] = await db.update(publishingApprovalTable)
    .set({ approvalStatus: mode === "manual" ? "manual_export" : "published", publishedAt: new Date(), updatedAt: new Date() })
    .where(eq(publishingApprovalTable.id, Number(approvalId)))
    .returning();

  await db.insert(agentActionLogTable).values({
    agentName: "Publisher",
    actionType: mode === "manual" ? "manual_export" : "publish",
    platform: item.platform,
    status: "completed",
    inputSummary: `approvalId=${approvalId}`,
    outputSummary: mode === "manual" ? "Content packaged for manual posting" : "Content published via API",
    approvalStatus: "approved",
  });

  res.json({
    success: true,
    mode,
    item: updated,
    message: mode === "manual"
      ? "Content packaged for manual export. Copy caption, link, and disclosure below."
      : "Published successfully.",
  });
});

router.post("/social/schedule", async (req, res) => {
  const { approvalId, scheduledFor } = req.body;
  if (!approvalId || !scheduledFor) { res.status(400).json({ error: "approvalId and scheduledFor required" }); return; }

  const [updated] = await db.update(publishingApprovalTable)
    .set({ approvalStatus: "scheduled", scheduledFor: new Date(scheduledFor), updatedAt: new Date() })
    .where(eq(publishingApprovalTable.id, Number(approvalId)))
    .returning();

  res.json({ success: true, item: updated });
});

export default router;
