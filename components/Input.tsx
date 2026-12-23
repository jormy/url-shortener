"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Ascii } from "@/components/ascii/ascii";
import { panel } from "@/components/ascii/kit";
import {
  generateWordSlug,
  isValidHttpUrl,
  normalizeSlug,
  SlugMode,
  validateCustomSlug,
} from "@/lib/slugs";
import { EXPIRY_OPTIONS, type ExpiryOption } from "@/lib/expiry";

interface InputProps {
  handleUrlShortened: () => void;
}

const DEFAULT_COLS = 55;
const MIN_COLS = 12;
const MAX_COLS = 320;
const buttonFrame = panel(undefined, { style: "double", cols: 6, rows: 4 });
const DISPLAY_HOST =
  process.env.NEXT_PUBLIC_BASE_URL ??
  "go.jorm.lol".replace(/^https?:\/\//, "").replace(/\/$/, "");

export default function Input({ handleUrlShortened }: InputProps) {
  const [url, setUrl] = useState<string>("");
  const [mode, setMode] = useState<SlugMode>("random");
  const [expiry, setExpiry] = useState<ExpiryOption>("never");
  const [wordSlug, setWordSlug] = useState<string>("");
  const [customSlug, setCustomSlug] = useState<string>("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [cols, setCols] = useState(DEFAULT_COLS);
  const boxRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const probe = probeRef.current;
    if (!box || !probe) return;

    let cancelled = false;
    const update = () => {
      if (cancelled) return;
      const charWidth = probe.getBoundingClientRect().width / 10;
      if (!charWidth) return;
      const next = Math.min(
        MAX_COLS,
        Math.max(MIN_COLS, Math.floor((box.clientWidth - 1) / charWidth)),
      );
      setCols((prev) => (prev === next ? prev : next));
    };

    const ro = new ResizeObserver(update);
    ro.observe(box);
    update();
    document.fonts?.ready.then(update);

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  const inputFrame = useMemo(
    () => panel(undefined, { style: "ascii", cols, rows: 4 }),
    [cols],
  );

  const hasValidUrl = isValidHttpUrl(url);
  const customValidation = useMemo(
    () =>
      mode === "custom" && customSlug ? validateCustomSlug(customSlug) : null,
    [mode, customSlug],
  );

  const activeError =
    serverError ??
    (customValidation && !customValidation.ok ? customValidation.error : null);

  const handleModeChange = (nextMode: SlugMode) => {
    setMode(nextMode);
    setServerError(null);
    if (nextMode === "words" && !wordSlug) {
      setWordSlug(generateWordSlug());
    }
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setServerError(null);

    if (!hasValidUrl) {
      setServerError("please enter a valid http(s) url");
      return;
    }

    if (mode === "custom") {
      const check = validateCustomSlug(customSlug);
      if (!check.ok) {
        setServerError(check.error);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: url.trim(),
          mode,
          customSlug:
            mode === "custom"
              ? normalizeSlug(customSlug)
              : mode === "words"
                ? wordSlug
                : undefined,
          expiresIn: expiry,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setServerError(data?.error || "failed to shorten url");
        return;
      }

      setUrl("");
      setCustomSlug("");
      setServerError(null);
      setWordSlug("");
      setMode("random");
      setExpiry("never");
      handleUrlShortened();
    } catch (error) {
      console.error("Error shortening URL:", error);
      setServerError("something went wrong, please try again");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-xl flex-col gap-3 font-mono text-base leading-none"
    >
      <div className="relative flex w-full items-center gap-2">
        <span
          ref={probeRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute whitespace-pre"
        >
          0000000000
        </span>
        <div ref={boxRef} className="flex min-w-0 flex-1 overflow-hidden">
          <div className="group relative">
            <Ascii
              piece={inputFrame}
              className="select-none text-zinc-400 transition-colors group-focus-within:text-zinc-200"
            />
            <input
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (serverError) setServerError(null);
              }}
              type="url"
              placeholder="paste a url to shorten..."
              aria-label="URL to shorten"
              className="absolute inset-y-0 left-[2ch] right-[2ch] bg-transparent text-zinc-100 placeholder:text-zinc-500 outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          aria-label="Shorten URL"
          className="group relative shrink-0 cursor-pointer text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:text-zinc-100 focus-visible:outline-none disabled:cursor-default disabled:opacity-50"
        >
          <Ascii piece={buttonFrame} className="select-none" />
          <span className="absolute inset-0 flex items-center justify-center text-zinc-200 transition-transform group-hover:translate-x-0.5 group-hover:text-white group-focus-visible:text-white">
            {isSubmitting ? "..." : "->"}
          </span>
        </button>
      </div>

      {hasValidUrl && (
        <div className="flex flex-col gap-2 px-1 text-sm text-zinc-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-zinc-500">slug:</span>
            {(["random", "words", "custom"] as const).map((option, i) => (
              <span key={option} className="flex items-center gap-2">
                {i > 0 && <span className="text-zinc-700">/</span>}
                <button
                  type="button"
                  onClick={() => handleModeChange(option)}
                  className={`cursor-pointer transition-colors ${
                    mode === option
                      ? "text-zinc-100 underline"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {option}
                </button>
              </span>
            ))}
          </div>

          {mode === "words" && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-zinc-400">
                {DISPLAY_HOST}/<span className="text-zinc-100">{wordSlug}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setWordSlug(generateWordSlug());
                  setServerError(null);
                }}
                className="cursor-pointer text-zinc-400 underline transition-colors hover:text-zinc-100"
              >
                reroll
              </button>
            </div>
          )}

          {mode === "custom" && (
            <label className="flex items-center gap-0.5">
              <span className="shrink-0 text-zinc-500">{DISPLAY_HOST}/</span>
              <input
                type="text"
                value={customSlug}
                onChange={(e) => {
                  setCustomSlug(e.target.value.toLowerCase());
                  if (serverError) setServerError(null);
                }}
                placeholder="my-link"
                aria-label="Custom slug"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={32}
                className="min-w-0 flex-1 border-b border-zinc-700 bg-transparent pb-0.5 text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-zinc-300"
              />
            </label>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-zinc-500 pt-2 text-sm text-zinc-400">
            <span className="text-zinc-500">expires:</span>
            {EXPIRY_OPTIONS.map((option, i) => (
              <span key={option.value} className="flex items-center gap-2">
                {i > 0 && <span>/</span>}
                <button
                  type="button"
                  onClick={() => setExpiry(option.value)}
                  className={`cursor-pointer transition-colors ${
                    expiry === option.value
                      ? "text-zinc-100 underline"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {option.label}
                </button>
              </span>
            ))}
          </div>

          {activeError && <p className="text-red-400">{activeError}</p>}
        </div>
      )}
    </form>
  );
}
