import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import { urls } from "@/db/schema";

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }

    const shortCode = nanoid(8);

    const [created] = await db
      .insert(urls)
      .values({
        originalUrl: url,
        shortCode,
      })
      .returning({ shortCode: urls.shortCode });

    return NextResponse.json({ shortCode: created.shortCode });
  } catch (error) {
    console.error("Error shortening URL:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
