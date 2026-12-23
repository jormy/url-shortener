import { db } from "@/lib/db";
import { urls } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ shortCode: string }> },
) {
  const { shortCode } = await context.params;

  const [updated] = await db
    .update(urls)
    .set({ visits: sql`${urls.visits} + 1` })
    .where(eq(urls.shortCode, shortCode))
    .returning({ originalUrl: urls.originalUrl });

  if (!updated) {
    return NextResponse.json({ error: "URL not found" }, { status: 404 });
  }

  return NextResponse.redirect(updated.originalUrl, 302);
}
