"use client";

import { motion } from "motion/react";
import type { ComputedWrapStats, WrapTheme } from "@/types/github-wrap";
import { CoquetteBow, CoquettePolaroidAvatar } from "../CoquetteArt";
import { CountUpNumber } from "../CountUpNumber";
import { PixelAvatar } from "../PixelArt";
import { TypewriterText } from "../TypewriterText";

interface StageProps {
  stats: ComputedWrapStats;
  theme?: WrapTheme;
}

export function StagePlayerSelect({ stats, theme = "arcade" }: StageProps) {
  const isDiary = theme === "diary";

  return (
    <div className="my-auto flex flex-col gap-5">
      <p className="text-sm text-arcade-muted">
        <TypewriterText
          text={
            isDiary
              ? "♡ page 01: dear diary, it's me..."
              : "> loading stage_01: player_select..."
          }
        />
      </p>

      <div className="pixel-border flex flex-col items-center bg-arcade-panel p-6 text-center">
        {isDiary ? (
          <div className="mb-3 flex items-center gap-2">
            <CoquetteBow className="h-7 w-10" />
            <span className="font-arcade text-xs text-arcade-green">
              good things this year ♡
            </span>
          </div>
        ) : (
          <span className="mb-4 border border-arcade-green px-2.5 py-1 font-arcade text-[10px] text-arcade-green">
            PLAYER 1 READY
          </span>
        )}

        {isDiary ? (
          <CoquettePolaroidAvatar
            avatarUrl={stats.avatarUrl}
            username={stats.username}
            size={96}
          />
        ) : (
          <PixelAvatar
            avatarUrl={stats.avatarUrl}
            username={stats.username}
            size={96}
          />
        )}

        <h2 className="mt-5 font-arcade text-base text-arcade-text glow-green">
          @{stats.username}
        </h2>

        <p className="mt-2 text-sm text-arcade-muted">
          SEASON {stats.year} • LEVEL {stats.level}
        </p>

        {stats.isNewPlayer && (
          <p className="mt-4 border border-arcade-cyan bg-arcade-bg px-3 py-2 text-sm text-arcade-cyan">
            New challenger detected! Every commit counts toward your first
            level-up.
          </p>
        )}
      </div>
    </div>
  );
}

export function StageHighScore({ stats }: StageProps) {
  return (
    <div className="my-auto flex flex-col gap-5">
      <p className="text-sm text-arcade-muted">
        <TypewriterText text="> loading stage_02: high_score..." />
      </p>

      <div className="pixel-border-amber bg-arcade-panel p-6 text-center">
        <p className="font-arcade text-xs text-arcade-amber">
          TOTAL CONTRIBUTIONS
        </p>

        <div className="my-5 font-arcade text-3xl text-arcade-amber glow-amber">
          <CountUpNumber target={stats.totals.totalContributions} />
        </div>

        <p className="text-sm text-arcade-text">
          {stats.isNewPlayer
            ? "You logged your opening moves this year. Keep pushing!"
            : `Logged across ${stats.streaks.activeDays} active days in ${stats.year}.`}
        </p>

        {/* XP & Level Progress */}
        <div className="mt-6 border-t-2 border-arcade-border pt-4 text-left">
          <div className="flex items-center justify-between text-sm">
            <span className="font-arcade text-xs text-arcade-green">
              LVL {stats.level}
            </span>
            <span className="text-arcade-amber">
              {stats.xp.toLocaleString("en-US")} XP
            </span>
          </div>
          <div className="mt-2 h-4 w-full border-2 border-arcade-green bg-arcade-bg p-0.5">
            <motion.div
              className="h-full bg-arcade-green"
              initial={{ width: 0 }}
              animate={{ width: `${stats.xpProgressPercent}%` }}
              transition={{ duration: 0.65, ease: "easeOut" }}
            />
          </div>
          <p className="mt-1.5 text-sm text-arcade-muted">
            Next level at {stats.xpForNextLevel.toLocaleString("en-US")} XP
          </p>
        </div>
      </div>
    </div>
  );
}

