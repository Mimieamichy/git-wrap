"use client";

import { motion } from "motion/react";
import type { WrapTheme } from "@/types/github-wrap";
import { CoquetteBow, CoquetteTulip } from "./CoquetteArt";
import { PixelLogo } from "./PixelArt";

interface TitleScreenProps {
  year: number;
  theme: WrapTheme;
  isAuthenticated: boolean;
  sessionUsername: string | null;
  isMuted: boolean;
  onSelectTheme: (theme: WrapTheme) => void;
  onToggleMute: () => void;
  onGitHubStart: () => void;
  onSignOut: () => void;
}

/**
 * Title Screen: supports switching between Girls in Tech Arcade and Coquette Diary.
 */
export function TitleScreen({
  year,
  theme,
  isAuthenticated,
  sessionUsername,
  isMuted,
  onSelectTheme,
  onToggleMute,
  onGitHubStart,
  onSignOut,
}: TitleScreenProps) {
  const isDiary = theme === "diary";

  return (
    <div className="no-scrollbar flex min-h-0 flex-1 flex-col justify-between gap-4 overflow-y-auto overscroll-contain p-6">
      {/* Top command header */}
      <div className="flex items-center justify-between text-sm text-arcade-muted">
        <span>{isDiary ? "♡ code_diary.txt" : "> GITHUB_WRAP.EXE"}</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMute}
            className="cursor-pointer border border-arcade-border bg-arcade-panel px-2 py-0.5 text-xs text-arcade-text hover:border-arcade-green"
            aria-label={isMuted ? "Unmute 8-bit sound" : "Mute 8-bit sound"}
          >
            SFX: {isMuted ? "OFF" : "ON"}
          </button>
          <span className="text-arcade-amber">{year} ED.</span>
        </div>
      </div>

      {/* Center Hero Logo */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col items-center text-center"
      >
        {isDiary ? (
          <div className="mb-3 flex items-center gap-3">
            <CoquetteTulip className="h-9 w-7" />
            <CoquetteBow className="h-14 w-20" />
            <CoquetteTulip className="h-9 w-7" />
          </div>
        ) : (
          <PixelLogo className="mb-5 h-20 w-20" />
        )}

        <h1 className="font-arcade text-xl leading-relaxed text-arcade-green glow-green">
          {isDiary ? "my github diary ♡" : "GITHUB WRAP"}
        </h1>

        <p className="mt-1.5 font-arcade text-[10px] text-arcade-magenta glow-magenta">
          {isDiary ? "coquette journal edition ✦" : "GIRLS IN TECH EDITION"}
        </p>

        <p className="mt-3 max-w-[300px] text-sm text-arcade-text">
          {isDiary
            ? `Small steps, big dreams — your ${year} coding memories wrapped in blush notes.`
            : `Your ${year} year in code, compiled into a 10-stage pastel cyber arcade recap.`}
        </p>

        {/* Theme Switcher */}
        <div className="mt-4 w-full max-w-[300px]">
          <p className="mb-1.5 text-xs text-arcade-muted">CHOOSE THEME</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSelectTheme("arcade")}
              className={`cursor-pointer border-2 px-2.5 py-2 text-xs font-semibold transition-colors ${
                !isDiary
                  ? "border-arcade-green bg-arcade-green text-arcade-bg"
                  : "border-arcade-border bg-arcade-panel text-arcade-text hover:border-arcade-green"
              }`}
            >
              ✦ ARCADE
            </button>
            <button
              type="button"
              onClick={() => onSelectTheme("diary")}
              className={`cursor-pointer border-2 px-2.5 py-2 text-xs font-semibold transition-colors ${
                isDiary
                  ? "rounded-lg border-[#4A332D] bg-[#F8DDE4] text-[#4A332D]"
                  : "border-arcade-border bg-arcade-panel text-arcade-text hover:border-arcade-green"
              }`}
            >
              ♡ COQUETTE DIARY
            </button>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onGitHubStart}
          className={`pixel-border group flex w-full cursor-pointer items-center justify-center gap-2 px-4 py-3.5 font-arcade text-xs transition-transform active:translate-y-0.5 ${
            isDiary
              ? "bg-[#C95B7E] text-[#FFFDF9]"
              : "bg-arcade-green text-arcade-bg"
          }`}
        >
          <span className="animate-arcade-blink">
            {isAuthenticated
              ? isDiary
                ? "♡ OPEN MY DIARY"
                : "> LOAD MY WRAP"
              : isDiary
                ? "♡ SIGN IN TO START"
                : "> PRESS START"}
          </span>
        </button>

        {isAuthenticated && sessionUsername ? (
          <div className="flex items-center justify-between text-sm text-arcade-muted">
            <span>Signed in as @{sessionUsername}</span>
            <button
              type="button"
              onClick={onSignOut}
              className="cursor-pointer text-arcade-cyan underline underline-offset-4 hover:text-arcade-text"
            >
              SIGN OUT
            </button>
          </div>
        ) : (
          <p className="text-center text-sm text-arcade-muted">
            Sign in with GitHub (public stats only)
          </p>
        )}
      </div>
    </div>
  );
}
