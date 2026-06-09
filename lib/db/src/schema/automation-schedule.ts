import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const automationScheduleTable = pgTable("automation_schedule", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().default("default").unique(),
  enabled: boolean("enabled").notNull().default(false),
  blogsPerDay: integer("blogs_per_day").notNull().default(3),
  productsPerNiche: integer("products_per_niche").notNull().default(2),
  runHourUtc: integer("run_hour_utc").notNull().default(9),
  lastRunAt: timestamp("last_run_at"),
  lastRunSummary: text("last_run_summary"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
