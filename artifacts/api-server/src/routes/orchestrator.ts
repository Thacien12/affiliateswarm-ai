import { Router } from "express";
import { db } from "@workspace/db";
import {
  nicheTable,
  publicProductTable,
  blogPostTable,
  productScoutResultTable,
  publishingApprovalTable,
  socialAccountTable,
  agentActionLogTable,
  automationScheduleTable,
} from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

type PromotedProduct = { id: number; title: string; price: string; commission: string; affiliateUrl: string };

const DEFAULT_CAMPID = "5338940345";
const DEFAULT_CUSTOMID = "affiliateswarm";

const DEFAULT_NICHES = [
  { name: "Pets", slug: "pets", description: "Everything your furry, feathered, and four-legged friends need.", icon: "🐾" },
  { name: "Nostalgic Products", slug: "nostalgic-products", description: "Rediscover the toys, gadgets, and collectibles that defined a generation.", icon: "🕹️" },
  { name: "Home & Kitchen", slug: "home-kitchen", description: "Smart, stylish products for every room in your home.", icon: "🏠" },
];

const IMAGE_POOLS: Record<string, string[]> = {
  pets: [
    "photo-1587300003388-59208cc962cb",
    "photo-1548199973-03cce0bbc87b",
    "photo-1601758228041-f3b2795255f1",
    "photo-1574158622682-e40e69881006",
    "photo-1553284965-83fd3e82fa5a",
  ],
  "nostalgic-products": [
    "photo-1531525645387-7f14be1bdbbd",
    "photo-1558618666-fcd25c85cd64",
    "photo-1556909114-f6e7ad7d3136",
    "photo-1606144042614-b2417e99c4e3",
  ],
  "home-kitchen": [
    "photo-1556909114-f6e7ad7d3136",
    "photo-1556911220-bff31c812dba",
    "photo-1584990347449-a2d4c2c9c5a2",
    "photo-1565183997392-2f6f122e5912",
  ],
};
const GENERIC_IMAGES = [
  "photo-1607082348824-0a96f2a4b9da",
  "photo-1556742049-0cfed4f6a45d",
  "photo-1542291026-7eec264c27ff",
  "photo-1523275335684-37898b6baf30",
];

function pickImage(nicheSlug: string, index: number, w: number, h: number): string {
  const pool = IMAGE_POOLS[nicheSlug] ?? GENERIC_IMAGES;
  const id = pool[index % pool.length];
  return `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop`;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function uniqueSlug(title: string): string {
  return `${slugify(title) || "item"}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4).toString(36)}`;
}

function buildAffiliateUrl(title: string): string {
  const kw = encodeURIComponent(title.replace(/\s+/g, "+"));
  return `https://www.ebay.com/sch/i.html?_nkw=${kw}&campid=${DEFAULT_CAMPID}&customid=${DEFAULT_CUSTOMID}`;
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

interface ScoutedProduct {
  productTitle: string;
  description: string;
  price: string;
  estimatedCommission: string;
  trendScore: number;
  competitionScore: number;
  audienceFitScore: number;
  reasonForSelection: string;
}

async function scoutNiche(nicheName: string, count: number): Promise<ScoutedProduct[]> {
  const systemPrompt = `You are Product Scout Agent for AffiliateSwarm AI. You discover profitable, real, affiliate-ready product types for promotion. Never invent credentials, fake commissions, or false reviews. Return ONLY a valid JSON array, no markdown.`;
  const userPrompt = `Discover ${count} profitable affiliate product types in the "${nicheName}" niche that perform well on eBay.
Return a JSON array. Each item:
{
  "productTitle": "string (a specific product type, e.g. 'No-Pull Dog Harness')",
  "description": "2-3 sentence honest product description",
  "price": "string price range e.g. $19-$45",
  "estimatedCommission": "string e.g. $2.50",
  "trendScore": number 1-100,
  "competitionScore": number 1-100 (lower = less competition),
  "audienceFitScore": number 1-100,
  "reasonForSelection": "1-2 sentence reason this is profitable"
}
Return ONLY the JSON array.`;

  const resp = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 2048,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });
  const raw = resp.choices[0]?.message?.content ?? "[]";
  const arr = parseJson<ScoutedProduct[]>(raw, []);
  return Array.isArray(arr) ? arr.slice(0, count) : [];
}

