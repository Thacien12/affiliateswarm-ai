import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const agentTrainingProfileTable = pgTable("agent_training_profile", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().default("default"),
  agentName: text("agent_name").notNull(),
  roleDescription: text("role_description"),
  allowedActions: text("allowed_actions"),
  blockedActions: text("blocked_actions"),
  tone: text("tone").notNull().default("Friendly, honest, practical"),
  targetAudience: text("target_audience"),
  productCategories: text("product_categories"),
  approvalRequired: boolean("approval_required").notNull().default(true),
  automationLevel: text("automation_level").notNull().default("semi-autopilot"),
  extraSettings: text("extra_settings"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAgentTrainingProfileSchema = createInsertSchema(agentTrainingProfileTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAgentTrainingProfile = z.infer<typeof insertAgentTrainingProfileSchema>;
export type AgentTrainingProfile = typeof agentTrainingProfileTable.$inferSelect;
