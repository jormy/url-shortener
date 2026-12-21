"use client";

import { useEffect, useRef, useState } from "react";

// Divider patterns adapted from ascii.rest/dividers
const rep = (unit: string, n: number) =>
  unit.repeat(Math.max(0, Math.ceil(n / unit.length))).slice(0, Math.max(0, n));

const FLIP: Record<string, string> = {
  "<": ">",
  ">": "<",
  "╱": "╲",
  "╲": "╱",
  "╶": "╴",
  "╴": "╶",
  "╡": "╞",
  "╞": "╡",
};

const mirror = (s: string) =>
  [...s]
    .reverse()
    .map((c) => FLIP[c] || c)
    .join("");

const sym = (half: string, mid = "") => half + mid + mirror(half);

const around = (mid: string, fill: string, n: number) => {
  const side = Math.floor((n - [...mid].length) / 2);
  return sym(
    rep(fill, side),
    [...mid].length + 2 * side < n ? fill + mid : mid,
  );
};

const tapered = (n: number) => {
  const h = Math.floor(n / 2);
  if (h < 12) return rep("─", n);
  const run = h - 8;
  const thin = Math.ceil(run * 0.45);
  return sym(
    "· · ─ ─ " + rep("─", thin) + rep("━", run - thin),
    n % 2 ? "━" : "",
  );
};

const odd = (n: number) => n - (n % 2 ? 0 : 1);

const DIVIDERS = {
  line: (w: number) => rep("─", w),
  double: (w: number) => rep("═", w),
  dots: (w: number) => rep("· ", odd(w)),
  short: (w: number, part: (f: number) => number) => rep("━", odd(part(0.25))),
  tapered: (w: number) => tapered(w),
  ornament: (w: number) => around(" · ° · ", "─", w),
  stars: () => "*     *     *",
  centered: (_w: number, part: (f: number) => number) =>
    sym("╶" + rep("─", (odd(part(0.5)) - 5) / 2) + " ", "°"),
  doubleOrnament: (_w: number, part: (f: number) => number) =>
    around("╡ ° ╞", "═", odd(part(0.7))),
  chain: (_w: number, part: (f: number) => number) =>
    sym(rep("─<>", Math.floor((part(0.73) - 1) / 6) * 3), "─"),
  wave: (_w: number, part: (f: number) => number) =>
    rep("╱╲", part(0.55) - (part(0.55) % 2)),
  scallop: (_w: number, part: (f: number) => number) =>
    rep("_.·°·.", Math.floor((part(0.73) - 1) / 6) * 6) + "_",
} as const;

export type DividerVariant = keyof typeof DIVIDERS;

export interface DividerProps {
  variant?: DividerVariant;
  width?: number;
  className?: string;
}

export default function Divider({
  variant = "tapered",
  width,
  className = "",
}: DividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [measured, setMeasured] = useState(60);

  useEffect(() => {
    if (width !== undefined) return;
    const el = ref.current;
    const probe = probeRef.current;
    if (!el || !probe) return;

    let cancelled = false;
    const update = () => {
      if (cancelled) return;
      const charWidth = probe.getBoundingClientRect().width / 10;
      if (!charWidth) return;
      const next = Math.max(13, Math.floor((el.clientWidth - 1) / charWidth));
      setMeasured((prev) => (prev === next ? prev : next));
    };

    const ro = new ResizeObserver(update);
    ro.observe(el);
    update();
    document.fonts?.ready.then(update);

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [width]);

  const W = Math.max(13, Math.floor(width ?? measured));
  const part = (f: number) => Math.max(5, Math.round(W * f));
  const line = DIVIDERS[variant](W, part);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`relative w-full font-mono text-zinc-500 text-center whitespace-nowrap overflow-hidden select-none ${className}`}
    >
      <span
        ref={probeRef}
        className="pointer-events-none invisible absolute whitespace-pre"
      >
        0000000000
      </span>
      {line}
    </div>
  );
}
