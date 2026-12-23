"use client";

import { useSyncExternalStore } from "react";
import { Ascii } from "@/components/ascii/ascii";
import * as winterNight from "@/components/ascii/pieces/winter-night";
import * as nightHighway from "@/components/ascii/pieces/night-highway";

const subscribe = () => () => {};

function itsTime(): boolean {
  const now = new Date();
  return now.getMonth() === 11 && now.getDate() >= 1 && now.getDate() <= 27;
}

export default function NotFoundBackground() {
  const showWinter = useSyncExternalStore<boolean | null>(
    subscribe,
    itsTime,
    () => null,
  );

  return (
    <div className="fixed inset-0 z-0 overflow-clip pointer-events-none">
      {showWinter !== null && (
        <Ascii piece={winterNight} className="w-full h-full object-cover" />
      )}
      <Ascii piece={nightHighway} className="w-full h-full object-cover" />
    </div>
  );
}
