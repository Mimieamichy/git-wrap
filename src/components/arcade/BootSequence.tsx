"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

interface BootSequenceProps {
  username: string;
  isDataReady?: boolean;
  onComplete: () => void;
}

const BOOT_LINES = [
  "> booting github_wrap_os v2.0...",
  "> mounting contribution_calendar [OK]",
  "> scanning public repositories [OK]",
  "> calculating xp_table & streaks [OK]",
  "> loading stage_01...",
];

/**
 * Loading screen styled as a terminal boot sequence.
 */
export function BootSequence({
  username,
  isDataReady = true,
  onComplete,
}: BootSequenceProps) {
  const prefersReduced = useReducedMotion();
  const [visibleLines, setVisibleLines] = useState(
    prefersReduced ? BOOT_LINES.length : 1,
  );
  const [minDelayDone, setMinDelayDone] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      const doneTimer = window.setTimeout(() => setMinDelayDone(true), 350);
      return () => window.clearTimeout(doneTimer);
    }

    const stepTimer = window.setInterval(() => {
      setVisibleLines((prev) => {
        if (prev >= BOOT_LINES.length) {
          window.clearInterval(stepTimer);
          return prev;
        }
        return prev + 1;
      });
    }, 240);

    const doneTimer = window.setTimeout(() => setMinDelayDone(true), 1450);

    return () => {
      window.clearInterval(stepTimer);
      window.clearTimeout(doneTimer);
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (minDelayDone && isDataReady) {
      onComplete();
    }
  }, [minDelayDone, isDataReady, onComplete]);

  const progress = Math.round((visibleLines / BOOT_LINES.length) * 100);

  return (
    <div className="flex flex-1 flex-col justify-between p-6">
      <div className="flex items-center justify-between text-sm text-arcade-muted">
        <span>&gt; TERMINAL BOOT</span>
      </div>

      <div className="pixel-border bg-arcade-panel p-4">
        <p className="mb-3 text-sm text-arcade-amber">
          PLAYER: @{username}
        </p>

        <ul className="space-y-2 text-sm text-arcade-text">
          {BOOT_LINES.slice(0, visibleLines).map((line) => (
            <li key={line} className="leading-relaxed">
              <span className="text-arcade-green">{line}</span>
            </li>
          ))}
        </ul>

        {/* Blocky loading bar */}
        <div className="mt-5">
          <div className="mb-1 flex justify-between text-sm text-arcade-muted">
            <span>{isDataReady ? "LOADING" : "FETCHING GITHUB DATA..."}</span>
            <span className="text-arcade-green">{progress}%</span>
          </div>
          <div className="h-4 w-full border-2 border-arcade-green bg-arcade-bg p-0.5">
            <div
              className="h-full bg-arcade-green transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {isDataReady ? (
        <button
          type="button"
          onClick={onComplete}
          className="self-end text-sm text-arcade-cyan underline underline-offset-4 hover:text-arcade-text"
        >
          SKIP BOOT &gt;&gt;
        </button>
      ) : (
        <span className="self-end text-sm text-arcade-muted">
          AWAITING SERVER...
        </span>
      )}
    </div>
  );
}
