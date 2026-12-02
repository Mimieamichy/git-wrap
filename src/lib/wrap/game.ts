import {
  ACHIEVEMENT_RULES,
  CHARACTER_CLASSES,
  CLASS_SELECTION_RULES,
  LEVEL_FORMULA,
  STORY_CONFIG,
  WEEKEND_WARRIOR_MIN_CONTRIBUTIONS,
  XP_WEIGHTS,
} from "@/config/game-rules";
import type {
  BusiestMonth,
  CharacterClass,
  CharacterClassId,
  ComputedWrapStats,
  ContributionTotals,
  RawGitHubWrapData,
  StreakStats,
  UnlockedAchievement,
} from "@/types/github-wrap";
import {
  aggregateLanguages,
  computeStreaks,
  computeWeekdayTotals,
  computeWeekendPercentage,
  findBusiestDay,
  findBusiestMonth,
  findFavoriteWeekday,
  flattenCalendarDays,
  selectTopRepositories,
} from "./stats";

export interface LevelProgress {
  level: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  xpProgressPercent: number;
}

/**
 * Calculates total XP from contribution totals using configured weights.
 */
export function calculateXp(totals: ContributionTotals): number {
  const raw =
    totals.commits * XP_WEIGHTS.commit +
    totals.prs * XP_WEIGHTS.pr +
    totals.reviews * XP_WEIGHTS.review +
    totals.issues * XP_WEIGHTS.issue;

  return Math.max(0, raw);
}

/**
 * Calculates player level and progress toward the next level.
 * Formula: Level = floor(sqrt(XP / xpPerUnit)) + 1
 */
export function calculateLevel(xp: number): LevelProgress {
  const safeXp = Math.max(0, xp);
  const level = Math.floor(Math.sqrt(safeXp / LEVEL_FORMULA.xpPerUnit)) + 1;
  const xpForCurrentLevel = Math.pow(level - 1, 2) * LEVEL_FORMULA.xpPerUnit;
  const xpForNextLevel = Math.pow(level, 2) * LEVEL_FORMULA.xpPerUnit;
  const span = xpForNextLevel - xpForCurrentLevel;

  const xpProgressPercent =
    span > 0
      ? Math.min(
          100,
          Math.max(0, Math.round(((safeXp - xpForCurrentLevel) / span) * 100)),
        )
      : 0;

  return {
    level,
    xpForCurrentLevel,
    xpForNextLevel,
    xpProgressPercent,
  };
}

export interface AchievementContext {
  totals: ContributionTotals;
  streaks: StreakStats;
  uniqueLanguageCount: number;
  weekendPercentage: number;
  totalCalendarContributions: number;
  busiestMonth: BusiestMonth | null;
}

/**
 * Evaluates all configured achievement rules and returns unlocked badges.
 */
export function evaluateAchievements(
  ctx: AchievementContext,
): UnlockedAchievement[] {
  const unlocked: UnlockedAchievement[] = [];

  for (const rule of ACHIEVEMENT_RULES) {
    let metric: string | null = null;

    switch (rule.id) {
      case "first-blood":
        if (ctx.totals.totalContributions >= rule.threshold) {
          metric = `${ctx.totals.totalContributions} contributions`;
        }
        break;
      case "on-fire":
        if (ctx.streaks.longestStreak >= rule.threshold) {
          metric = `${ctx.streaks.longestStreak}-day streak`;
        }
        break;
      case "unstoppable":
        if (ctx.streaks.longestStreak >= rule.threshold) {
          metric = `${ctx.streaks.longestStreak}-day streak`;
        }
        break;
      case "polyglot":
        if (ctx.uniqueLanguageCount >= rule.threshold) {
          metric = `${ctx.uniqueLanguageCount} languages`;
        }
        break;
      case "reviewer":
        if (ctx.totals.reviews >= rule.threshold) {
          metric = `${ctx.totals.reviews} reviews`;
        }
        break;
      case "weekend-warrior":
        if (
          ctx.totalCalendarContributions >= WEEKEND_WARRIOR_MIN_CONTRIBUTIONS &&
          ctx.weekendPercentage >= rule.threshold
        ) {
          metric = `${ctx.weekendPercentage}% weekend`;
        }
        break;
      case "century":
        if ((ctx.busiestMonth?.count ?? 0) >= rule.threshold && ctx.busiestMonth) {
          metric = `${ctx.busiestMonth.count} in ${ctx.busiestMonth.label}`;
        }
        break;
    }

    if (metric !== null) {
      unlocked.push({
        id: rule.id,
        title: rule.title,
        description: rule.description,
        badge: rule.badge,
        unlockedAtMetric: metric,
      });
    }
  }

  return unlocked;
}

