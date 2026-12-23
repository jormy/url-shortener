import { db } from "@/lib/db";
import { urls } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;

  const [updated] = await db
    .update(urls)
    .set({ visits: sql`${urls.visits} + 1` })
    .where(eq(urls.slug, slug))
    .returning({ originalUrl: urls.originalUrl });

  if (!updated) {
    const [existing] = await db
      .select({ expiresAt: urls.expiresAt })
      .from(urls)
      .where(eq(urls.slug, slug))
      .limit(1);

    if (existing?.expiresAt) {
      return NextResponse.json({ error: "URL has expired" }, { status: 410 });
    }
    return NextResponse.json({ error: "URL not found" }, { status: 404 });
  }
  return NextResponse.redirect(updated.originalUrl, 302);
}
