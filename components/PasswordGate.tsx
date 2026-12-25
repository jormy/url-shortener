"use client";

import { useState } from "react";
import { Ascii } from "./ascii/ascii";
import { panel } from "@/components/ascii/kit";
import { mergeQueryParams } from "@/lib/slugs";

interface PasswordGateProps {
  slug: string;
}

export default function PasswordGate({ slug }: PasswordGateProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || !password) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ slug, password }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error || "failed to unlock link. please try again.");
        setIsSubmitting(false);
        return;
      }

      if (
        typeof data?.targetUrl === "string" &&
        /^https?:\/\//i.test(data.targetUrl)
      ) {
        const nextUrl = mergeQueryParams(
          data.targetUrl,
          new URLSearchParams(window.location.search),
        );
        window.location.assign(nextUrl);
        return;
      }

      setError("invalid redirect target");
      setIsSubmitting(false);
    } catch (error) {
      console.error("Error unlocking link:", error);
      setError("An unexpected error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "";

  const inputFrame = panel(undefined, { style: "ascii", cols: 39, rows: 3 });
  const buttonFrame = panel(undefined, { style: "double", cols: 6, rows: 3 });

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-sm flex-col items-center gap-4 text-sm"
    >
      <p className="text-zinc-400 text-center">
        {BASE_URL}/{slug} <br /> is password protected
      </p>
      <div className="relative flex w-full items-center gap-2">
        <div className="flex min-w-0 flex-1 overflow-hidden">
          <div className="group relative">
            <Ascii
              piece={inputFrame}
              className="select-none text-zinc-400 transition-colors group-focus-within:text-zinc-200"
            />
            <input
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              type={showPassword ? "text" : "password"}
              placeholder="enter password..."
              aria-label="password input"
              autoComplete="current-password"
              autoFocus
              className="absolute inset-y-0 left-[2ch] right-[2ch] bg-transparent text-zinc-100 placeholder:text-zinc-500 outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center px-4 text-zinc-400 transition-colors hover:text-zinc-200 focus-visible:text-zinc-200 focus-visible:outline-none cursor-pointer"
            >
              {showPassword ? "hide" : "show"}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={isSubmitting || !password}
          className="group relative shrink-0 cursor-pointer text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:text-zinc-100 focus-visible:outline-none disabled:cursor-default disabled:opacity-50"
        >
          <Ascii piece={buttonFrame} className="select-none" />
          <span className="absolute inset-0 flex items-center justify-center text-zinc-200 transition-transform group-hover:translate-x-0.5 group-hover:text-white group-focus-visible:text-white">
            {isSubmitting ? "..." : "->"}
          </span>
        </button>
      </div>

      {error && <p className="text-red-400">{error}</p>}
    </form>
  );
}
