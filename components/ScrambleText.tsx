"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FPS, scrambleOnce } from "@/components/ascii/pieces/scramble";

interface ScrambleTextProps {
  text: string;
  from?: string;
  delay?: number;
  className?: string;
}

export function ScrambleText({
  text,
  from,
  delay = 0,
  className = "",
}: ScrambleTextProps) {
  const [initialText] = useState(() => from ?? text);
  const textRef = useRef<HTMLSpanElement>(null);
  const currentTextRef = useRef(initialText);

  useEffect(() => {
    const el = textRef.current;
    if (!el || currentTextRef.current === text) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      currentTextRef.current = text;
      return;
    }

    const { duration, frame } = scrambleOnce(currentTextRef.current, text);
    if (duration === 0) {
      el.textContent = text;
      currentTextRef.current = text;
      return;
    }

    let timeoutId: number | undefined;
    let intervalId: number | undefined;

    const start = () => {
      const startTime = performance.now();
      intervalId = window.setInterval(() => {
        const elapsed = (performance.now() - startTime) / 1000;
        const next = frame(elapsed);
        el.textContent = next;
        currentTextRef.current = next;

        if (elapsed >= duration) {
          el.textContent = text;
          currentTextRef.current = text;
          window.clearInterval(intervalId);
        }
      }, 1000 / FPS);
    };

    if (delay > 0) {
      timeoutId = window.setTimeout(start, delay * 1000);
    } else {
      start();
    }

    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [text, delay]);

  return (
    <span className={`inline-block font-mono whitespace-pre-wrap ${className}`}>
      <span ref={textRef} aria-hidden="true">
        {initialText}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
