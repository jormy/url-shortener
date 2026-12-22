import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { urls } from "@/db/schema";

export async function GET() {
  try {
    const recentUrls = await db
      .select()
      .from(urls)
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
