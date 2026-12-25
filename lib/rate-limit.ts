import { NextRequest } from "next/server";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
import { unlockAttempts } from "@/db/schema";

export function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export async function checkRateLimit(
  namespace: string,
  idenfitier: string,
  maxAttempts: number,
  windowSeconds: number,
): Promise<{ allowed: true } | { allowed: false; retryAfterSeconds: number }> {
  const safeWindow = Math.trunc(windowSeconds);
  const key = createHash("sha256")
    .update(`${namespace}:${idenfitier}`)
    .digest("hex");
  const resetAtSql = sql`now() + (${safeWindow}::int * interval '1 second')`;

  const [rate] = await db
    .insert(unlockAttempts)
    .values({
      key,
      attempts: 1,
      resetAt: resetAtSql,
    })
    .onConflictDoUpdate({
      target: unlockAttempts.key,
      set: {
        attempts: sql`case when ${unlockAttempts.resetAt} <= now() then 1 else ${unlockAttempts.attempts} + 1 end`,
        resetAt: sql`case when ${unlockAttempts.resetAt} <= now() then ${resetAtSql} else ${unlockAttempts.resetAt} end`,
      },
    })
    .returning({
      attempts: unlockAttempts.attempts,
      resetAt: unlockAttempts.resetAt,
    });

  if (rate.attempts > maxAttempts) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((new Date(rate.resetAt).getTime() - Date.now()) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }
  return { allowed: true };
}
