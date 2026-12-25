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
import { ScrambleText } from "@/components/ScrambleText";

interface InputProps {
  handleUrlShortened: () => void;
}

const DEFAULT_COLS = 55;
const MIN_COLS = 12;
const MAX_COLS = 320;
const buttonFrame = panel(undefined, { style: "double", cols: 6, rows: 4 });
const BASE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL ?? "https://go.jorm.lol"
).replace(/\/$/, "");
const DISPLAY_HOST = BASE_URL.replace(/^https?:\/\//, "");

export default function Input({ handleUrlShortened }: InputProps) {
  const [url, setUrl] = useState<string>("");
  const [mode, setMode] = useState<SlugMode>("random");
  const [expiry, setExpiry] = useState<ExpiryOption>("never");
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [wordSlug, setWordSlug] = useState<string>("");
  const [customSlug, setCustomSlug] = useState<string>("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [created, setCreated] = useState<{
    slug: string;
    originalUrl: string;
  } | null>(null);
  const [copiedCreated, setCopiedCreated] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  });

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
    (hasValidUrl && customValidation && !customValidation.ok
      ? customValidation.error
      : null);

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

    if (!url.trim()) {
      setServerError("please enter a valid http(s) url");
      return;
    }

    if (!hasValidUrl) {
      const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(url.trim());
      setServerError(
        !hasScheme && isValidHttpUrl(`https://${url.trim()}`)
          ? "include http(s):// in your url"
          : "please enter a valid http(s) url",
      );
      return;
    }

    if (mode === "custom") {
      const check = validateCustomSlug(customSlug);
      if (!check.ok) {
        setServerError(check.error);
        return;
      }
    }

    if (usePassword) {
      if (password.trim().length === 0) {
        setServerError("please enter a password");
        return;
      }
      if (password.length < 4) {
        setServerError("password must be at least 4 characters long");
        return;
      }
      if (password.length > 128) {
        setServerError("password must be 128 characters or less");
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
          password: usePassword ? password : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setServerError(data?.error || "failed to shorten url");
        return;
      }

      const submittedUrl = url.trim();

      setCreated(
        typeof data?.slug === "string"
          ? { slug: data.slug, originalUrl: submittedUrl }
          : null,
      );
      setCopiedCreated(false);

      setUrl("");
      setCustomSlug("");
      setServerError(null);
      setWordSlug("");
      setMode("random");
      setExpiry("never");
      setUsePassword(false);
      setPassword("");
      setShowPassword(false);
      handleUrlShortened();
    } catch (error) {
      console.error("Error shortening URL:", error);
      setServerError("something went wrong, please try again");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCreated = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(`${BASE_URL}/${created.slug}`);
      setCopiedCreated(true);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopiedCreated(false), 2000);
    } catch (error) {
      console.error("Failed to copy URL:", error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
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
                if (created) setCreated(null);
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

      {created && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm"
        >
          <a
            href={`${BASE_URL}/${created.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 underline min-w-0 truncate"
          >
            <ScrambleText
              text={`${BASE_URL}/${created.slug}`}
              key={created.slug}
              from={created.originalUrl}
              delay={0.5}
            />
          </a>
          <div className=" flex shrink-0 items-center gap-3 whitespace-nowrap">
            <button
              type="button"
              onClick={handleCopyCreated}
              className={`transition-colors ${
                copiedCreated
                  ? "cursor-default text-zinc-300"
                  : "cursor-pointer text-zinc-300 underline hover:text-white"
              }`}
            >
              {copiedCreated ? "copied!" : "copy"}
            </button>
            <button
              type="button"
              onClick={() => {
                setCreated(null);
                setCopiedCreated(false);
              }}
              aria-label="Dismiss created link"
              className="cursor-pointer text-zinc-300 border px-1 border-zinc-500 hover:text-white"
            >
              x
            </button>
          </div>
        </div>
      )}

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

          <div className="flex flex-wrap items-center gap-2 border-t border-zinc-500 pt-2 text-sm text-zinc-400">
            <span className="text-zinc-500">password:</span>
            {([false, true] as const).map((enabled, i) => (
              <span key={String(enabled)} className="flex items-center gap-2">
                {i > 0 && <span className="text-zinc-700">/</span>}
                <button
                  type="button"
                  onClick={() => {
                    setUsePassword(enabled);
                    if (!enabled) {
                      setPassword("");
                      setShowPassword(false);
                    }
                    if (serverError) setServerError(null);
                  }}
                  className={`cursor-pointer transition-colors ${usePassword === enabled ? "text-zinc-100 underline" : "text-zinc-500 hover:text-zinc-300"}`}
                >
                  {enabled ? "on" : "off"}
                </button>
              </span>
            ))}
          </div>

          {usePassword && (
            <div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (serverError) setServerError(null);
                }}
                placeholder="enter password"
                aria-label="password input"
                autoComplete="new-password"
                maxLength={128}
                className="min-w-0 flex-1 bg-transparent text-zinc-100 placeholder:text-zinc-600 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="shrink-0 cursor-pointer text-xs text-zinc-500 transition-colors hover:text-zinc-300"
              >
                {showPassword ? "hide" : "show"}
              </button>
            </div>
          )}
        </div>
      )}

      {activeError && <p className="text-red-400">{activeError}</p>}
    </form>
  );
}
