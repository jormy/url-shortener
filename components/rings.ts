import { TAU, field } from "@/components/ascii/kit";

export default field(
  {
    cols: 180,
    rows: 64,
    ramp: " .·:-=",
    colors: ["#0d0d0f", "#18181b", "#27272a", "#3f3f46"],
    ground: "#000000",
    range: [-1, 1],
    gamma: 1.4,
    dither: true,
    period: 2,
  },
  (x, y, t, at) => Math.cos(at.r * 16 - TAU * at.phase),
);
