import { NextRequest, NextResponse } from "next/server";
import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { unlockAttempts, urls } from "@/db/schema";
import { isExpired } from "@/lib/expiry";
import {
  getRateLimitKey,
  PASSWORD_MAX_LENGTH,
  verifyPassword,
} from "@/lib/password";

const MAX_ATTEMPTS = 5;
const NO_STORE = { "Cache-Control": "no-store" };

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const slug =
      typeof body?.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!slug || !password || password.length > PASSWORD_MAX_LENGTH) {
      return NextResponse.json(
        {
          error: "please enter a valid password",
        },
        { status: 400, headers: NO_STORE },
      );
    }

    const [link] = await db
      .select({
        expiresAt: urls.expiresAt,
        passwordHash: urls.passwordHash,
      })
      .from(urls)
      .where(eq(urls.slug, slug))
      .limit(1);

    if (!link) {
      return NextResponse.json(
        {
          error: "link not found",
        },
        { status: 404, headers: NO_STORE },
      );
    }

    if (isExpired(link.expiresAt)) {
      return NextResponse.json(
        { error: "this link has expired" },
        { status: 410, headers: NO_STORE },
      );
    }

    if (!link.passwordHash) {
      return NextResponse.json(
        { error: "this link is not password protected" },
        { status: 400, headers: NO_STORE },
      );
    }

    const rateKey = getRateLimitKey(slug, getClientIp(request));

    const [rate] = await db
      .insert(unlockAttempts)
      .values({
        key: rateKey,
        attempts: 1,
        resetAt: sql`now() + interval '15 minutes'`,
      })
      .onConflictDoUpdate({
        target: unlockAttempts.key,
        set: {
          attempts: sql`case when ${unlockAttempts.resetAt} <= now() then 1 else ${unlockAttempts.attempts} + 1 end`,
          resetAt: sql`case when ${unlockAttempts.resetAt} <= now() then now() + interval '15 minutes' else ${unlockAttempts.resetAt} end`,
        },
      })
      .returning({
        attempts: unlockAttempts.attempts,
        resetAt: unlockAttempts.resetAt,
      });

    if (rate.attempts > MAX_ATTEMPTS) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((new Date(rate.resetAt).getTime() - Date.now()) / 1000),
      );
      const retryMinutes = Math.ceil(retryAfterSeconds / 60);

      return NextResponse.json(
        {
          error: `too many attempts. try again in ${retryMinutes}m`,
        },
        {
          status: 429,
          headers: {
            ...NO_STORE,
            "Retry-After": String(retryAfterSeconds),
          },
        },
      );
    }

    const isMatch = await verifyPassword(password, link.passwordHash);

    if (!isMatch) {
      const remaining = Math.max(0, MAX_ATTEMPTS - rate.attempts);
      const message =
        remaining === 0
          ? "incorrect password, try again in 15m"
          : `incorrect password (${remaining} ${remaining === 1 ? "attempt" : "attempts"} left)`;

      return NextResponse.json(
        { error: message },
        { status: 401, headers: NO_STORE },
      );
    }

    const [updated] = await db
      .update(urls)
      .set({ visits: sql`${urls.visits} + 1` })
      .where(
        and(
          eq(urls.slug, slug),
          or(isNull(urls.expiresAt), gt(urls.expiresAt, sql`now()`)),
        ),
      )
      .returning({ originalUrl: urls.originalUrl });

    await db.delete(unlockAttempts).where(eq(unlockAttempts.key, rateKey));

    if (!updated) {
      return NextResponse.json(
        { error: "this link has expired" },
        { status: 410, headers: NO_STORE },
      );
    }

    return NextResponse.json(
      { targetUrl: updated.originalUrl },
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error("Error unlocking URL:", error);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500, headers: NO_STORE },
    );
  }
}
