import { pgTable, text, serial, timestamp, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productScoutResultTable = pgTable("product_scout_result", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().default("default"),
  sourcePlatform: text("source_platform").notNull().default("ebay"),
  productTitle: text("product_title").notNull(),
  productUrl: text("product_url"),
  affiliateUrl: text("affiliate_url"),
  productCategory: text("product_category"),
  price: text("price"),
  estimatedCommission: text("estimated_commission"),
  trendScore: integer("trend_score"),
  competitionScore: integer("competition_score"),
  audienceFitScore: integer("audience_fit_score"),
  reasonForSelection: text("reason_for_selection"),
  searchQuery: text("search_query"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProductScoutResultSchema = createInsertSchema(productScoutResultTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProductScoutResult = z.infer<typeof insertProductScoutResultSchema>;
export type ProductScoutResult = typeof productScoutResultTable.$inferSelect;
