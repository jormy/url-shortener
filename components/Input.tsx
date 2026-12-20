"use client";

import { Ascii } from "@/components/ascii/ascii";
import { panel } from "@/components/ascii/kit";

const frame = panel(undefined, { style: "double", cols: 60, rows: 4 });

export default function Input() {
  return (
    <div className="group relative inline-block font-mono text-base leading-none">
      <Ascii
        piece={frame}
        className="select-none text-zinc-400 transition-colors group-focus-within:text-zinc-200"
      />
      <input
        type="url"
        placeholder="paste a url to shorten..."
        aria-label="URL to shorten"
        className="absolute inset-y-0 left-[2ch] right-[2ch] bg-transparent text-zinc-100 placeholder:text-zinc-500 outline-none"
      />
    </div>
  );
}
