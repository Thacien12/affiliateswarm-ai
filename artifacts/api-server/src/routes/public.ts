import { Router } from "express";
import { db } from "@workspace/db";
import {
  nicheTable, categoryTable, publicProductTable, blogPostTable
} from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";

const router = Router();

const SEED_NICHES = [
  { name: "Pets", slug: "pets", description: "Everything your furry, feathered, and four-legged friends need.", icon: "🐾" },
  { name: "Nostalgic Products", slug: "nostalgic-products", description: "Rediscover the toys, gadgets, and collectibles that defined a generation.", icon: "🕹️" },
  { name: "Home & Kitchen", slug: "home-kitchen", description: "Smart, stylish products for every room in your home.", icon: "🏠" },
];

const SEED_CATEGORIES = [
  { nicheSlug: "pets", name: "Dogs", slug: "dogs", description: "Harnesses, beds, toys, grooming tools and more for your pup." },
  { nicheSlug: "pets", name: "Cats", slug: "cats", description: "Toys, trees, feeders and grooming essentials for cats." },
  { nicheSlug: "pets", name: "Horses", slug: "horses", description: "Grooming tools, stable supplies, tack and riding accessories." },
  { nicheSlug: "nostalgic-products", name: "90s Toys", slug: "90s-toys", description: "Classic toys that bring back childhood memories." },
  { nicheSlug: "nostalgic-products", name: "Retro Tech", slug: "retro-tech", description: "Handheld games, cassette players, retro consoles and gadgets." },
  { nicheSlug: "nostalgic-products", name: "Vintage Collectibles", slug: "vintage-collectibles", description: "Rare finds and collectible memorabilia from decades past." },
  { nicheSlug: "nostalgic-products", name: "Classic Games", slug: "classic-games", description: "Board games, card games and tabletop classics." },
  { nicheSlug: "home-kitchen", name: "Kitchen Gadgets", slug: "kitchen-gadgets", description: "Smart tools that make cooking easier and more fun." },
];

