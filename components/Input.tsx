"use client";

import { useState } from "react";
import { Ascii } from "@/components/ascii/ascii";
import { panel } from "@/components/ascii/kit";

const inputFrame = panel(undefined, { style: "ascii", cols: 55, rows: 4 });
const buttonFrame = panel(undefined, { style: "double", cols: 6, rows: 4 });

export default function Input() {
  const [url, setUrl] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submitted URL:", url);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 font-mono text-base leading-none"
    >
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
      <button
        type="submit"
        aria-label="Shorten URL"
        className="group relative cursor-pointer text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:text-zinc-100 focus-visible:outline-none"
      >
        <Ascii piece={buttonFrame} className="select-none" />
        <span className="absolute inset-0 flex items-center justify-center text-zinc-200 transition-transform group-hover:translate-x-0.5 group-hover:text-white group-focus-visible:text-white">
          -&gt;
        </span>
      </button>
    </form>
  );
}
