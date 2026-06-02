import { Router } from "express";
import { db } from "@workspace/db";
import { publishingApprovalTable, productScoutResultTable, agentActionLogTable } from "@workspace/db";
import { eq, desc, inArray } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.get("/approvals/pending", async (req, res) => {
  const posts = await db.select().from(publishingApprovalTable)
    .where(inArray(publishingApprovalTable.approvalStatus, ["draft", "needs_review", "approved", "scheduled", "failed"]))
    .orderBy(desc(publishingApprovalTable.createdAt))
    .limit(100);

  const products = await db.select().from(productScoutResultTable)
    .where(inArray(productScoutResultTable.status, ["pending"]))
    .orderBy(desc(productScoutResultTable.createdAt))
    .limit(50);

  res.json({ posts, products });
});

router.post("/approvals/approve", async (req, res) => {
  const { type, id } = req.body;
  if (!type || !id) { res.status(400).json({ error: "type and id required" }); return; }

  if (type === "post") {
    const rows = await db.select().from(publishingApprovalTable)
      .where(eq(publishingApprovalTable.id, Number(id))).limit(1);
    const item = rows[0];
    if (!item) { res.status(404).json({ error: "Not found" }); return; }

    if (!item.disclosure || item.disclosure.trim() === "") {
      res.status(400).json({ error: "Content is missing affiliate disclosure. Cannot approve." });
      return;
    }
    if (!item.affiliateUrl || item.affiliateUrl.trim() === "") {
      res.status(400).json({ error: "Content is missing affiliate URL. Cannot approve." });
      return;
    }

    const [updated] = await db.update(publishingApprovalTable)
      .set({ approvalStatus: "approved", approvedAt: new Date(), updatedAt: new Date() })
      .where(eq(publishingApprovalTable.id, Number(id)))
      .returning();

    await db.insert(agentActionLogTable).values({
      agentName: "Publisher",
      actionType: "approve_post",
      platform: item.platform,
      status: "completed",
      inputSummary: `postId=${id}`,
      outputSummary: "Post approved for publishing",
      approvalStatus: "approved",
    });

    res.json({ success: true, item: updated });

  } else if (type === "product") {
    const [updated] = await db.update(productScoutResultTable)
      .set({ status: "approved", updatedAt: new Date() })
      .where(eq(productScoutResultTable.id, Number(id)))
      .returning();
    res.json({ success: true, product: updated });
  } else {
    res.status(400).json({ error: "type must be 'post' or 'product'" });
  }
});

router.post("/approvals/reject", async (req, res) => {
  const { type, id, reason } = req.body;
  if (!type || !id) { res.status(400).json({ error: "type and id required" }); return; }

  if (type === "post") {
    const [updated] = await db.update(publishingApprovalTable)
      .set({ approvalStatus: "rejected", errorMessage: reason ?? null, updatedAt: new Date() })
      .where(eq(publishingApprovalTable.id, Number(id)))
      .returning();
    res.json({ success: true, item: updated });
  } else if (type === "product") {
    const [updated] = await db.update(productScoutResultTable)
      .set({ status: "rejected", updatedAt: new Date() })
      .where(eq(productScoutResultTable.id, Number(id)))
      .returning();
    res.json({ success: true, product: updated });
  } else {
    res.status(400).json({ error: "type must be 'post' or 'product'" });
  }
});

router.post("/approvals/create-post", async (req, res) => {
  const { platform, caption, affiliateUrl, disclosure, hashtags, contentId, scheduledFor } = req.body;
  if (!platform || !caption) { res.status(400).json({ error: "platform and caption required" }); return; }

  const [created] = await db.insert(publishingApprovalTable).values({
    platform,
    caption,
    affiliateUrl: affiliateUrl ?? null,
    disclosure: disclosure ?? null,
    hashtags: hashtags ?? null,
    contentId: contentId ?? null,
    approvalStatus: "draft",
    scheduledFor: scheduledFor ? new Date(scheduledFor) : null,
  }).returning();

  res.json({ success: true, item: created });
});

router.post("/approvals/generate-content", async (req, res) => {
  const { productTitle, productUrl, affiliateUrl, platform, audience, tone, disclosure } = req.body;
  if (!productTitle || !platform) { res.status(400).json({ error: "productTitle and platform required" }); return; }

  try {
    const prompt = `You are Publisher Agent for AffiliateSwarm AI. Generate a ${platform} post for this product.

Product: ${productTitle}
Product URL: ${productUrl || "N/A"}
Affiliate URL: ${affiliateUrl || productUrl || "N/A"}
Target audience: ${audience || "general"}
Tone: ${tone || "Friendly, honest, practical"}
Disclosure: ${disclosure || "As an affiliate, I may earn from qualifying purchases."}

Return ONLY valid JSON with:
{
  "caption": "the full post caption",
  "hashtags": "space-separated hashtags",
  "disclosure": "the disclosure sentence"
}
Do not include markdown. Return raw JSON only.`;

    const resp = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 800,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = resp.choices[0]?.message?.content ?? "{}";
    let result: any = {};
    try {
      result = JSON.parse(raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim());
    } catch { result = { caption: raw, hashtags: "", disclosure: disclosure ?? "" }; }

    const [created] = await db.insert(publishingApprovalTable).values({
      platform,
      caption: result.caption ?? "",
      affiliateUrl: affiliateUrl ?? null,
      disclosure: result.disclosure ?? disclosure ?? null,
      hashtags: result.hashtags ?? null,
      approvalStatus: "needs_review",
    }).returning();

    res.json({ success: true, item: created });
  } catch (err: any) {
    req.log.error({ err }, "generate content failed");
    res.status(500).json({ error: "Content generation failed", detail: String(err?.message ?? err) });
  }
});

router.get("/approvals/logs", async (req, res) => {
  const logs = await db.select().from(agentActionLogTable)
    .orderBy(desc(agentActionLogTable.createdAt))
    .limit(100);
  res.json(logs);
});

export default router;