const SEED_PRODUCTS = [
  {
    nicheSlug: "pets", categorySlug: "dogs", title: "No-Pull Dog Harness", slug: "no-pull-dog-harness",
    description: "Comfortable, adjustable harness perfect for daily walks. Reduces pulling without hurting your dog's neck. Made with breathable mesh and reflective stitching for safe night walks.",
    price: "$24.99", imageUrl: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=300&fit=crop",
    affiliateUrl: "https://www.ebay.com/sch/i.html?_nkw=no+pull+dog+harness&campid=5338940345&customid=dog_supplies_v1",
    estimatedCommission: "$3.75", trendScore: 92,
  },
  {
    nicheSlug: "pets", categorySlug: "dogs", title: "Orthopedic Dog Bed", slug: "orthopedic-dog-bed",
    description: "Memory foam base with a waterproof liner and removable washable cover. Ideal for senior dogs or breeds prone to joint issues. Keeps your pup comfortable through the night.",
    price: "$49.99", imageUrl: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=300&fit=crop",
    affiliateUrl: "https://www.ebay.com/sch/i.html?_nkw=orthopedic+dog+bed&campid=5338940345&customid=dog_supplies_v1",
    estimatedCommission: "$7.50", trendScore: 87,
  },
  {
    nicheSlug: "pets", categorySlug: "dogs", title: "Plush Squeaky Dog Toy", slug: "plush-squeaky-dog-toy",
    description: "Durable, soft and keeps your dog entertained for hours. Safe, non-toxic materials with reinforced stitching. Perfect for fetch, tug-of-war, or solo play.",
    price: "$12.99", imageUrl: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=300&fit=crop",
    affiliateUrl: "https://www.ebay.com/sch/i.html?_nkw=plush+squeaky+dog+toy&campid=5338940345&customid=dog_supplies_v1",
    estimatedCommission: "$1.95", trendScore: 78,
  },
  {
    nicheSlug: "pets", categorySlug: "cats", title: "Interactive Cat Feather Toy", slug: "interactive-cat-feather-toy",
    description: "Motorized wand that rotates unpredictably to trigger your cat's natural hunting instincts. Adjustable speed settings. Auto-off timer for safety. Works even when you're away.",
    price: "$18.99", imageUrl: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400&h=300&fit=crop",
    affiliateUrl: "https://www.ebay.com/sch/i.html?_nkw=interactive+cat+feather+toy&campid=5338940345&customid=dog_supplies_v1",
    estimatedCommission: "$2.85", trendScore: 85,
  },
  {
    nicheSlug: "pets", categorySlug: "horses", title: "Horse Grooming Kit", slug: "horse-grooming-kit",
    description: "Complete 8-piece grooming set including body brush, curry comb, mane comb, hoof pick and more. Durable, ergonomic handles. Perfect for everyday stable care and pre-ride grooming.",
    price: "$34.99", imageUrl: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=400&h=300&fit=crop",
    affiliateUrl: "https://www.ebay.com/sch/i.html?_nkw=horse+grooming+kit&campid=5338940345&customid=dog_supplies_v1",
    estimatedCommission: "$5.25", trendScore: 72,
  },
  {
    nicheSlug: "nostalgic-products", categorySlug: "retro-tech", title: "Retro Handheld Game Console", slug: "retro-handheld-game-console",
    description: "Rediscover classic games anywhere you go. Pre-loaded with 400+ retro games from the 8-bit and 16-bit era. Backlit color screen, rechargeable battery, and classic D-pad controls.",
    price: "$49.99", imageUrl: "https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?w=400&h=300&fit=crop",
    affiliateUrl: "https://www.ebay.com/sch/i.html?_nkw=retro+handheld+game+console&campid=5338940345&customid=dog_supplies_v1",
    estimatedCommission: "$7.50", trendScore: 94,
  },
  {
    nicheSlug: "nostalgic-products", categorySlug: "90s-toys", title: "90s Style Collectible Toy", slug: "90s-style-collectible-toy",
    description: "An authentic reproduction of the toys that defined a generation. Collector-quality packaging, perfect for display or gifting. Brings back memories of Saturday morning cartoons and playground trades.",
    price: "$29.99", imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    affiliateUrl: "https://www.ebay.com/sch/i.html?_nkw=90s+collectible+toy&campid=5338940345&customid=dog_supplies_v1",
    estimatedCommission: "$4.50", trendScore: 88,
  },
  {
    nicheSlug: "nostalgic-products", categorySlug: "vintage-collectibles", title: "Vintage-Inspired Kitchen Timer", slug: "vintage-inspired-kitchen-timer",
    description: "Mechanical wind-up timer that looks straight out of a 1950s kitchen. No batteries needed. Loud bell alert, up to 60-minute countdown. Available in classic red, cream, and mint.",
    price: "$16.99", imageUrl: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop",
    affiliateUrl: "https://www.ebay.com/sch/i.html?_nkw=vintage+kitchen+timer&campid=5338940345&customid=dog_supplies_v1",
    estimatedCommission: "$2.55", trendScore: 76,
  },
];

