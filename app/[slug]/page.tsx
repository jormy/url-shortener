import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { urls } from "@/db/schema";
import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import PasswordGate from "@/components/PasswordGate";
import Background from "@/components/Background";
import { isExpired } from "@/lib/expiry";
import { mergeQueryParams } from "@/lib/slugs";

export const instant = false;

interface RedirectPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function RedirectPage({
  params,
  searchParams,
}: RedirectPageProps) {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();

  const [updated] = await db
    .update(urls)
    .set({ visits: sql`${urls.visits} + 1` })
    .where(
      and(
        eq(urls.slug, normalizedSlug),
        isNull(urls.passwordHash),
        or(isNull(urls.expiresAt), gt(urls.expiresAt, sql`now()`)),
      ),
    )
    .returning({ originalUrl: urls.originalUrl });

  if (!updated) {
    const [existing] = await db
      .select({
        expiresAt: urls.expiresAt,
        isProtected: sql<boolean>`${urls.passwordHash} is not null`,
      })
      .from(urls)
      .where(eq(urls.slug, normalizedSlug))
      .limit(1);

    if (!existing) {
      notFound();
    }

    if (isExpired(existing.expiresAt)) {
      return (
        <div className="flex flex-col flex-1 gap-3 items-center justify-center font-mono bg-black text-zinc-300">
          <h1 className="text-2xl font-bold">Link expired ༼;´༎ຶ ۝ ༎ຶ༽</h1>
          <p className="text-zinc-400">
            womp womp. create a new link{" "}
            <Link
              href="/"
              className="text-zinc-300 hover:text-zinc-100 underline"
            >
              here
            </Link>
          </p>
        </div>
      );
    }
    if (existing.isProtected) {
      return (
        <div className="flex flex-col flex-1 items-center justify-center font-mono bg-black">
          <Background />
          <main className="flex flex-1 w-full flex-col items-center py-16 px-4 sm:py-32 sm:px-16 z-10 gap-5">
            <h1 className="font-mono text-xl text-zinc-300">locked</h1>
            <PasswordGate slug={slug} />
            <Link
              href="/"
              className="text-zinc-500 cursor-pointer text-xs hover:text-zinc-200 transition-colors underline mt-2"
            >
              back home
            </Link>
          </main>
        </div>
      );
    }

    notFound();
  }
  redirect(mergeQueryParams(updated.originalUrl, await searchParams));
}
