"use client";

import Link from "next/link";
import NotFoundBackground from "@/components/NotFoundBackground";
import { Ascii } from "@/components/ascii/ascii";
import { banner } from "@/components/ascii/banner";
import { panel } from "@/components/ascii/kit";

export default function NotFound() {
  const frame = panel(undefined, { style: "ascii", cols: 50, rows: 14 });
  return (
    <div className="flex flex-col flex-1 items-center justify-center font-mono bg-black">
      <NotFoundBackground />
      <main className="flex flex-1 w-full justify-center flex-col items-center z-10">
        <div className="flex relative flex-col items-center bg-black/80 p-4  border border-zinc-800">
          <Ascii
            piece={frame}
            className="select-none text-zinc-400 transition-colors group-focus-within:text-zinc-200"
          />
          <div className="absolute inset-y-[20%] flex-1 space-y-3 items-center justify-center">
            <Ascii
              piece={banner("404", {
                font: "bold",
                shadow: "rounded",
                name: "404",
              })}
            />
            <Link
              href="/"
              className="text-zinc-300 cursor-pointer hover:text-zinc-100 text-xl justify-center flex transition-colors underline"
            >
              go back home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
