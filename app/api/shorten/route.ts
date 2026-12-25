import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { urls } from "@/db/schema";
import {
  type SlugMode,
  generateRandomSlug,
  generateWordSlug,
  isValidHttpUrl,
  validateCustomSlug,
} from "@/lib/slugs";
import {
  type ExpiryOption,
  computeExpiresAt,
  isExpiryOption,
} from "@/lib/expiry";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hashPassword,
} from "@/lib/password";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const SHORTEN_MAX_REQUESTS = 3;
const SHORTEN_WINDOW_SECONDS = 60;

const MAX_RETRIES = 5;

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: unknown; cause?: { code?: unknown } };
  return err.code === "23505" || err.cause?.code === "23505";
}

export async function POST(request: NextRequest) {
  try {
    const limit = await checkRateLimit(
      "rl:shorten",
      getClientIp(request),
      SHORTEN_MAX_REQUESTS,
      SHORTEN_WINDOW_SECONDS,
    );

    if (!limit.allowed) {
      const waitLabel =
        limit.retryAfterSeconds >= 60
          ? `${Math.ceil(limit.retryAfterSeconds / 60)}m`
          : `${limit.retryAfterSeconds}s`;

      return NextResponse.json(
        {
          error: `too many requests, please try again in ${waitLabel}`,
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(limit.retryAfterSeconds),
          },
        },
      );
    }
    const body = await request.json();
    const rawUrl = body?.url;
    const mode: SlugMode =
      body?.mode === "words" || body?.mode === "custom" ? body.mode : "random";
    const requestedSlug =
      typeof body?.customSlug === "string" ? body.customSlug : "";

    const rawExpiresIn = body?.expiresIn ?? "never";
    if (!isExpiryOption(rawExpiresIn)) {
      return NextResponse.json(
        { error: "invalid expiry option" },
        { status: 400 },
      );
    }
    const expiresIn: ExpiryOption = rawExpiresIn;
    const expiresAt = computeExpiresAt(expiresIn);

    let passwordHash: string | null = null;
    if (
      body?.password !== undefined &&
      body?.password !== null &&
      body?.password !== ""
    ) {
      if (
        typeof body.password !== "string" ||
        body.password.trim().length === 0
      ) {
        return NextResponse.json(
          { error: "password cannot be empty" },
          { status: 400 },
        );
      }
      if (body.password.length < PASSWORD_MIN_LENGTH) {
        return NextResponse.json(
          {
            error: `password must be at least ${PASSWORD_MIN_LENGTH} characters`,
          },
          { status: 400 },
        );
      }
      if (body.password.length > PASSWORD_MAX_LENGTH) {
        return NextResponse.json(
          {
            error: `password must be at ${PASSWORD_MAX_LENGTH} characters or fewer`,
          },
          { status: 400 },
        );
      }
      passwordHash = await hashPassword(body.password);
    }

    if (typeof rawUrl !== "string" || !isValidHttpUrl(rawUrl)) {
      return NextResponse.json(
        { error: "please enter a valid http(s) url" },
        { status: 400 },
      );
    }

    const cleanUrl = rawUrl.trim();
    const existingOwnerId = request.cookies.get("ownerId")?.value;
    const ownerId = existingOwnerId || crypto.randomUUID();

    let created: { slug: string } | undefined;

    if (mode === "custom") {
      const validation = validateCustomSlug(requestedSlug);
      if (!validation.ok) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }

      try {
        [created] = await db
          .insert(urls)
          .values({
            originalUrl: cleanUrl,
            slug: validation.slug,
            ownerId,
            expiresAt,
            passwordHash,
          })
          .returning({ slug: urls.slug });
      } catch (error) {
        if (isUniqueViolation(error)) {
          return NextResponse.json(
            { error: "slug is already taken" },
            { status: 409 },
          );
        }
        throw error;
      }
    } else {
      for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        let candidate: string;
        if (mode === "words") {
          const preview =
            attempt === 0 ? validateCustomSlug(requestedSlug) : null;
          candidate = preview?.ok ? preview.slug : generateWordSlug();
        } else {
          candidate = generateRandomSlug();
        }

        try {
          [created] = await db
            .insert(urls)
            .values({
              originalUrl: cleanUrl,
              slug: candidate,
              ownerId,
              expiresAt,
              passwordHash,
            })
            .returning({ slug: urls.slug });
          break;
        } catch (error) {
          if (isUniqueViolation(error) && attempt < MAX_RETRIES - 1) {
            continue;
          }
          throw error;
        }
      }
    }

    if (!created) {
      return NextResponse.json(
        { error: "could not generate a unique slug, please try again" },
        { status: 500 },
      );
    }

    const response = NextResponse.json({ slug: created.slug });

    if (!existingOwnerId) {
      const isHttps =
        request.headers.get("x-forwarded-proto") === "https" ||
        request.url.startsWith("https://");

      response.cookies.set("ownerId", ownerId, {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }
    return response;
  } catch (error) {
    console.error("Error shortening URL:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
