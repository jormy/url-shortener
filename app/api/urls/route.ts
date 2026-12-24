import { NextRequest, NextResponse, connection } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { urls } from "@/db/schema";

export async function GET(request: NextRequest) {
  await connection();

  const ownerId = request.cookies.get("ownerId")?.value;

  if (!ownerId) {
    return NextResponse.json([]);
  }

  try {
    const recentUrls = await db
      .select({
        id: urls.id,
        originalUrl: urls.originalUrl,
        slug: urls.slug,
        createdAt: urls.createdAt,
        expiresAt: urls.expiresAt,
        visits: urls.visits,
        isProtected: sql<boolean>`${urls.passwordHash} is not null`,
      })
      .from(urls)
      .where(eq(urls.ownerId, ownerId))
      .orderBy(desc(urls.createdAt))
      .limit(10);

    return NextResponse.json(recentUrls);
  } catch (error) {
    console.error("Error fetching recent URLs:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      { status: 500 },
    );
  }
}
