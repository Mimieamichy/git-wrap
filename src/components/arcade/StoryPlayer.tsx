"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { STORY_CONFIG } from "@/config/game-rules";
import { retroSfx } from "@/lib/audio/retro-sfx";
import type { ComputedWrapStats, WrapTheme } from "@/types/github-wrap";
import {
  StageBonusRound,
  StageComboMeter,
  StageHighScore,
  StageLeaderboard,
  StagePlayerSelect,
} from "./stages/StagesPart1";
import {
  StageAchievements,
  StageCharacterClass,
  StageGameOver,
  StageInventory,
  StagePlayerStats,
} from "./stages/StagesPart2";

interface StoryPlayerProps {
  stats: ComputedWrapStats;
  theme: WrapTheme;
  isMuted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
  onExitToTitle: () => void;
}

const TOTAL_STAGES = STORY_CONFIG.stageCount;
const ANIMATION_SETTLE_MS = 850;

export function StoryPlayer({
  stats,
  theme,
  isMuted,
  onToggleTheme,
  onToggleMute,
  onExitToTitle,
}: StoryPlayerProps) {
  const prefersReduced = useReducedMotion();
  const [stageIndex, setStageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const holdTimerRef = useRef<number | null>(null);
  const didHoldRef = useRef(false);
  const pointerStartXRef = useRef(0);
  const pointerStartYRef = useRef(0);

  const isLastStage = stageIndex === TOTAL_STAGES - 1;

  const goNext = useCallback(() => {
    setStageIndex((prev) => (prev < TOTAL_STAGES - 1 ? prev + 1 : prev));
    setProgress(0);
  }, []);

  const goPrev = useCallback(() => {
    setStageIndex((prev) => (prev > 0 ? prev - 1 : prev));
    setProgress(0);
  }, []);

  const handleReplay = useCallback(() => {
    setStageIndex(0);
    setProgress(0);
    setIsPaused(false);
  }, []);

  // Keyboard navigation: ArrowLeft, ArrowRight, Space (pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  // Play stage-specific sound when entering a stage (if unmuted)
  useEffect(() => {
    if (stageIndex === 7 && stats.achievements.length > 0) {
      retroSfx.achievement(isMuted, theme);
    } else if (stageIndex === 9) {
      retroSfx.gameOver(isMuted, theme);
    } else if (stageIndex > 0) {
      retroSfx.stageAdvance(isMuted, theme);
    }
  }, [stageIndex, isMuted, theme, stats.achievements.length]);

  // Auto-advance every 6 seconds after stage animations finish
  useEffect(() => {
    setProgress(0);
    if (isPaused || isLastStage) return;

    const settleDelay = prefersReduced ? 150 : ANIMATION_SETTLE_MS;
    const totalAdvanceMs = STORY_CONFIG.autoAdvanceMs;
    let rafId = 0;
    let countdownStart = 0;

    const settleTimer = window.setTimeout(() => {
      countdownStart = performance.now();

      const tick = (now: number) => {
        const elapsed = now - countdownStart;
        const pct = Math.min(100, (elapsed / totalAdvanceMs) * 100);
        setProgress(pct);

        if (elapsed >= totalAdvanceMs) {
          goNext();
          return;
        }
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    }, settleDelay);

    return () => {
      window.clearTimeout(settleTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [stageIndex, isPaused, isLastStage, prefersReduced, goNext]);

  // Hold-to-pause + tap left/right navigation
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, a")) return;

    didHoldRef.current = false;
    pointerStartXRef.current = e.clientX;
    pointerStartYRef.current = e.clientY;

    holdTimerRef.current = window.setTimeout(() => {
      didHoldRef.current = true;
      setIsPaused(true);
    }, 180);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    const target = e.target as HTMLElement;
    if (target.closest("button, a")) return;

    if (didHoldRef.current) {
      setIsPaused(false);
      didHoldRef.current = false;
      return;
    }

    // Ignore scroll/drag gestures so vertical scrolling does not skip stages
    const movedX = Math.abs(e.clientX - pointerStartXRef.current);
    const movedY = Math.abs(e.clientY - pointerStartYRef.current);
    if (movedX > 10 || movedY > 10) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    if (relX < rect.width * 0.35) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handlePointerCancel = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (didHoldRef.current) {
      setIsPaused(false);
      didHoldRef.current = false;
    }
  };

  return (
    <div
      className="flex min-h-0 flex-1 cursor-pointer select-none flex-col justify-between p-5"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      {/* Top Segmented Progress Bar + Status */}
      <div>
        <div
          className="grid grid-cols-10 gap-1"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={TOTAL_STAGES}
          aria-valuenow={stageIndex + 1}
          aria-label={`Stage ${stageIndex + 1} of ${TOTAL_STAGES}`}
        >
          {Array.from({ length: TOTAL_STAGES }).map((_, idx) => {
            const fillWidth =
              idx < stageIndex
                ? 100
                : idx === stageIndex
                  ? isLastStage
                    ? 100
                    : progress
                  : 0;

            return (
              <div
                key={idx}
                className="h-2 overflow-hidden border border-arcade-border bg-arcade-panel"
              >
                <div
                  className="h-full bg-arcade-green"
                  style={{ width: `${fillWidth}%` }}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="text-arcade-muted">
            STAGE {String(stageIndex + 1).padStart(2, "0")}/{TOTAL_STAGES}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="cursor-pointer border border-arcade-border bg-arcade-panel px-2 py-0.5 text-xs text-arcade-text hover:border-arcade-green"
              aria-label="Switch theme"
            >
              {theme === "diary" ? "♡ DIARY" : "✦ ARCADE"}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="cursor-pointer border border-arcade-border bg-arcade-panel px-2 py-0.5 text-xs text-arcade-text hover:border-arcade-green"
              aria-label={isMuted ? "Unmute 8-bit sound" : "Mute 8-bit sound"}
            >
              SFX: {isMuted ? "OFF" : "ON"}
            </button>
            {isPaused && (
              <span className="border border-arcade-amber bg-arcade-panel px-2 py-0.5 text-xs text-arcade-amber">
                PAUSED
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Active Stage Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stageIndex}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain py-3"
        >
          {stageIndex === 0 && <StagePlayerSelect stats={stats} theme={theme} />}
          {stageIndex === 1 && <StageHighScore stats={stats} />}
          {stageIndex === 2 && <StageBonusRound stats={stats} />}
          {stageIndex === 3 && <StageComboMeter stats={stats} />}
          {stageIndex === 4 && <StageLeaderboard stats={stats} />}
          {stageIndex === 5 && <StageInventory stats={stats} />}
          {stageIndex === 6 && <StagePlayerStats stats={stats} />}
          {stageIndex === 7 && <StageAchievements stats={stats} />}
          {stageIndex === 8 && <StageCharacterClass stats={stats} />}
          {stageIndex === 9 && (
            <StageGameOver
              stats={stats}
              theme={theme}
              onReplay={handleReplay}
              onExitToTitle={onExitToTitle}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Controls Hint */}
      <div className="flex items-center justify-between border-t border-arcade-border pt-2.5 text-sm text-arcade-muted">
        <button
          type="button"
          onClick={goPrev}
          disabled={stageIndex === 0}
          className="px-1 py-0.5 text-arcade-cyan disabled:opacity-35"
        >
          &lt; PREV
        </button>

        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          className="px-2 py-0.5 text-arcade-text hover:text-arcade-green"
        >
          {isPaused ? "RESUME" : "HOLD / PAUSE"}
        </button>

        <button
          type="button"
          onClick={goNext}
          disabled={isLastStage}
          className="px-1 py-0.5 text-arcade-cyan disabled:opacity-35"
        >
          NEXT &gt;
        </button>
      </div>
    </div>
  );
}
