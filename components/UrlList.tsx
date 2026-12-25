"use client";

import Divider from "@/components/Divider";
import { useState, useEffect, useRef } from "react";
import { formatExpiry, isExpired } from "@/lib/expiry";

type Url = {
  id: string;
  originalUrl: string;
  slug: string;
  visits: number;
  expiresAt: string | null;
  isProtected: boolean;
};

export default function UrlList() {
  const [urls, setUrls] = useState<Url[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deleteTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const shortenedUrl = (slug: string) =>
    `${process.env.NEXT_PUBLIC_BASE_URL}/${slug}`;

  const fetchUrls = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/urls", { cache: "no-store" });
      if (!response.ok) {
        console.error("Failed to fetch URLs:", response.status);
        return;
      }
      const data = await response.json();
      setUrls(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching URLs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUrls();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (deleteTimeoutRef.current) clearTimeout(deleteTimeoutRef.current);
    };
  }, []);

  const handleCopy = async (id: string, slug: string) => {
    try {
      await navigator.clipboard.writeText(shortenedUrl(slug));
      setCopiedId(id);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy URL:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      if (deleteTimeoutRef.current) clearTimeout(deleteTimeoutRef.current);
      deleteTimeoutRef.current = setTimeout(() => {
        setConfirmDeleteId(null);
      }, 3000);
      return;
    }

    if (deleteTimeoutRef.current) clearTimeout(deleteTimeoutRef.current);
    setConfirmDeleteId(null);
    setDeletingId(id);

    try {
      const response = await fetch(`/api/urls/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        console.error("Failed to delete URL:", response.status);
        return;
      }

      setUrls((prev) => prev.filter((url) => url.id !== id));
    } catch (error) {
      console.error("Error deleting URL:", error);
    } finally {
      setDeletingId(null);
    }
  };

  const SKELETON_ROWS = ["░░░░░░░░░░░░░░░░", "░░░░░░░░", "░░░░░░░░░░░░"];

  if (isLoading) {
    return (
      <div className="flex flex-col w-full max-w-xl gap-2">
        <h2 className="text-zinc-300 text-xl">recents</h2>
        <ul className="space-y-2 animate-pulse">
          {SKELETON_ROWS.map((placeholder, i) => (
            <li key={i} className="min-w-0">
              <Divider variant="tapered" />
              <div className="flex flex-col justify-between gap-3">
                <span className="min-w-0 truncate text-zinc-400">
                  {placeholder}
                </span>
                <div className="flex shrink-0 items-center gap-3 whitespace-nowrap justify-end">
                  <span className="text-zinc-300 transition-colors underline">
                    copy
                  </span>
                  <span className="text-zinc-600">|</span>
                  <span className="text-zinc-400">░░ visits</span>
                  <span className="text-zinc-600">|</span>
                  <span className="text-red-400">delete</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (urls.length === 0) {
    return (
      <div className="flex flex-col w-full max-w-xl gap-2">
        <h2 className="text-zinc-300 text-xl">recents</h2>
        <ul className="space-y-2">
          <li className="min-w-0">
            <Divider variant="tapered" />
            <div className="flex items-center">
              <span className="min-w-0 truncate text-zinc-400">
                shorten a url to get started!
              </span>
            </div>
          </li>
        </ul>
      </div>
    );
  }

  function LineDivider() {
    return <span className="text-zinc-600">|</span>;
  }

  return (
    <div className="flex flex-col w-full max-w-xl gap-2">
      <h2 className="text-zinc-300 text-xl">recents</h2>
      <ul className="space-y-2">
        {urls.map((url) => {
          const expired = isExpired(url.expiresAt);
          const expiryLabel = formatExpiry(url.expiresAt);
          return (
            <li key={url.id} className="min-w-0">
              <Divider variant="tapered" />
              <div className="flex flex-col gap-3 group">
                <a
                  href={url.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`min-w-0 truncate ${expired ? "text-zinc-600 line-through" : "text-zinc-300 hover:text-zinc-100"}`}
                >
                  <span className="group-hover:hidden">{url.originalUrl}</span>
                  <span className="hidden group-hover:inline">
                    {shortenedUrl(url.slug)}
                  </span>
                  {url.isProtected && (
                    <span className="ml-2 text-zinc-400">(&#x1F512;)</span>
                  )}
                </a>
                <div className="flex shrink-0 items-center gap-3 whitespace-nowrap justify-end">
                  <button
                    onClick={() => handleCopy(url.id, url.slug)}
                    className={`text-zinc-300 transition-colors ${
                      copiedId === url.id
                        ? "cursor-default"
                        : "cursor-pointer underline hover:text-zinc-100"
                    }`}
                  >
                    {copiedId === url.id ? "copied!" : "copy"}
                  </button>
                  {expiryLabel && (
                    <>
                      <LineDivider />
                      <span
                        className={
                          expired ? "text-red-400/80" : "text-zinc-400"
                        }
                      >
                        {expiryLabel}
                      </span>
                    </>
                  )}
                  <LineDivider />
                  <span className="text-zinc-400">{url.visits} visits</span>
                  <LineDivider />
                  <button
                    onClick={() => handleDelete(url.id)}
                    disabled={deletingId === url.id}
                    aria-label={
                      confirmDeleteId === url.id
                        ? `Confirm delete /${url.slug}`
                        : `Delete /${url.slug}`
                    }
                    className={`text-red-400 hover:text-red-300 ${
                      deletingId === url.id
                        ? "cursor-default"
                        : "cursor-pointer"
                    }`}
                  >
                    {deletingId === url.id
                      ? "deleting..."
                      : confirmDeleteId === url.id
                        ? "sure?"
                        : "delete"}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
