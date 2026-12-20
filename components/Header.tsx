"use client";

import { Ascii } from "@/components/ascii/ascii";
import { banner } from "@/components/ascii/banner";

export default function Header() {
  return <Ascii piece={banner("go", { font: "block" })} />;
}