interface BlogResult {
  title: string;
  metaDescription: string;
  excerpt: string;
  content: string;
}

async function writeBlog(nicheName: string, products: { title: string; price: string; commission: string }[]): Promise<BlogResult> {
  const list = products.map((p) => `- ${p.title} (${p.price}, est. commission ${p.commission})`).join("\n");
  const prompt = `You are Blog Writer Agent for AffiliateSwarm AI. Write an SEO-friendly affiliate buying guide for the "${nicheName}" niche featuring these products:
${list}

Return ONLY valid JSON:
{
  "title": "compelling blog post title",
  "metaDescription": "150-char SEO meta description",
  "excerpt": "1-2 sentence summary",
  "content": "full article in Markdown with ## headings, a short intro, one section per product with honest pros/cons and price, a buying-guide section, and end with an Affiliate Disclosure section noting this contains affiliate links as an eBay Partner"
}
Return ONLY the JSON object, no markdown fences.`;

  const resp = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 6000,
    response_format: { type: "json_object" },
    messages: [{ role: "user", content: prompt }],
  });
  const raw = resp.choices[0]?.message?.content ?? "";
  const finish = resp.choices[0]?.finish_reason;
  const r = parseJson<Partial<BlogResult>>(raw, {});
  if (!r.title || !r.content) {
    throw new Error(`empty/invalid blog JSON (finish_reason=${finish}, len=${raw.length})`);
  }
  return {
    title: r.title,
    metaDescription: r.metaDescription ?? "",
    excerpt: r.excerpt ?? "",
    content: r.content,
  };
}

interface SocialResult {
  caption: string;
  hashtags: string;
  disclosure: string;
}

async function writeSocialPost(platform: string, product: { title: string; affiliateUrl: string }): Promise<SocialResult | null> {
  const prompt = `You are Publisher Agent for AffiliateSwarm AI. Generate a ${platform} post promoting this affiliate product.
Product: ${product.title}
Affiliate URL: ${product.affiliateUrl}
Tone: friendly, honest, practical.
Return ONLY valid JSON:
{
  "caption": "the full post caption (include the affiliate URL naturally)",
  "hashtags": "space-separated relevant hashtags",
  "disclosure": "an affiliate disclosure sentence"
}
No markdown fences.`;

  const resp = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 2500,
    response_format: { type: "json_object" },
    messages: [{ role: "user", content: prompt }],
  });
  const raw = resp.choices[0]?.message?.content ?? "";
  const finish = resp.choices[0]?.finish_reason;
  const r = parseJson<Partial<SocialResult>>(raw, {});
  if (!r.caption) {
    throw new Error(`empty/invalid social JSON (finish_reason=${finish}, len=${raw.length})`);
  }
  return {
    caption: r.caption,
    hashtags: r.hashtags ?? "",
    disclosure: r.disclosure || "As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.",
  };
}

async function logAction(values: {
  agentName: string;
  actionType: string;
  platform?: string | null;
  status: string;
  inputSummary?: string;
  outputSummary?: string;
  approvalStatus?: string;
  errorMessage?: string;
}) {
  await db.insert(agentActionLogTable).values({
    agentName: values.agentName,
    actionType: values.actionType,
    platform: values.platform ?? null,
    status: values.status,
    inputSummary: values.inputSummary,
    outputSummary: values.outputSummary,
    approvalStatus: values.approvalStatus ?? "completed",
    errorMessage: values.errorMessage,
  });
}

export interface PipelineSummary {
  niches: string[];
  productsDiscovered: number;
  productsPublished: number;
  blogPostsPublished: number;
  socialPostsPublished: number;
  socialPostsExported: number;
  errors: string[];
}

let pipelineRunning = false;

export function isPipelineRunning(): boolean {
  return pipelineRunning;
}

