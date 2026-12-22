"use client";

import Divider from "@/components/Divider";
import { useState, useEffect } from "react";

type Url = {
  id: string;
  originalUrl: string;
  shortCode: string;
  visits: number;
};

export default function UrlList() {
  const [urls, setUrls] = useState<Url[]>([]);

  const shortenedUrl = (shortCode: string) =>
    `https://go.jorm.lol/${shortCode}`;

  const fetchUrls = async () => {
    try {
      const response = await fetch("/api/urls");
      const data = await response.json();
      setUrls(data);
    } catch (error) {
      console.error("Error fetching URLs:", error);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  return (
    <div className="flex flex-col w-full max-w-xl gap-2">
      <h2 className="text-zinc-300 text-xl">recents</h2>
      <ul className="space-y-2">
        {urls.map((url) => (
          <li key={url.id} className="min-w-0">
            <Divider variant="tapered" />
            <div className="flex items-center justify-between gap-3">
              <a
                href={url.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 truncate text-zinc-400 hover:text-zinc-100"
              >
                {url.originalUrl}
              </a>
              <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
                <button
                  onClick={() =>
                    navigator.clipboard.writeText(shortenedUrl(url.shortCode))
                  }
                  className="text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer underline"
                >
                  copy
                </button>
                <span className="text-zinc-600">|</span>
                <span className="text-zinc-400">{url.visits} visits</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