const SHORT_WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export function StageBonusRound({ stats }: StageProps) {
  const maxWeekday = Math.max(1, ...stats.weekdayTotals);

  return (
    <div className="my-auto flex flex-col gap-3.5">
      <p className="text-sm text-arcade-muted">
        <TypewriterText text="> loading stage_03: bonus_round..." />
      </p>

      <h2 className="font-arcade text-sm text-arcade-cyan glow-cyan">
        PEAK OUTPUT
      </h2>

      <div className="pixel-border-cyan bg-arcade-panel p-4">
        <p className="text-sm text-arcade-muted">BUSIEST DAY</p>
        {stats.busiestDay ? (
          <>
            <p className="mt-1.5 font-arcade text-xl text-arcade-amber glow-amber">
              <CountUpNumber target={stats.busiestDay.count} />{" "}
              <span className="text-xs">HITS</span>
            </p>
            <p className="mt-1.5 text-sm text-arcade-text">
              {stats.busiestDay.weekdayLabel} • {stats.busiestDay.date}
            </p>
          </>
        ) : (
          <p className="mt-2 text-sm text-arcade-text">
            No peak day recorded yet — your next coding session sets the record!
          </p>
        )}
      </div>

      <div className="pixel-border bg-arcade-panel p-4">
        <p className="text-sm text-arcade-muted">BUSIEST MONTH</p>
        {stats.busiestMonth ? (
          <>
            <p className="mt-1.5 font-arcade text-xl text-arcade-green glow-green">
              <CountUpNumber target={stats.busiestMonth.count} />{" "}
              <span className="text-xs">TOTAL</span>
            </p>
            <p className="mt-1.5 text-sm text-arcade-text">
              {stats.busiestMonth.label}
            </p>
          </>
        ) : (
          <p className="mt-2 text-sm text-arcade-text">
            No monthly high score yet — ready when you are!
          </p>
        )}
      </div>

      {/* 7-day Weekday Rhythm inspired by git-wrapped */}
      <div className="border-2 border-arcade-border bg-arcade-panel p-3.5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-arcade-muted">POWER DAY</span>
          <span className="font-arcade text-[10px] text-arcade-magenta">
            {stats.favoriteWeekday
              ? stats.favoriteWeekday.label.toUpperCase()
              : "TBD"}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-7 items-end gap-1.5 h-14">
          {stats.weekdayTotals.map((count, idx) => {
            const pct = count > 0 ? Math.max(14, Math.round((count / maxWeekday) * 100)) : 8;
            const isPeak = stats.favoriteWeekday && count === stats.favoriteWeekday.count && count > 0;
            return (
              <div key={idx} className="flex h-full flex-col items-center justify-end gap-1">
                <div
                  className={`w-full ${isPeak ? "bg-arcade-green" : "bg-arcade-magenta/70"}`}
                  style={{ height: `${pct}%` }}
                />
                <span className="text-xs text-arcade-muted">
                  {SHORT_WEEKDAYS[idx]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function StageComboMeter({ stats }: StageProps) {
  const { longestStreak, longestStreakStart, longestStreakEnd, currentStreak } =
    stats.streaks;
  const segments = 12;
  const filledSegments = Math.min(
    segments,
    longestStreak > 0 ? Math.max(1, Math.round((longestStreak / 30) * segments)) : 0,
  );

  return (
    <div className="my-auto flex flex-col gap-5">
      <p className="text-sm text-arcade-muted">
        <TypewriterText text="> loading stage_04: combo_meter..." />
      </p>

      <div className="pixel-border bg-arcade-panel p-6">
        <p className="font-arcade text-xs text-arcade-green">
          LONGEST STREAK
        </p>

        <div className="my-4 flex items-baseline gap-3">
          <span className="font-arcade text-3xl text-arcade-amber glow-amber">
            <CountUpNumber target={longestStreak} />
          </span>
          <span className="font-arcade text-xs text-arcade-text">DAYS</span>
        </div>

        {/* Blocky combo meter */}
        <div
          className="grid grid-cols-12 gap-1 border-2 border-arcade-border bg-arcade-bg p-1.5"
          aria-hidden="true"
        >
          {Array.from({ length: segments }).map((_, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0.15 }}
              animate={{ opacity: idx < filledSegments ? 1 : 0.15 }}
              transition={{ delay: idx * 0.04, duration: 0.15 }}
              className={`h-5 ${
                idx < filledSegments ? "bg-arcade-green" : "bg-arcade-border"
              }`}
            />
          ))}
        </div>

        <div className="mt-4 space-y-1 text-sm text-arcade-text">
          {longestStreakStart && longestStreakEnd ? (
            <p>
              Run: <span className="text-arcade-cyan">{longestStreakStart}</span>{" "}
              → <span className="text-arcade-cyan">{longestStreakEnd}</span>
            </p>
          ) : (
            <p>Start a streak by shipping a contribution two days in a row.</p>
          )}
          <p className="text-arcade-muted">
            Current streak: {currentStreak} {currentStreak === 1 ? "day" : "days"}
          </p>
        </div>
      </div>
    </div>
  );
}

export function StageLeaderboard({ stats }: StageProps) {
  return (
    <div className="my-auto flex flex-col gap-4">
      <p className="text-sm text-arcade-muted">
        <TypewriterText text="> loading stage_05: leaderboard..." />
      </p>

      <div className="flex items-center justify-between">
        <h2 className="font-arcade text-sm text-arcade-amber glow-amber">
          TOP REPOSITORIES
        </h2>
        <span className="text-sm text-arcade-amber">
          ★ {stats.totalStars}
        </span>
      </div>

      {stats.topRepositories.length === 0 ? (
        <div className="pixel-border bg-arcade-panel p-5 text-sm text-arcade-text">
          <p className="text-arcade-cyan">NO PUBLIC REPOS FOUND</p>
          <p className="mt-2 text-arcade-muted">
            Private repositories are intentionally excluded. Push a public
            project to claim your leaderboard spot!
          </p>
        </div>
      ) : (
        <ol className="space-y-2.5">
          {stats.topRepositories.map((repo, index) => (
            <motion.li
              key={repo.nameWithOwner}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.08, duration: 0.25 }}
              className="border-2 border-arcade-border bg-arcade-panel px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-arcade-text">
                  <span className="mr-2 font-arcade text-[10px] text-arcade-green">
                    #{index + 1}
                  </span>
                  {repo.nameWithOwner}
                </span>
                <span className="shrink-0 text-sm text-arcade-amber">
                  ★ {repo.stargazerCount}
                </span>
              </div>
              {repo.primaryLanguage && (
                <div className="mt-1 flex items-center gap-2 text-sm text-arcade-muted">
                  <span
                    className="inline-block h-2.5 w-2.5"
                    style={{
                      backgroundColor: repo.primaryLanguage.color ?? "#39FF88",
                    }}
                  />
                  <span>{repo.primaryLanguage.name}</span>
                </div>
              )}
            </motion.li>
          ))}
        </ol>
      )}
    </div>
  );
}
