"use client";

import type { WrapError } from "@/types/github-wrap";

interface WrapErrorScreenProps {
  error: WrapError;
  onRetry: () => void;
  onSignInAgain: () => void;
  onBackToTitle: () => void;
}

/**
 * Friendly Terminal Arcade error screen for expired tokens, rate limits,
 * and GitHub API errors.
 */
export function WrapErrorScreen({
  error,
  onRetry,
  onSignInAgain,
  onBackToTitle,
}: WrapErrorScreenProps) {
  const showReauth =
    error.code === "EXPIRED_TOKEN" || error.code === "UNAUTHORIZED";

  return (
    <div className="no-scrollbar flex min-h-0 flex-1 flex-col justify-between gap-4 overflow-y-auto overscroll-contain p-6">
      <div className="text-sm text-arcade-magenta">
        &gt; ERROR // {error.code}
      </div>

      <div className="pixel-border-magenta bg-arcade-panel p-5">
        <p className="font-arcade text-sm text-arcade-magenta glow-magenta">
          {error.title}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-arcade-text">
          {error.message}
        </p>

        <p className="mt-3 border-t border-arcade-border pt-3 text-sm text-arcade-cyan">
          {error.hint}
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        {showReauth ? (
          <button
            type="button"
            onClick={onSignInAgain}
            className="pixel-border w-full cursor-pointer bg-arcade-green px-4 py-3 font-arcade text-xs text-arcade-bg"
          >
            RE-INSERT COIN (SIGN IN)
          </button>
        ) : (
          <button
            type="button"
            onClick={onRetry}
            className="pixel-border w-full cursor-pointer bg-arcade-green px-4 py-3 font-arcade text-xs text-arcade-bg"
          >
            RETRY CONNECTION
          </button>
        )}

        <button
          type="button"
          onClick={onBackToTitle}
          className="mt-1 cursor-pointer text-sm text-arcade-cyan underline underline-offset-4 hover:text-arcade-text"
        >
          BACK TO TITLE SCREEN
        </button>
      </div>
    </div>
  );
}
