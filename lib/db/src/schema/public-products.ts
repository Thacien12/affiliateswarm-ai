import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { nicheTable } from "./niches";
import { categoryTable } from "./niches";

export const publicProductTable = pgTable("public_product", {
  id: serial("id").primaryKey(),
  nicheId: integer("niche_id").references(() => nicheTable.id),
  categoryId: integer("category_id").references(() => categoryTable.id),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  price: text("price"),
  imageUrl: text("image_url"),
  productUrl: text("product_url"),
  affiliateUrl: text("affiliate_url"),
  estimatedCommission: text("estimated_commission"),
  trendScore: integer("trend_score"),
  status: text("status").notNull().default("published"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const blogPostTable = pgTable("blog_post", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => publicProductTable.id),
  nicheId: integer("niche_id").references(() => nicheTable.id),
  categoryId: integer("category_id").references(() => categoryTable.id),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  metaDescription: text("meta_description"),
  excerpt: text("excerpt"),
  featuredImage: text("featured_image"),
  content: text("content"),
  status: text("status").notNull().default("published"),
  publishedAt: timestamp("published_at"),
  affiliateDisclosure: text("affiliate_disclosure"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
