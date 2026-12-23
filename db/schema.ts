import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

export const urls = pgTable("urls", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  originalUrl: text("original_url").notNull(),
  slug: text("slug").notNull().unique(),
  ownerId: text("owner_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
  visits: integer("visits").default(0).notNull(),
});

export type Url = typeof urls.$inferSelect;
export type NewUrl = typeof urls.$inferInsert;