export async function runPipeline(opts: {
  productsPerNiche?: number;
  blogTarget?: number;
  trigger?: string;
}): Promise<PipelineSummary> {
  if (pipelineRunning) {
    throw new Error("A pipeline run is already in progress");
  }
  pipelineRunning = true;

  const productsPerNiche = Math.min(Math.max(Number(opts.productsPerNiche) || 4, 1), 6);
  const blogTarget = Math.min(Math.max(Number(opts.blogTarget) || 3, 1), 12);

  const summary: PipelineSummary = {
    niches: [],
    productsDiscovered: 0,
    productsPublished: 0,
    blogPostsPublished: 0,
    socialPostsPublished: 0,
    socialPostsExported: 0,
    errors: [],
  };

  try {
    // Phase 1: ensure niches exist
    let niches = await db.select().from(nicheTable).where(eq(nicheTable.status, "active"));
    if (niches.length === 0) {
      for (const n of DEFAULT_NICHES) {
        await db.insert(nicheTable).values(n).onConflictDoNothing();
      }
      niches = await db.select().from(nicheTable).where(eq(nicheTable.status, "active"));
    }
    niches = niches.slice(0, 4);
    summary.niches = niches.map((n) => n.name);

    // Phase 2: Product Scout per niche (parallel), promote to public products
    const promotedByNiche = await Promise.all(
      niches.map(async (niche) => {
        try {
          const scouted = await scoutNiche(niche.name, productsPerNiche);
          summary.productsDiscovered += scouted.length;

          const promoted: PromotedProduct[] = [];
          for (let i = 0; i < scouted.length; i++) {
            const p = scouted[i];
            const title = p.productTitle ?? "Untitled Product";
            const affiliateUrl = buildAffiliateUrl(title);

            await db.insert(productScoutResultTable).values({
              sourcePlatform: "ebay",
              productTitle: title,
              affiliateUrl,
              productCategory: niche.name,
              price: p.price ?? null,
              estimatedCommission: p.estimatedCommission ?? null,
              trendScore: typeof p.trendScore === "number" ? p.trendScore : null,
              competitionScore: typeof p.competitionScore === "number" ? p.competitionScore : null,
              audienceFitScore: typeof p.audienceFitScore === "number" ? p.audienceFitScore : null,
              reasonForSelection: p.reasonForSelection ?? null,
              searchQuery: niche.name,
              status: "approved",
            });

            const [pub] = await db
              .insert(publicProductTable)
              .values({
                nicheId: niche.id,
                title,
                slug: uniqueSlug(title),
                description: p.description ?? p.reasonForSelection ?? null,
                price: p.price ?? null,
                imageUrl: pickImage(niche.slug, i, 400, 300),
                affiliateUrl,
                estimatedCommission: p.estimatedCommission ?? null,
                trendScore: typeof p.trendScore === "number" ? p.trendScore : null,
                status: "published",
              })
              .returning();
            summary.productsPublished += 1;
            promoted.push({
              id: pub.id,
              title,
              price: p.price ?? "",
              commission: p.estimatedCommission ?? "",
              affiliateUrl,
            });
          }

          await logAction({
            agentName: "Product Scout",
            actionType: "product_search",
            platform: "ebay",
            status: "completed",
            inputSummary: `niche="${niche.name}"`,
            outputSummary: `Discovered ${scouted.length}, published ${promoted.length} to home page`,
            approvalStatus: "approved",
          });

          return { niche, promoted };
        } catch (err: any) {
          const msg = `Product Scout (${niche.name}): ${String(err?.message ?? err)}`;
          summary.errors.push(msg);
          await logAction({
            agentName: "Product Scout",
            actionType: "product_search",
            status: "error",
            inputSummary: `niche="${niche.name}"`,
            errorMessage: String(err?.message ?? err),
          });
          return { niche, promoted: [] as PromotedProduct[] };
        }
      })
    );

    // Phase 3: Blog Writer — publish exactly blogTarget posts to the home page blog
    const nichesWithProducts = promotedByNiche.filter((n) => n.promoted.length > 0);
    const blogJobs: { niche: (typeof nichesWithProducts)[number]["niche"]; promoted: PromotedProduct[]; offset: number }[] = [];
    for (let i = 0; i < blogTarget && nichesWithProducts.length > 0; i++) {
      const nb = nichesWithProducts[i % nichesWithProducts.length];
      blogJobs.push({ niche: nb.niche, promoted: nb.promoted, offset: Math.floor(i / nichesWithProducts.length) });
    }

    await Promise.all(
      blogJobs.map(async ({ niche, promoted, offset }) => {
        try {
          const shift = promoted.length > 0 ? offset % promoted.length : 0;
          const rotated = shift > 0 ? [...promoted.slice(shift), ...promoted.slice(0, shift)] : promoted;
          const blog = await writeBlog(
            niche.name,
            rotated.slice(0, 4).map((p) => ({ title: p.title, price: p.price, commission: p.commission }))
          );
          const featured = rotated[0] ?? promoted[0];
          await db.insert(blogPostTable).values({
            productId: featured.id,
            nicheId: niche.id,
            title: blog.title,
            slug: uniqueSlug(blog.title),
            metaDescription: blog.metaDescription,
            excerpt: blog.excerpt,
            featuredImage: pickImage(niche.slug, offset, 800, 450),
            content: blog.content,
            affiliateDisclosure:
              "This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.",
            status: "published",
            publishedAt: new Date(),
          });
          summary.blogPostsPublished += 1;
          await logAction({
            agentName: "Blog Writer",
            actionType: "publish_blog",
            status: "completed",
            inputSummary: `niche="${niche.name}"`,
            outputSummary: `Published blog post: ${blog.title}`,
            approvalStatus: "published",
          });
        } catch (err: any) {
          summary.errors.push(`Blog Writer (${niche.name}): ${String(err?.message ?? err)}`);
          await logAction({
            agentName: "Blog Writer",
            actionType: "publish_blog",
            status: "error",
            inputSummary: `niche="${niche.name}"`,
            errorMessage: String(err?.message ?? err),
          });
        }
      })
    );

    // Phase 4: Publisher/Social per connected account (parallel)
    const allPromoted = promotedByNiche.flatMap((n) => n.promoted);
    const accounts = await db
      .select()
      .from(socialAccountTable)
      .where(eq(socialAccountTable.connectionStatus, "connected"));

    if (allPromoted.length > 0 && accounts.length > 0) {
      await Promise.all(
        accounts.map(async (account, idx) => {
          const product = allPromoted[idx % allPromoted.length];
          try {
            const post = await writeSocialPost(account.platform, {
              title: product.title,
              affiliateUrl: product.affiliateUrl,
            });
            if (!post) return;
            const mode = account.publishingMode ?? "manual";
            const finalStatus = mode === "manual" ? "manual_export" : "published";
            await db.insert(publishingApprovalTable).values({
              platform: account.platform,
              caption: post.caption,
              affiliateUrl: product.affiliateUrl,
              disclosure: post.disclosure,
              hashtags: post.hashtags,
              approvalStatus: finalStatus,
              approvedAt: new Date(),
              publishedAt: new Date(),
            });
            if (finalStatus === "published") summary.socialPostsPublished += 1;
            else summary.socialPostsExported += 1;

            await logAction({
              agentName: "Publisher",
              actionType: mode === "manual" ? "manual_export" : "publish",
              platform: account.platform,
              status: "completed",
              inputSummary: `product="${product.title}"`,
              outputSummary: mode === "manual" ? "Packaged for manual export" : "Published via API",
              approvalStatus: "approved",
            });
          } catch (err: any) {
            summary.errors.push(`Publisher (${account.platform}): ${String(err?.message ?? err)}`);
            await logAction({
              agentName: "Publisher",
              actionType: "publish",
              platform: account.platform,
              status: "error",
              inputSummary: `product="${product.title}"`,
              errorMessage: String(err?.message ?? err),
            });
          }
        })
      );
    }

    return summary;
  } catch (err: any) {
    logger.error({ err }, "run-all orchestrator failed");
    summary.errors.push(`Pipeline: ${String(err?.message ?? err)}`);
    return summary;
  } finally {
    pipelineRunning = false;
  }
}

