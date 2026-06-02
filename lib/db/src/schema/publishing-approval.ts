import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const publishingApprovalTable = pgTable("publishing_approval", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().default("default"),
  contentId: text("content_id"),
  platform: text("platform").notNull(),
  assetUrl: text("asset_url"),
  caption: text("caption"),
  affiliateUrl: text("affiliate_url"),
  disclosure: text("disclosure"),
  hashtags: text("hashtags"),
  approvalStatus: text("approval_status").notNull().default("draft"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPublishingApprovalSchema = createInsertSchema(publishingApprovalTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPublishingApproval = z.infer<typeof insertPublishingApprovalSchema>;
export type PublishingApproval = typeof publishingApprovalTable.$inferSelect;
