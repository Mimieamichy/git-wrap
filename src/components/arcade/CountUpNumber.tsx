"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

interface CountUpNumberProps {
  target: number;
  durationMs?: number;
  className?: string;
}

/**
 * Stepped arcade score count-up. Renders target immediately under
 * `prefers-reduced-motion`.
 */
export function CountUpNumber({
  target,
  durationMs = 850,
  className = "",
}: CountUpNumberProps) {
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (prefersReduced || target <= 0) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      // Stepped easing for retro arcade feel
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, prefersReduced]);

  return <span className={className}>{value.toLocaleString("en-US")}</span>;
}
