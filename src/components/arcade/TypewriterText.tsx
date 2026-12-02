"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

interface TypewriterTextProps {
  text: string;
  speedMs?: number;
  className?: string;
}

/**
 * Terminal typewriter text that respects `prefers-reduced-motion`
 * by rendering the full string immediately when reduced motion is enabled.
 */
export function TypewriterText({
  text,
  speedMs = 22,
  className = "",
}: TypewriterTextProps) {
  const prefersReduced = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState(
    prefersReduced ? text.length : 0,
  );

  useEffect(() => {
    if (prefersReduced) {
      setVisibleCount(text.length);
      return;
    }

    setVisibleCount(0);
    if (text.length === 0) return;

    const timer = window.setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= text.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [text, speedMs, prefersReduced]);

  return (
    <span className={className}>
      {prefersReduced ? text : text.slice(0, visibleCount)}
      {!prefersReduced && visibleCount < text.length && (
        <span aria-hidden="true" className="ml-0.5 inline-block bg-arcade-green px-1 text-arcade-bg">
          _
        </span>
      )}
    </span>
  );
}