const SEED_BLOGS = [
  {
    productSlug: "no-pull-dog-harness", title: "10 Must-Have Dog Products for Happy Pets",
    slug: "10-must-have-dog-products-happy-pets",
    metaDescription: "Discover the top 10 dog products every pet owner needs in 2025. From no-pull harnesses to orthopedic beds — expert picks with honest reviews.",
    excerpt: "After testing dozens of dog products with our four-legged reviewers, we picked the best gear to keep your pup healthy, happy, and well-walked.",
    featuredImage: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&h=450&fit=crop",
    content: `# 10 Must-Have Dog Products for Happy Pets

Every dog owner wants the best for their pup — but with thousands of products out there, it's hard to know what actually works. We've tested and reviewed the top dog products of 2025 so you don't have to.

## 1. No-Pull Dog Harness — Our Top Pick

If you have a dog that pulls on the leash, a no-pull harness is a game-changer. Unlike collars that put pressure on the neck, a well-designed harness distributes pressure across the chest and shoulders.

**Why we love it:** The front-clip design gently redirects your dog when they pull, making walks more enjoyable for both of you. The breathable mesh keeps dogs cool in summer, and the reflective stitching adds safety during early morning or evening walks.

**Best for:** Medium to large dogs, frequent walkers, dogs in leash training.

**Price:** $24.99 | **Est. Commission:** $3.75

## 2. Orthopedic Dog Bed

Sleep is crucial for your dog's health, especially for senior dogs or large breeds prone to hip and joint issues. An orthopedic memory foam bed provides the support they need.

**Key benefits:**
- Memory foam distributes weight evenly
- Waterproof liner protects against accidents  
- Machine-washable cover for easy cleaning
- Raised edges for dogs that like to curl up

## 3. Interactive Treat Puzzle

Mental stimulation is just as important as physical exercise. Interactive puzzles keep boredom at bay and help slow down fast eaters.

## Buying Guide: What to Look For

When shopping for dog products, prioritize:
- **Safety:** Non-toxic materials, no small parts for large breeds
- **Durability:** Especially for chewers
- **Size:** Always check weight and breed recommendations
- **Washability:** Easy-clean products save time and money

## Affiliate Disclosure

*This post contains affiliate links. As an eBay Partner, we may earn a commission from qualifying purchases at no extra cost to you. We only recommend products we genuinely believe in.*`,
    affiliateDisclosure: "This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.",
    nicheSlug: "pets", categorySlug: "dogs",
  },
  {
    productSlug: "retro-handheld-game-console", title: "Best Retro Gaming Consoles Worth Collecting in 2025",
    slug: "best-retro-gaming-consoles-worth-collecting",
    metaDescription: "Looking for the best retro handheld game consoles in 2025? We reviewed the top picks that bring back classic gaming. Honest reviews, real prices.",
    excerpt: "Retro gaming is booming. Whether you're a collector or just looking to relive childhood memories, these handheld consoles are worth every penny.",
    featuredImage: "https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?w=800&h=450&fit=crop",
    content: `# Best Retro Gaming Consoles Worth Collecting in 2025

The retro gaming market has exploded in recent years. From budget-friendly handhelds to collector-grade originals, there's something for every nostalgia level and budget.

## Why Retro Gaming Is Booming

Retro gaming appeals across generations. Kids discover games their parents loved. Adults reconnect with childhood memories. Collectors hunt for rare finds. And everyone appreciates the simplicity of games that don't require 12-hour tutorials.

## Our Top Pick: Retro Handheld Game Console

Pre-loaded with 400+ classic games from the 8-bit and 16-bit era, this handheld is the perfect entry point for casual retro gamers.

**What's included:**
- 400+ classic games (action, platformer, puzzle, sports)
- 3-inch backlit color screen
- Rechargeable battery (4-6 hours playtime)
- Classic D-pad and button layout
- AV output for TV play

**Best for:** Gift-giving, travel, casual play, introducing kids to classic games.

**Price:** $49.99 | **Est. Commission:** $7.50

## Who Should Buy a Retro Console?

**Buy if you:**
- Want to replay games from childhood
- Are looking for a unique gift
- Want a simple, distraction-free gaming experience
- Are just starting a retro collection

**Skip if you:**
- Want authentic original hardware (go vintage hunting instead)
- Are a hardcore collector who values chip accuracy

## Affiliate Disclosure

*This article contains affiliate links. We may earn a commission from qualifying purchases at no extra cost to you.*`,
    affiliateDisclosure: "This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.",
    nicheSlug: "nostalgic-products", categorySlug: "retro-tech",
  },
  {
    productSlug: "interactive-cat-feather-toy", title: "Top 7 Cat Toys That Actually Keep Them Busy",
    slug: "top-cat-toys-actually-keep-them-busy",
    metaDescription: "Tired of cat toys your cat ignores? We tested the best cat toys of 2025 that actually engage cats — from feather wands to laser toys.",
    excerpt: "We've all bought a cat toy that our cat ignored completely. Here are the toys that actually work — tested by real cats.",
    featuredImage: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800&h=450&fit=crop",
    content: `# Top 7 Cat Toys That Actually Keep Them Busy

Cats are notoriously picky. You spend $30 on a fancy toy and they play with the box. So we tested dozens of cat toys to find the ones that actually hold their attention.

## 1. Interactive Feather Wand — Best Overall

The motorized feather wand is consistently one of the highest-rated cat toys for good reason. It mimics the unpredictable movement of real prey, triggering your cat's hunting instincts.

**Why cats love it:**
- Random, unpredictable rotation pattern
- Feather tips create realistic texture and movement
- Quiet motor won't startle nervous cats
- Auto-off timer for safety

**Price:** $18.99 | **Est. Commission:** $2.85

## 2. Puzzle Feeder Ball

Combines feeding and play. Great for overweight cats or fast eaters.

## 3. Crinkle Tunnel

Cats love the sound and darkness of tunnels. Most play with them for years.

## What Makes a Good Cat Toy?

The best cat toys:
- Trigger predatory instincts (movement, sound, texture)
- Are appropriately sized for your cat's age
- Are durable and non-toxic
- Can be used without constant human involvement

## Affiliate Disclosure

*This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.*`,
    affiliateDisclosure: "This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.",
    nicheSlug: "pets", categorySlug: "cats",
  },
  {
    productSlug: "horse-grooming-kit", title: "Horse Grooming Tools Every Owner Should Know",
    slug: "horse-grooming-tools-every-owner-should-know",
    metaDescription: "A complete guide to horse grooming tools in 2025. Learn which brushes, combs, and accessories every horse owner should have in their kit.",
    excerpt: "Good grooming is about more than appearance — it's how you bond with your horse and keep them healthy. Here's what every grooming kit needs.",
    featuredImage: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=800&h=450&fit=crop",
    content: `# Horse Grooming Tools Every Owner Should Know

Grooming isn't just cosmetic — it's essential for your horse's health, comfort, and your relationship with them. Regular grooming improves circulation, allows you to check for injuries, and builds trust.

## The Essential Grooming Kit

### 1. Curry Comb
The starting point of every grooming session. Used in circular motions to loosen dirt, mud, and dead hair from the coat. Rubber curry combs are gentle enough for sensitive areas.

### 2. Stiff Bristle Body Brush
Removes the debris loosened by the curry comb. Use in short, flicking strokes in the direction of hair growth.

### 3. Soft Finishing Brush
Used last for the face, legs, and final coat polish. Brings out the natural shine.

### 4. Mane and Tail Comb
Work from the bottom up to detangle without breaking hair. Always use a detangling spray first.

### 5. Hoof Pick
The most important safety tool. Clean hooves before and after every ride to prevent thrush and check for stones.

## Our Top Pick: Complete Horse Grooming Kit

**What's in the set:** Body brush, curry comb, mane comb, hoof pick, soft face brush, shedding blade, sweat scraper, and carry bag.

**Price:** $34.99 | **Est. Commission:** $5.25

## Affiliate Disclosure

*This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.*`,
    affiliateDisclosure: "This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.",
    nicheSlug: "pets", categorySlug: "horses",
  },
  {
    productSlug: "90s-style-collectible-toy", title: "Nostalgic Gifts That Bring Back Childhood Memories",
    slug: "nostalgic-gifts-bring-back-childhood-memories",
    metaDescription: "The best nostalgic gifts for people who grew up in the 80s and 90s. Collectible toys, retro gadgets, and throwback items they'll actually love.",
    excerpt: "Sometimes the best gift is a trip down memory lane. These nostalgic products are perfect for anyone who grew up in the 80s and 90s.",
    featuredImage: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=450&fit=crop",
    content: `# Nostalgic Gifts That Bring Back Childhood Memories

There's something magical about an object that instantly transports you back to childhood. Whether it's a toy you loved or a gadget that feels futuristic by 90s standards, nostalgic gifts hit differently.

## Why Nostalgia Sells

Nostalgia marketing is one of the most powerful tools in retail. Products tied to emotional memories create an instant connection. For gift-givers, finding something that brings genuine joy and a wave of memory is priceless.

## Top Nostalgic Gift Ideas

### 1. 90s Style Collectible Toy

Collector-quality reproduction toys from the decade that defined playground culture. Perfect for display, gifting, or simply reliving Saturday morning cartoon memories.

**Price:** $29.99 | **Est. Commission:** $4.50

### 2. Retro Handheld Game Console

Pre-loaded with hundreds of classic 8-bit and 16-bit games. Bring back the games of your childhood anywhere you go.

### 3. Vintage-Inspired Kitchen Timer

A mechanical wind-up timer with retro styling. No batteries needed — just like grandma's kitchen.

## How to Choose the Right Nostalgic Gift

Think about:
- **The decade:** 80s, 90s, or early 2000s?
- **Their hobby:** Gaming, collecting, cooking?
- **Display vs. use:** Some people want to display, others want to play

## Affiliate Disclosure

*This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.*`,
    affiliateDisclosure: "This post contains affiliate links. As an eBay Partner, we may earn from qualifying purchases at no extra cost to you.",
    nicheSlug: "nostalgic-products", categorySlug: "90s-toys",
  },
];