async function getOrCreateSchedule() {
  await db
    .insert(automationScheduleTable)
    .values({ userId: "default" })
    .onConflictDoNothing({ target: automationScheduleTable.userId });
  const rows = await db
    .select()
    .from(automationScheduleTable)
    .where(eq(automationScheduleTable.userId, "default"))
    .orderBy(automationScheduleTable.id)
    .limit(1);
  return rows[0];
}

/**
 * Called by the background scheduler. Runs the full pipeline once per day,
 * when enabled and the configured run hour (UTC) has passed and it has not
 * already run today. Returns true if a run was started.
 */
export async function runDueSchedule(): Promise<boolean> {
  const s = await getOrCreateSchedule();
  if (!s.enabled || pipelineRunning) return false;

  const now = new Date();
  if (s.lastRunAt) {
    const last = new Date(s.lastRunAt);
    const sameUtcDay =
      last.getUTCFullYear() === now.getUTCFullYear() &&
      last.getUTCMonth() === now.getUTCMonth() &&
      last.getUTCDate() === now.getUTCDate();
    if (sameUtcDay) return false;
  }
  if (now.getUTCHours() < s.runHourUtc) return false;

  logger.info(
    { blogsPerDay: s.blogsPerDay, productsPerNiche: s.productsPerNiche },
    "Running scheduled agent pipeline",
  );
  const summary = await runPipeline({
    productsPerNiche: s.productsPerNiche,
    blogTarget: s.blogsPerDay,
    trigger: "schedule",
  });
  await db
    .update(automationScheduleTable)
    .set({ lastRunAt: new Date(), lastRunSummary: JSON.stringify(summary), updatedAt: new Date() })
    .where(eq(automationScheduleTable.id, s.id));
  return true;
}

