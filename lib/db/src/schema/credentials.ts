import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const credentialVaultTable = pgTable("credential_vault", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().default("default"),
  platform: text("platform").notNull(),
  credentialType: text("credential_type").notNull(),
  encryptedCredential: text("encrypted_credential"),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  scopes: text("scopes"),
  status: text("status").notNull().default("active"),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCredentialVaultSchema = createInsertSchema(credentialVaultTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCredentialVault = z.infer<typeof insertCredentialVaultSchema>;
export type CredentialVault = typeof credentialVaultTable.$inferSelect;
