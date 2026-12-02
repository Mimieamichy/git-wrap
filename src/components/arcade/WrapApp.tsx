"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { signInWithGitHub, signOutOfGitHub } from "@/app/actions/auth";
import { retroSfx } from "@/lib/audio/retro-sfx";
import { computeWrapStats } from "@/lib/wrap";
import type {
  RawGitHubWrapData,
  WrapError,
  WrapTheme,
} from "@/types/github-wrap";
import { ArcadeCabinet } from "./ArcadeCabinet";
import { BootSequence } from "./BootSequence";
import { StoryPlayer } from "./StoryPlayer";
import { TitleScreen } from "./TitleScreen";
import { WrapErrorScreen } from "./WrapErrorScreen";

type ScreenPhase = "title" | "boot" | "story" | "error";

interface WrapAppProps {
  isAuthenticated: boolean;
  sessionUsername: string | null;
  autoStartLive?: boolean;
}

const CURRENT_YEAR = new Date().getUTCFullYear();
const THEME_STORAGE_KEY = "github-wrap-theme";

export function WrapApp({
  isAuthenticated,
  sessionUsername,
  autoStartLive = false,
}: WrapAppProps) {
  const [phase, setPhase] = useState<ScreenPhase>(
    autoStartLive && isAuthenticated ? "boot" : "title",
  );
  const [theme, setTheme] = useState<WrapTheme>("arcade");
  const [activeData, setActiveData] = useState<RawGitHubWrapData | null>(null);
  const [isLiveReady, setIsLiveReady] = useState(false);
  const [wrapError, setWrapError] = useState<WrapError | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "arcade" || saved === "diary") {
        setTheme(saved);
      }
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const handleSelectTheme = useCallback((next: WrapTheme) => {
    setTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    handleSelectTheme(theme === "arcade" ? "diary" : "arcade");
  }, [theme, handleSelectTheme]);

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (!next) {
        retroSfx.select(false, theme);
      }
      return next;
    });
  };

  const stats = useMemo(
    () => (activeData ? computeWrapStats(activeData) : null),
    [activeData],
  );

  const loadLiveWrap = useCallback(async () => {
    setWrapError(null);
    setIsLiveReady(false);
    setPhase("boot");

    try {
      const res = await fetch("/api/wrap", { cache: "no-store" });
      const payload = (await res.json()) as
        | { ok: true; data: RawGitHubWrapData }
        | { ok: false; error: WrapError };

      if (!payload.ok) {
        setWrapError(payload.error);
        setPhase("error");
        return;
      }

      setActiveData(payload.data);
      setIsLiveReady(true);
    } catch {
      setWrapError({
        code: "API_ERROR",
        title: "SIGNAL LOST",
        message: "Unable to reach the GitHub Wrap server.",
        hint: "Check your connection and retry.",
      });
      setPhase("error");
    }
  }, []);

  useEffect(() => {
    if (autoStartLive && isAuthenticated) {
      void loadLiveWrap();
    }
  }, [autoStartLive, isAuthenticated, loadLiveWrap]);

  const handleGitHubStart = () => {
    if (isAuthenticated) {
      void loadLiveWrap();
    } else {
      void signInWithGitHub();
    }
  };

  return (
    <ArcadeCabinet theme={theme}>
      {phase === "title" && (
        <TitleScreen
          year={CURRENT_YEAR}
          theme={theme}
          isAuthenticated={isAuthenticated}
          sessionUsername={sessionUsername}
          isMuted={isMuted}
          onSelectTheme={handleSelectTheme}
          onToggleMute={toggleMute}
          onGitHubStart={handleGitHubStart}
          onSignOut={() => void signOutOfGitHub()}
        />
      )}

      {phase === "boot" && (
        <BootSequence
          username={
            stats ? stats.username : (sessionUsername ?? "player")
          }
          isDataReady={isLiveReady}
          onComplete={() => setPhase("story")}
        />
      )}

      {phase === "story" && stats && (
        <StoryPlayer
          stats={stats}
          theme={theme}
          isMuted={isMuted}
          onToggleTheme={handleToggleTheme}
          onToggleMute={toggleMute}
          onExitToTitle={() => setPhase("title")}
        />
      )}

      {phase === "error" && wrapError && (
        <WrapErrorScreen
          error={wrapError}
          onRetry={() => void loadLiveWrap()}
          onSignInAgain={() => void signInWithGitHub()}
          onBackToTitle={() => setPhase("title")}
        />
      )}
    </ArcadeCabinet>
  );
}
