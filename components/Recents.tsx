"use client";

import { useState } from "react";
import UrlList from "./UrlList";

export default function Recents() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-2 mt-5">
      {!isOpen ? (
        <button
          className="text-zinc-400 cursor-pointer hover:text-zinc-100 transition-colors underline"
          onClick={() => setIsOpen(true)}
        >
          show recents
        </button>
      ) : (
        <>
          <button
            className="text-zinc-400 cursor-pointer hover:text-zinc-100 transition-colors underline"
            onClick={() => setIsOpen(false)}
          >
            hide recents
          </button>
          <UrlList />
        </>
      )}
    </div>
  );
}