async function seedPublicData() {
  const existingNiches = await db.select().from(nicheTable).limit(1);
  if (existingNiches.length > 0) return { skipped: true };

  const nicheMap: Record<string, number> = {};
  const categoryMap: Record<string, number> = {};
  const productMap: Record<string, number> = {};

  for (const n of SEED_NICHES) {
    const [row] = await db.insert(nicheTable).values(n).returning();
    nicheMap[n.slug] = row.id;
  }
  for (const c of SEED_CATEGORIES) {
    const nicheId = nicheMap[c.nicheSlug];
    if (!nicheId) continue;
    const [row] = await db.insert(categoryTable).values({ nicheId, name: c.name, slug: c.slug, description: c.description }).returning();
    categoryMap[c.slug] = row.id;
  }
  for (const p of SEED_PRODUCTS) {
    const nicheId = nicheMap[p.nicheSlug];
    const categoryId = categoryMap[p.categorySlug];
    const [row] = await db.insert(publicProductTable).values({ nicheId, categoryId, title: p.title, slug: p.slug, description: p.description, price: p.price, imageUrl: p.imageUrl, affiliateUrl: p.affiliateUrl, estimatedCommission: p.estimatedCommission, trendScore: p.trendScore }).returning();
    productMap[p.slug] = row.id;
  }
  for (const b of SEED_BLOGS) {
    const productId = productMap[b.productSlug];
    const nicheId = nicheMap[b.nicheSlug];
    const categoryId = categoryMap[b.categorySlug];
    await db.insert(blogPostTable).values({ productId, nicheId, categoryId, title: b.title, slug: b.slug, metaDescription: b.metaDescription, excerpt: b.excerpt, featuredImage: b.featuredImage, content: b.content, affiliateDisclosure: b.affiliateDisclosure, status: "published", publishedAt: new Date() }).returning();
  }
  return { seeded: true };
}

