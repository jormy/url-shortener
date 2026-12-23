"use client";

import Background from "@/components/Background";
import Header from "@/components/Header";
import Input from "@/components/Input";
import UrlList from "@/components/UrlList";
import { useState } from "react";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const handleUrlShortened = () => {
    setRefreshKey((prevKey) => prevKey + 1);
    setIsOpen(true);
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center font-mono bg-black">
      <Background />
      <main className="flex flex-1 w-full flex-col items-center py-16 px-4 sm:py-32 sm:px-16 z-10 gap-5">
        <Header />
        <h1 className="h-full font-mono text-xl text-zinc-300">
          a url shortener by jorm
        </h1>
        <Input handleUrlShortened={handleUrlShortened} />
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
              <UrlList key={refreshKey} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
