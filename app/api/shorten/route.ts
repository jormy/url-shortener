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

    const existingOwnerId = request.cookies.get("ownerId")?.value;
    const ownerId = existingOwnerId || crypto.randomUUID();
    const shortCode = nanoid(8);

    const [created] = await db
      .insert(urls)
      .values({
        originalUrl: url,
        shortCode,
        ownerId,
      })
      .returning({ shortCode: urls.shortCode });

    const response = NextResponse.json({ shortCode: created.shortCode });

    if (!existingOwnerId) {
      response.cookies.set("ownerId", ownerId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }

    return NextResponse.json({ shortCode: created.shortCode });
  } catch (error) {
    console.error("Error shortening URL:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
