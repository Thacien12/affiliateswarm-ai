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
} from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq } from "drizzle-orm";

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

async function writeBlog(nicheName: string, products: { title: string; price: string; commission: string }[]): Promise<BlogResult | null> {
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

router.post("/agents/run-all", async (req, res) => {
  const productsPerNiche = Math.min(Math.max(Number(req.body?.productsPerNiche) || 4, 1), 6);

  const summary = {
    niches: [] as string[],
    productsDiscovered: 0,
    productsPublished: 0,
    blogPostsPublished: 0,
    socialPostsPublished: 0,
    socialPostsExported: 0,
    errors: [] as string[],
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

    // Phase 3: Blog Writer per niche (parallel), publish to home page blog
    await Promise.all(
      promotedByNiche.map(async ({ niche, promoted }) => {
        if (promoted.length === 0) return;
        try {
          const blog = await writeBlog(
            niche.name,
            promoted.slice(0, 4).map((p) => ({ title: p.title, price: p.price, commission: p.commission }))
          );
          if (!blog) return;
          const featured = promoted[0];
          await db.insert(blogPostTable).values({
            productId: featured.id,
            nicheId: niche.id,
            title: blog.title,
            slug: uniqueSlug(blog.title),
            metaDescription: blog.metaDescription,
            excerpt: blog.excerpt,
            featuredImage: pickImage(niche.slug, 0, 800, 450),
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

    res.json({ success: true, summary });
  } catch (err: any) {
    req.log.error({ err }, "run-all orchestrator failed");
    res.status(500).json({ error: "Orchestrator failed", detail: String(err?.message ?? err), summary });
  }
});

export default router;
