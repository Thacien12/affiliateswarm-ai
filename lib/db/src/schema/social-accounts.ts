import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const socialAccountTable = pgTable("social_account", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().default("default"),
  platform: text("platform").notNull(),
  accountName: text("account_name"),
  accountHandle: text("account_handle"),
  connectionStatus: text("connection_status").notNull().default("disconnected"),
  publishingMode: text("publishing_mode").notNull().default("manual"),
  permissions: text("permissions"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSocialAccountSchema = createInsertSchema(socialAccountTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSocialAccount = z.infer<typeof insertSocialAccountSchema>;
export type SocialAccount = typeof socialAccountTable.$inferSelect;
