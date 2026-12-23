import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { urls } from "@/db/schema";
import { and, eq, gt, isNull, or, sql } from "drizzle-orm";

export const instant = false;

interface RedirectPageProps {
  params: Promise<{ slug: string }>;
}

export default async function RedirectPage({ params }: RedirectPageProps) {
  const { slug } = await params;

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

  if (!updated) {
    const [existing] = await db
      .select({ expiresAt: urls.expiresAt })
      .from(urls)
      .where(eq(urls.slug, slug))
      .limit(1);

    if (existing?.expiresAt) {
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
    notFound();
  }
  redirect(updated.originalUrl);
}
