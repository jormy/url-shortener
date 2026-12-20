"use client";
import { Ascii } from "@/components/ascii/ascii";
import field from "./rings";
import plasma from "./plasma";

export default function SeaCard() {
  return (
    <div className="fixed inset-0 z-0 overflow-clip pointer-events-none">
      <Ascii piece={plasma} className="w-full h-full object-cover" />
    </div>
  );
}
