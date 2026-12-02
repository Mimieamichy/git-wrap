"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { ComputedWrapStats, WrapTheme } from "@/types/github-wrap";
import { CountUpNumber } from "../CountUpNumber";
import { PixelCartridgeIcon, PixelClassEmblem } from "../PixelArt";
import { TypewriterText } from "../TypewriterText";

interface StageProps {
  stats: ComputedWrapStats;
}

export function StageInventory({ stats }: StageProps) {
  return (
    <div className="my-auto flex flex-col gap-4">
      <p className="text-sm text-arcade-muted">
        <TypewriterText text="> loading stage_06: inventory..." />
      </p>

      <div>
        <h2 className="font-arcade text-sm text-arcade-green glow-green">
          INVENTORY
        </h2>
        <p className="mt-1.5 text-sm text-arcade-cyan">
          languages in your top repos
        </p>
      </div>

      {stats.topLanguages.length === 0 ? (
        <div className="pixel-border bg-arcade-panel p-5 text-sm text-arcade-text">
          <p className="text-arcade-cyan">INVENTORY EMPTY</p>
          <p className="mt-2 text-arcade-muted">
            No language bytes detected in public repositories yet. Your first
            cartridge awaits!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5">
          {stats.topLanguages.map((lang, idx) => (
            <motion.div
              key={lang.name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.2 }}
              className="flex items-center justify-between border-2 border-arcade-border bg-arcade-panel px-3.5 py-2.5"
            >
              <div className="flex items-center gap-3">
                <PixelCartridgeIcon color={lang.color} />
                <div>
                  <p className="text-sm font-semibold text-arcade-text">
                    {lang.name}
                  </p>
                  <p className="text-sm text-arcade-muted">
                    {lang.repoCount} {lang.repoCount === 1 ? "repo" : "repos"}
                  </p>
                </div>
              </div>
              <span className="font-arcade text-xs text-arcade-amber">
                {lang.percentage}%
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export function StagePlayerStats({ stats }: StageProps) {
  const rows = [
    {
      label: "COMMITS",
      value: stats.totals.commits,
      colorClass: "bg-arcade-green",
      textClass: "text-arcade-green",
    },
    {
      label: "PULL REQUESTS",
      value: stats.totals.prs,
      colorClass: "bg-arcade-cyan",
      textClass: "text-arcade-cyan",
    },
    {
      label: "REVIEWS",
      value: stats.totals.reviews,
      colorClass: "bg-arcade-magenta",
      textClass: "text-arcade-magenta",
    },
    {
      label: "ISSUES",
      value: stats.totals.issues,
      colorClass: "bg-arcade-amber",
      textClass: "text-arcade-amber",
    },
  ];

  const maxVal = Math.max(1, ...rows.map((r) => r.value));

  return (
    <div className="my-auto flex flex-col gap-4">
      <p className="text-sm text-arcade-muted">
        <TypewriterText text="> loading stage_07: player_stats..." />
      </p>

      <h2 className="font-arcade text-sm text-arcade-green glow-green">
        ATTRIBUTE BARS
      </h2>

      <div className="pixel-border space-y-4 bg-arcade-panel p-5">
        {rows.map((row, idx) => {
          const widthPct = Math.round((row.value / maxVal) * 100);
          return (
            <div key={row.label}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className={row.textClass}>{row.label}</span>
                <span className="font-arcade text-xs text-arcade-text">
                  <CountUpNumber target={row.value} />
                </span>
              </div>
              <div className="h-4 w-full border-2 border-arcade-border bg-arcade-bg p-0.5">
                <motion.div
                  className={`h-full ${row.colorClass}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${row.value > 0 ? Math.max(4, widthPct) : 0}%` }}
                  transition={{ delay: idx * 0.1, duration: 0.45 }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StageAchievements({ stats }: StageProps) {
  return (
    <div className="my-auto flex flex-col gap-4">
      <p className="text-sm text-arcade-muted">
        <TypewriterText text="> loading stage_08: achievements..." />
      </p>

      <div className="flex items-center justify-between">
        <h2 className="font-arcade text-sm text-arcade-magenta glow-magenta">
          ACHIEVEMENTS
        </h2>
        <span className="text-sm text-arcade-amber">
          {stats.achievements.length} UNLOCKED
        </span>
      </div>

      {stats.achievements.length === 0 ? (
        <div className="pixel-border-magenta bg-arcade-panel p-5 text-sm text-arcade-text">
          <p className="text-arcade-magenta">NO BADGES UNLOCKED YET</p>
          <p className="mt-2 text-arcade-muted">
            Log your first commit, PR, or issue to unlock FIRST BLOOD!
          </p>
        </div>
      ) : (
        <div className="no-scrollbar space-y-2.5 overflow-y-auto">
          {stats.achievements.map((ach, idx) => (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: idx * 0.22, duration: 0.25 }}
              className="pixel-border-magenta flex items-start justify-between gap-3 bg-arcade-panel px-3.5 py-2.5"
            >
              <div>
                <p className="font-arcade text-[11px] text-arcade-magenta">
                  {ach.title}
                </p>
                <p className="mt-1 text-sm text-arcade-text">
                  {ach.description}
                </p>
              </div>
              <span className="shrink-0 border border-arcade-amber bg-arcade-bg px-2 py-1 font-arcade text-[9px] text-arcade-amber">
                {ach.badge}
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export function StageCharacterClass({ stats }: StageProps) {
  const { characterClass } = stats;
  const accentBorder =
    characterClass.accentColor === "amber"
      ? "pixel-border-amber"
      : characterClass.accentColor === "magenta"
        ? "pixel-border-magenta"
        : characterClass.accentColor === "cyan"
          ? "pixel-border-cyan"
          : "pixel-border";

  return (
    <div className="my-auto flex flex-col gap-5">
      <p className="text-sm text-arcade-muted">
        <TypewriterText text="> loading stage_09: character_class..." />
      </p>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className={`${accentBorder} flex flex-col items-center bg-arcade-panel p-6 text-center`}
      >
        <p className="text-sm text-arcade-muted">CLASS ASSIGNED</p>

        <div className="my-4 border-2 border-arcade-border bg-arcade-bg p-4">
          <PixelClassEmblem
            classId={characterClass.id}
            className="h-20 w-20"
          />
        </div>

        <h2 className="font-arcade text-base text-arcade-green glow-green">
          {characterClass.name}
        </h2>

        <p className="mt-2 font-arcade text-[10px] text-arcade-amber">
          {characterClass.tagline}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-arcade-text">
          {characterClass.flavorText}
        </p>
      </motion.div>
    </div>
  );
}

interface GameOverProps extends StageProps {
  theme?: WrapTheme;
  onReplay: () => void;
  onExitToTitle: () => void;
}

function buildShareCardUrl(
  stats: ComputedWrapStats,
  theme: WrapTheme = "arcade",
): string {
  const params = new URLSearchParams({
    username: stats.username,
    year: String(stats.year),
    level: String(stats.level),
    xp: String(stats.xp),
    class: stats.characterClass.name,
    score: String(stats.totals.totalContributions),
    streak: String(stats.streaks.longestStreak),
    commits: String(stats.totals.commits),
    prs: String(stats.totals.prs),
    reviews: String(stats.totals.reviews),
    issues: String(stats.totals.issues),
    theme,
    achievements: stats.achievements.map((a) => a.title).join(","),
  });
  if (stats.avatarUrl) {
    params.set("avatar", stats.avatarUrl);
  }
  return `/api/share-card?${params.toString()}`;
}

export function StageGameOver({
  stats,
  theme = "arcade",
  onReplay,
  onExitToTitle,
}: GameOverProps) {
  const [shareLabel, setShareLabel] = useState<"SHARE" | "COPIED!" | "SHARED">(
    "SHARE",
  );
  const [downloading, setDownloading] = useState(false);

  const shareCardUrl = buildShareCardUrl(stats, theme);
  const shareSummary = `GitHub Wrap ${stats.year} (@${stats.username}): LVL ${stats.level} ${stats.characterClass.name} • ${stats.totals.totalContributions} contributions • ${stats.streaks.longestStreak}-day streak`;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch(shareCardUrl);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `github-wrap-${stats.year}-${stats.username}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `GitHub Wrap ${stats.year}`,
          text: shareSummary,
          url: window.location.href,
        });
        setShareLabel("SHARED");
        return;
      } catch {
        // Fall back to clipboard copy if user cancels or share fails
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareSummary);
      setShareLabel("COPIED!");
      window.setTimeout(() => setShareLabel("SHARE"), 2000);
    }
  };

  return (
    <div className="my-auto flex flex-col justify-between gap-4 py-1">
      <p className="text-sm text-arcade-muted">
        <TypewriterText text="> loading stage_10: game_over..." />
      </p>

      <div className="pixel-border-amber bg-arcade-panel p-5">
        <div className="flex items-center justify-between border-b-2 border-arcade-border pb-3">
          <div>
            <p className="font-arcade text-xs text-arcade-amber glow-amber">
              GAME OVER
            </p>
            <p className="mt-1 text-sm text-arcade-text">@{stats.username}</p>
          </div>
          <div className="text-right">
            <p className="font-arcade text-xs text-arcade-green">
              LVL {stats.level}
            </p>
            <p className="mt-1 text-sm text-arcade-muted">
              {stats.xp.toLocaleString("en-US")} XP
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="border border-arcade-border bg-arcade-bg p-2.5">
            <p className="text-arcade-muted">SCORE</p>
            <p className="mt-1 font-arcade text-sm text-arcade-amber">
              {stats.totals.totalContributions.toLocaleString("en-US")}
            </p>
          </div>
          <div className="border border-arcade-border bg-arcade-bg p-2.5">
            <p className="text-arcade-muted">STREAK</p>
            <p className="mt-1 font-arcade text-sm text-arcade-green">
              {stats.streaks.longestStreak}D
            </p>
          </div>
          <div className="border border-arcade-border bg-arcade-bg p-2.5">
            <p className="text-arcade-muted">CLASS</p>
            <p className="mt-1 text-sm font-semibold text-arcade-cyan">
              {stats.characterClass.name}
            </p>
          </div>
          <div className="border border-arcade-border bg-arcade-bg p-2.5">
            <p className="text-arcade-muted">BADGES</p>
            <p className="mt-1 font-arcade text-sm text-arcade-magenta">
              {stats.achievements.length}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onReplay}
          className="pixel-border flex w-full cursor-pointer items-center justify-center bg-arcade-green px-4 py-3 font-arcade text-xs text-arcade-bg active:translate-y-0.5"
        >
          CONTINUE? (REPLAY)
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={downloading}
            className="cursor-pointer border-2 border-arcade-amber bg-arcade-panel px-3 py-2.5 text-sm text-arcade-amber hover:bg-arcade-border/40 disabled:opacity-60"
          >
            {downloading ? "SAVING..." : "SAVE CARD"}
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            className="cursor-pointer border-2 border-arcade-cyan bg-arcade-panel px-3 py-2.5 text-sm text-arcade-cyan hover:bg-arcade-border/40"
          >
            {shareLabel}
          </button>
        </div>

        <button
          type="button"
          onClick={onExitToTitle}
          className="w-full cursor-pointer pt-1 text-center text-sm text-arcade-muted underline underline-offset-4 hover:text-arcade-text"
        >
          RETURN TO TITLE SCREEN
        </button>
      </div>
    </div>
  );
}
