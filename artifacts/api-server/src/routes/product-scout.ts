import { Router } from "express";
import { db } from "@workspace/db";
import { productScoutResultTable, agentActionLogTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.post("/agents/product-scout/run", async (req, res) => {
  const { searchType, query, category, minPrice, maxPrice, audience, platform, campaignId, customId } = req.body;
  if (!query && !category) {
    res.status(400).json({ error: "query or category required" });
    return;
  }

  const inputSummary = `searchType=${searchType}, query="${query || category}", audience="${audience || ""}", platform="${platform || ""}"`;

  try {
    const systemPrompt = `You are Product Scout Agent for AffiliateSwarm AI. Your job is to discover profitable affiliate products for promotion on social media. You use only user-approved affiliate data. You must never invent credentials, fake commissions, or false reviews. Return results as a JSON array of product objects.`;

    const userPrompt = `Search for affiliate-ready products matching this criteria:
- Search type: ${searchType || "keyword"}
- Query/Category: ${query || category}
- Min price: ${minPrice || "any"}
- Max price: ${maxPrice || "any"}
- Target audience: ${audience || "general"}
- Trending platform: ${platform || "any"}
- eBay Campaign ID: ${campaignId || "MISSING"}
- eBay Custom ID: ${customId || "MISSING"}

Return a JSON array of 5-8 products. Each product must have:
{
  "productTitle": "string",
  "productUrl": "string (eBay search or product URL)",
  "productCategory": "string",
  "price": "string (e.g. $12-$45)",
  "estimatedCommission": "string (e.g. 2-4%)",
  "trendScore": number 1-100,
  "competitionScore": number 1-100 (lower = less competition),
  "audienceFitScore": number 1-100,
  "reasonForSelection": "2-3 sentence explanation of why this product is profitable"
}

Generate realistic eBay affiliate URLs if campaignId is provided using format:
https://www.ebay.com/sch/i.html?_nkw=KEYWORD&campid=CAMPAIGN_ID&customid=CUSTOM_ID

Return ONLY valid JSON array, no markdown.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 2048,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "[]";
    let products: any[] = [];
    try {
      const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      products = JSON.parse(cleaned);
    } catch {
      products = [];
    }

    const saved = [];
    for (const p of products) {
      const [row] = await db.insert(productScoutResultTable).values({
        sourcePlatform: "ebay",
        productTitle: p.productTitle ?? "Unknown Product",
        productUrl: p.productUrl ?? null,
        affiliateUrl: p.affiliateUrl ?? p.productUrl ?? null,
        productCategory: p.productCategory ?? category ?? null,
        price: p.price ?? null,
        estimatedCommission: p.estimatedCommission ?? null,
        trendScore: typeof p.trendScore === "number" ? p.trendScore : null,
        competitionScore: typeof p.competitionScore === "number" ? p.competitionScore : null,
        audienceFitScore: typeof p.audienceFitScore === "number" ? p.audienceFitScore : null,
        reasonForSelection: p.reasonForSelection ?? null,
        searchQuery: query || category || null,
        status: "pending",
      }).returning();
      saved.push(row);
    }

    await db.insert(agentActionLogTable).values({
      agentName: "Product Scout",
      actionType: "product_search",
      platform: platform ?? "ebay",
      status: "completed",
      inputSummary,
      outputSummary: `Found ${saved.length} products`,
      approvalStatus: "pending",
    });

    res.json({ success: true, count: saved.length, products: saved });
  } catch (err: any) {
    req.log.error({ err }, "product-scout run failed");
    await db.insert(agentActionLogTable).values({
      agentName: "Product Scout",
      actionType: "product_search",
      status: "error",
      inputSummary,
      errorMessage: String(err?.message ?? err),
      approvalStatus: "pending",
    });
    res.status(500).json({ error: "Agent run failed", detail: String(err?.message ?? err) });
  }
});

router.post("/agents/product-scout/create-affiliate-link", async (req, res) => {
  const { productUrl, productTitle, campaignId, customId } = req.body;
  if (!productUrl && !productTitle) {
    res.status(400).json({ error: "productUrl or productTitle required" });
    return;
  }
  if (!campaignId) {
    res.status(400).json({ error: "campaignId required" });
    return;
  }

  let affiliateUrl: string;
  if (productUrl && productUrl.includes("ebay.com")) {
    const sep = productUrl.includes("?") ? "&" : "?";
    affiliateUrl = `${productUrl}${sep}campid=${campaignId}&customid=${customId || "affiliateswarm"}`;
  } else if (productTitle) {
    const kw = encodeURIComponent(productTitle.replace(/\s+/g, "+"));
    affiliateUrl = `https://www.ebay.com/sch/i.html?_nkw=${kw}&campid=${campaignId}&customid=${customId || "affiliateswarm"}`;
  } else {
    const sep = productUrl.includes("?") ? "&" : "?";
    affiliateUrl = `${productUrl}${sep}campid=${campaignId}&customid=${customId || "affiliateswarm"}`;
  }

  await db.insert(agentActionLogTable).values({
    agentName: "Product Scout",
    actionType: "create_affiliate_link",
    platform: "ebay",
    status: "completed",
    inputSummary: `productTitle="${productTitle || productUrl}"`,
    outputSummary: `Generated: ${affiliateUrl}`,
    approvalStatus: "approved",
  });

  res.json({ success: true, affiliateUrl });
});

router.post("/agents/product-scout/approve-product", async (req, res) => {
  const { id, status } = req.body;
  if (!id) { res.status(400).json({ error: "id required" }); return; }

  const [updated] = await db.update(productScoutResultTable)
    .set({ status: status ?? "approved", updatedAt: new Date() })
    .where(eq(productScoutResultTable.id, Number(id)))
    .returning();

  await db.insert(agentActionLogTable).values({
    agentName: "Product Scout",
    actionType: status === "rejected" ? "reject_product" : "approve_product",
    status: "completed",
    inputSummary: `productId=${id}`,
    outputSummary: `Product marked as ${status ?? "approved"}`,
    approvalStatus: status ?? "approved",
  });

  res.json({ success: true, product: updated });
});

router.get("/agents/product-scout/results", async (req, res) => {
  const results = await db.select().from(productScoutResultTable)
    .orderBy(desc(productScoutResultTable.createdAt))
    .limit(100);
  res.json(results);
});

export default router;
