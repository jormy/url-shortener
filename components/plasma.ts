import { plasma } from "@/components/ascii/kit";

const piece = plasma({
  cols: 180,
  rows: 64,
  ramp: "  .·:-=",
  palette: ["#0d0d0f", "#18181b", "#27272a", "#3f3f46"],
  scale: "small",
  dither: true,
});

export default {
  ...piece,
  meta: { ...piece.meta, ground: "#000000" },
};
