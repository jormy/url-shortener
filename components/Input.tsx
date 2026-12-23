"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Ascii } from "@/components/ascii/ascii";
import { panel } from "@/components/ascii/kit";

interface InputProps {
  handleUrlShortened: () => void;
}

const DEFAULT_COLS = 55;
const MIN_COLS = 12;
const MAX_COLS = 320;
const buttonFrame = panel(undefined, { style: "double", cols: 6, rows: 4 });

export default function Input({ handleUrlShortened }: InputProps) {
  const [url, setUrl] = useState<string>("");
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

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = await fetch("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        console.error("Failed to shorten URL:", response.status);
        return;
      }

      await response.json();
      setUrl("");
      handleUrlShortened();
    } catch (error) {
      console.error("Error shortening URL:", error);
    } finally {
    }
    console.log("Submitted URL:", url);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex w-full max-w-xl items-center gap-2 font-mono text-base leading-none"
    >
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
            onChange={(e) => setUrl(e.target.value)}
            type="url"
            placeholder="paste a url to shorten..."
            aria-label="URL to shorten"
            className="absolute inset-y-0 left-[2ch] right-[2ch] bg-transparent text-zinc-100 placeholder:text-zinc-500 outline-none"
          />
        </div>
      </div>
      <button
        type="submit"
        aria-label="Shorten URL"
        className="group relative shrink-0 cursor-pointer text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:text-zinc-100 focus-visible:outline-none"
      >
        <Ascii piece={buttonFrame} className="select-none" />
        <span className="absolute inset-0 flex items-center justify-center text-zinc-200 transition-transform group-hover:translate-x-0.5 group-hover:text-white group-focus-visible:text-white">
          -&gt;
        </span>
      </button>
    </form>
  );
}