router.post("/public/seed", async (req, res) => {
  const result = await seedPublicData();
  res.json(result);
});

router.get("/public/niches", async (req, res) => {
  await seedPublicData();
  const niches = await db.select().from(nicheTable).where(eq(nicheTable.status, "active"));
  const cats = await db.select().from(categoryTable).where(eq(categoryTable.status, "active"));
  const result = niches.map(n => ({ ...n, categories: cats.filter(c => c.nicheId === n.id) }));
  res.json(result);
});

router.get("/public/products", async (req, res) => {
  await seedPublicData();
  const { nicheId, categoryId, limit } = req.query;
  let query = db.select().from(publicProductTable).where(eq(publicProductTable.status, "published"));
  const rows = await db.select().from(publicProductTable).where(eq(publicProductTable.status, "published")).orderBy(desc(publicProductTable.trendScore)).limit(Number(limit) || 20);
  res.json(rows);
});

router.get("/public/products/:slug", async (req, res) => {
  const rows = await db.select().from(publicProductTable).where(eq(publicProductTable.slug, req.params.slug)).limit(1);
  if (!rows[0]) { res.status(404).json({ error: "Not found" }); return; }
  res.json(rows[0]);
});

router.get("/public/blog", async (req, res) => {
  await seedPublicData();
  const posts = await db.select().from(blogPostTable).where(eq(blogPostTable.status, "published")).orderBy(desc(blogPostTable.publishedAt)).limit(20);
  res.json(posts);
});

router.get("/public/blog/:slug", async (req, res) => {
  const rows = await db.select().from(blogPostTable).where(eq(blogPostTable.slug, req.params.slug)).limit(1);
  if (!rows[0]) { res.status(404).json({ error: "Not found" }); return; }
  res.json(rows[0]);
});

router.get("/public/categories/:nicheSlug", async (req, res) => {
  const niches = await db.select().from(nicheTable).where(eq(nicheTable.slug, req.params.nicheSlug)).limit(1);
  if (!niches[0]) { res.status(404).json({ error: "Niche not found" }); return; }
  const cats = await db.select().from(categoryTable).where(eq(categoryTable.nicheId, niches[0].id));
  res.json(cats);
});

export default router;