router.post("/agents/run-all", async (req, res) => {
  if (isPipelineRunning()) {
    res.status(409).json({ error: "A pipeline run is already in progress" });
    return;
  }
  try {
    const summary = await runPipeline({
      productsPerNiche: Number(req.body?.productsPerNiche) || 4,
      blogTarget: Number(req.body?.blogTarget) || 3,
      trigger: "manual",
    });
    res.json({ success: summary.errors.length === 0, summary });
  } catch (err: any) {
    req.log.error({ err }, "run-all failed");
    res.status(500).json({ error: "Orchestrator failed", detail: String(err?.message ?? err) });
  }
});

router.get("/agents/schedule", async (_req, res) => {
  const s = await getOrCreateSchedule();
  res.json({ ...s, running: isPipelineRunning() });
});

router.post("/agents/schedule", async (req, res) => {
  const s = await getOrCreateSchedule();
  const enabled = typeof req.body?.enabled === "boolean" ? req.body.enabled : s.enabled;
  const blogsPerDay = Math.min(Math.max(Number(req.body?.blogsPerDay) || s.blogsPerDay, 1), 12);
  const productsPerNiche = Math.min(Math.max(Number(req.body?.productsPerNiche) || s.productsPerNiche, 1), 6);
  const rawHour = Number(req.body?.runHourUtc);
  const runHourUtc = Math.min(Math.max(Number.isFinite(rawHour) ? rawHour : s.runHourUtc, 0), 23);
  const [updated] = await db
    .update(automationScheduleTable)
    .set({ enabled, blogsPerDay, productsPerNiche, runHourUtc, updatedAt: new Date() })
    .where(eq(automationScheduleTable.id, s.id))
    .returning();
  res.json({ ...updated, running: isPipelineRunning() });
});

router.post("/agents/schedule/run", async (_req, res) => {
  if (isPipelineRunning()) {
    res.status(409).json({ error: "A pipeline run is already in progress" });
    return;
  }
  const s = await getOrCreateSchedule();
  try {
    const summary = await runPipeline({
      productsPerNiche: s.productsPerNiche,
      blogTarget: s.blogsPerDay,
      trigger: "manual-schedule",
    });
    await db
      .update(automationScheduleTable)
      .set({ lastRunAt: new Date(), lastRunSummary: JSON.stringify(summary), updatedAt: new Date() })
      .where(eq(automationScheduleTable.id, s.id));
    res.json({ success: summary.errors.length === 0, summary });
  } catch (err: any) {
    res.status(500).json({ error: "Run failed", detail: String(err?.message ?? err) });
  }
});

export default router;
