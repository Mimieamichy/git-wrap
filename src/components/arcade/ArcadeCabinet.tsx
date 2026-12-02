"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import type { WrapTheme } from "@/types/github-wrap";

interface ArcadeCabinetProps {
  theme: WrapTheme;
  children: ReactNode;
}

/**
 * Responsive shell supporting both themes:
 * - "arcade": Girls in Tech Pastel Cyber Arcade cabinet
 * - "diary": Coquette Diary dotted journal with ribbon bookmark
 */
export function ArcadeCabinet({ theme, children }: ArcadeCabinetProps) {
  const isDiary = theme === "diary";

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-theme={theme}
        className={`relative flex min-h-screen w-full items-center justify-center bg-arcade-bg md:p-6 ${
          isDiary ? "bg-[#EFE3D6]" : ""
        }`}
      >
        {/* Subtle ambient glow on desktop */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 hidden md:block ${
            isDiary
              ? "bg-[radial-gradient(circle_at_center,rgba(246,207,217,0.35)_0%,transparent_68%)]"
              : "bg-[radial-gradient(circle_at_center,rgba(255,110,199,0.1)_0%,transparent_65%)]"
          }`}
        />

        {/* Desktop Frame / Mobile Fullscreen */}
        <div
          className={`relative flex h-[100dvh] w-full flex-col overflow-hidden bg-arcade-bg md:h-[min(860px,calc(100dvh-3rem))] md:w-auto md:aspect-[9/16] md:max-w-[calc(100vw-3rem)] ${
            isDiary
              ? "md:rounded-2xl md:border-4 md:border-[#4A332D] md:bg-[#E7C6D0] md:p-3 md:shadow-[0_18px_48px_rgba(74,51,45,0.25)]"
              : "md:border-4 md:border-arcade-border md:bg-arcade-panel md:p-3 md:shadow-[0_0_0_2px_#140B18,0_24px_60px_rgba(0,0,0,0.85)]"
          }`}
        >
          {/* Top Header Strip (desktop only) */}
          <div
            className={`hidden items-center justify-between px-3 py-1.5 md:flex ${
              isDiary
                ? "rounded-t-lg border-b-2 border-[#4A332D]/25 bg-[#F8DDE4]"
                : "border-b-2 border-arcade-border bg-arcade-bg"
            }`}
          >
            <span className="font-arcade text-[10px] tracking-wider text-arcade-green glow-green">
              {isDiary ? "♡ MY CODE DIARY ♡" : "GIRLS IN TECH // 01"}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {isDiary ? (
                <>
                  <span className="text-xs text-[#C95B7E]">✦</span>
                  <span className="text-xs text-[#B06C3B]">♡</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 bg-arcade-green" />
                  <span className="h-2 w-2 bg-arcade-amber" />
                  <span className="h-2 w-2 bg-arcade-magenta" />
                </>
              )}
            </div>
          </div>

          {/* Inner Screen / Journal Page */}
          <div
            className={`relative flex min-h-0 flex-1 flex-col overflow-hidden ${
              isDiary
                ? "diary-paper rounded-b-lg md:border-2 md:border-[#4A332D]/35"
                : "bg-arcade-bg md:border-2 md:border-arcade-border"
            }`}
          >
            <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
              {children}
            </div>

            {/* Subtle CRT scanlines overlay (hidden in diary mode via CSS) */}
            <div
              aria-hidden="true"
              className="scanlines absolute inset-0 z-20 opacity-45"
            />
          </div>

          {/* Bottom Accent (desktop only) */}
          <div
            aria-hidden="true"
            className={`hidden items-center justify-between px-4 py-2 md:flex ${
              isDiary
                ? "text-xs text-[#4A332D]"
                : "border-t-2 border-arcade-border bg-arcade-bg text-xs text-arcade-muted"
            }`}
          >
            <div className="flex items-center gap-2">
              {!isDiary && (
                <span className="h-3 w-3 border border-arcade-muted bg-arcade-panel" />
              )}
              <span>{isDiary ? "♡ tap left/right to flip pages" : "← / → NAV"}</span>
            </div>
            <span>HOLD: PAUSE</span>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