/**
 * Assigns a character class based on total activity and weighted XP distribution.
 */
export function determineCharacterClass(
  totals: ContributionTotals,
): CharacterClass {
  if (totals.totalContributions <= STORY_CONFIG.newPlayerMaxContributions) {
    return CHARACTER_CLASSES["new-player"];
  }

  const weighted: Array<{ classId: CharacterClassId; score: number }> = [
    { classId: "commit-knight", score: totals.commits * XP_WEIGHTS.commit },
    { classId: "pr-wizard", score: totals.prs * XP_WEIGHTS.pr },
    { classId: "review-guardian", score: totals.reviews * XP_WEIGHTS.review },
    { classId: "bug-hunter", score: totals.issues * XP_WEIGHTS.issue },
  ];

  const totalWeighted = weighted.reduce((sum, item) => sum + item.score, 0);
  if (totalWeighted <= 0) {
    return CHARACTER_CLASSES["all-rounder"];
  }

  const sorted = [...weighted].sort((a, b) => b.score - a.score);
  const topShare = sorted[0].score / totalWeighted;
  const secondShare = sorted[1].score / totalWeighted;

  if (
    topShare >= CLASS_SELECTION_RULES.specialistMinShare &&
    topShare - secondShare >= CLASS_SELECTION_RULES.specialistMinLead
  ) {
    return CHARACTER_CLASSES[sorted[0].classId];
  }

  return CHARACTER_CLASSES["all-rounder"];
}

/**
 * Pure top-level pipeline: transforms raw GitHub (or mock) data into
 * complete computed stats for the 10-stage Terminal Arcade story and share card.
 */
export function computeWrapStats(raw: RawGitHubWrapData): ComputedWrapStats {
  const days = flattenCalendarDays(raw.calendar);
  const streaks = computeStreaks(days);
  const busiestDay = findBusiestDay(days);
  const busiestMonth = findBusiestMonth(days);
  const weekendPercentage = computeWeekendPercentage(days);
  const weekdayTotals = computeWeekdayTotals(days);
  const favoriteWeekday = findFavoriteWeekday(weekdayTotals);
  const totalStars = raw.topRepositories.reduce(
    (sum, repo) => sum + repo.stargazerCount,
    0,
  );

  const totalCalendarContributions = days.reduce(
    (sum, d) => sum + d.contributionCount,
    0,
  );

  const topRepositories = selectTopRepositories(
    raw.topRepositories,
    STORY_CONFIG.maxLeaderboardRepos,
  );
  const allLanguages = aggregateLanguages(raw.topRepositories);
  const topLanguages = allLanguages.slice(0, STORY_CONFIG.maxInventoryLanguages);

  const xp = calculateXp(raw.totals);
  const levelInfo = calculateLevel(xp);

  const achievements = evaluateAchievements({
    totals: raw.totals,
    streaks,
    uniqueLanguageCount: allLanguages.length,
    weekendPercentage,
    totalCalendarContributions,
    busiestMonth,
  });

  const characterClass = determineCharacterClass(raw.totals);
  const isNewPlayer =
    raw.totals.totalContributions <= STORY_CONFIG.newPlayerMaxContributions;

  return {
    username: raw.username,
    avatarUrl: raw.avatarUrl,
    year: raw.year,
    isDemo: raw.isDemo,
    isNewPlayer,
    totals: raw.totals,
    xp,
    level: levelInfo.level,
    xpForCurrentLevel: levelInfo.xpForCurrentLevel,
    xpForNextLevel: levelInfo.xpForNextLevel,
    xpProgressPercent: levelInfo.xpProgressPercent,
    streaks,
    busiestDay,
    busiestMonth,
    weekendPercentage,
    weekdayTotals,
    favoriteWeekday,
    totalStars,
    topRepositories,
    topLanguages,
    achievements,
    characterClass,
  };
}
