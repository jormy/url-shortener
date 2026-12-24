/*
 * adapted from scramble from ascii.rest
 */
const GLYPHS = "!<>-_\\/[]{}=+*^?#%&$@0123456789abcdefxyz";
const OUT = 0.022; // seconds between columns breaking up
const IN = 0.05; // seconds between columns settling
const LEAD = 0.32; // seconds of pure noise before the first column settles

export const FPS = 20;

function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface ScrambleTransition {
  /** Total animation length in seconds */
  duration: number;
  /** Returns the displayed string at elapsed time t (seconds) */
  frame: (t: number) => string;
}

export function scrambleOnce(from: string, to: string): ScrambleTransition {
  if (from === to) {
    return { duration: 0, frame: () => to };
  }

  const aChars = Array.from(from);
  const bChars = Array.from(to);
  const len = Math.max(aChars.length, bChars.length);
  const rand = mulberry32(77);

  const out: number[] = [];
  const settle: number[] = [];
  for (let c = 0; c < len; c++) {
    out.push(c * OUT + rand() * 0.06);
    settle.push(LEAD + c * IN + rand() * 0.14);
  }
  const duration = Math.max(LEAD, ...settle);

  return {
    duration,
    frame: (t: number) => {
      if (t <= 0) return from;
      if (t >= duration) return to;

      const tick = Math.floor(t * FPS);
      const line = new Array<string>(len);
      for (let c = 0; c < len; c++) {
        const a = aChars[c] ?? " ";
        const b = bChars[c] ?? " ";
        if (t < out[c]) line[c] = a;
        else if (t >= settle[c]) line[c] = b;
        else if (a === " " && b === " " && t < out[c] + 0.12) line[c] = " ";
        else {
          let h = Math.imul(c ^ Math.imul(tick, 0x27d4eb2d), 0x9e3779b1);
          h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
          line[c] = GLYPHS[((h ^ (h >>> 13)) >>> 0) % GLYPHS.length];
        }
      }
      return line.join("");
    },
  };
}
