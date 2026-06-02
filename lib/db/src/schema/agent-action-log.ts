import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const agentActionLogTable = pgTable("agent_action_log", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().default("default"),
  agentName: text("agent_name").notNull(),
  actionType: text("action_type").notNull(),
  platform: text("platform"),
  status: text("status").notNull().default("pending"),
  inputSummary: text("input_summary"),
  outputSummary: text("output_summary"),
  approvalStatus: text("approval_status").notNull().default("pending"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAgentActionLogSchema = createInsertSchema(agentActionLogTable).omit({ id: true, createdAt: true });
export type InsertAgentActionLog = z.infer<typeof insertAgentActionLogSchema>;
export type AgentActionLog = typeof agentActionLogTable.$inferSelect;
