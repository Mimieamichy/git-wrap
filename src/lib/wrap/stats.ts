import { STORY_CONFIG } from "@/config/game-rules";
import type {
  BusiestDay,
  BusiestMonth,
  ContributionDay,
  ContributionWeek,
  LanguageStat,
  RepositorySummary,
  StreakStats,
} from "@/types/github-wrap";

const WEEKDAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MS_PER_DAY = 86_400_000;

function parseUtcDateMs(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00Z`);
}

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const monthIdx = Number(monthStr) - 1;
  const monthName = MONTH_LABELS[monthIdx] ?? monthStr;
  return `${monthName} ${yearStr}`;
}

/**
 * Flattens GitHub contribution weeks into a date-sorted list of unique days.
 */
export function flattenCalendarDays(
  calendar: ContributionWeek[],
): ContributionDay[] {
  const byDate = new Map<string, ContributionDay>();

  for (const week of calendar) {
    for (const day of week.contributionDays) {
      byDate.set(day.date, day);
    }
  }

  return Array.from(byDate.values()).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}

/**
 * Computes longest streak, current streak, and active day count from sorted calendar days.
 * A streak breaks when contributionCount === 0 or when consecutive entries are > 1 UTC day apart.
 */
export function computeStreaks(days: ContributionDay[]): StreakStats {
  if (days.length === 0) {
    return {
      longestStreak: 0,
      longestStreakStart: null,
      longestStreakEnd: null,
      currentStreak: 0,
      activeDays: 0,
    };
  }

  let longestStreak = 0;
  let longestStreakStart: string | null = null;
  let longestStreakEnd: string | null = null;

  let runLength = 0;
  let runStart: string | null = null;
  let prevMs: number | null = null;
  let activeDays = 0;

  for (const day of days) {
    const dayMs = parseUtcDateMs(day.date);

    if (day.contributionCount > 0) {
      activeDays += 1;
      const isConsecutive =
        prevMs !== null && Math.round((dayMs - prevMs) / MS_PER_DAY) === 1;

      if (isConsecutive && runLength > 0) {
        runLength += 1;
      } else {
        runLength = 1;
        runStart = day.date;
      }

      if (runLength > longestStreak) {
        longestStreak = runLength;
        longestStreakStart = runStart;
        longestStreakEnd = day.date;
      }
    } else {
      runLength = 0;
      runStart = null;
    }

    prevMs = dayMs;
  }

  // Current streak: consecutive active days ending at the final day in the calendar
  let currentStreak = 0;
  let nextExpectedMs: number | null = null;

  for (let i = days.length - 1; i >= 0; i -= 1) {
    const day = days[i];
    const dayMs = parseUtcDateMs(day.date);

    if (day.contributionCount <= 0) {
      break;
    }

    if (
      nextExpectedMs !== null &&
      Math.round((nextExpectedMs - dayMs) / MS_PER_DAY) !== 1
    ) {
      break;
    }

    currentStreak += 1;
    nextExpectedMs = dayMs;
  }

  return {
    longestStreak,
    longestStreakStart,
    longestStreakEnd,
    currentStreak,
    activeDays,
  };
}

/**
 * Finds the single day with the highest contribution count.
 * Returns null if there are no contributions.
 */
export function findBusiestDay(days: ContributionDay[]): BusiestDay | null {
  let best: ContributionDay | null = null;

  for (const day of days) {
    if (day.contributionCount <= 0) continue;
    if (!best || day.contributionCount > best.contributionCount) {
      best = day;
    }
  }

  if (!best) return null;

  return {
    date: best.date,
    count: best.contributionCount,
    weekdayLabel: WEEKDAY_LABELS[best.weekday] ?? "Day",
  };
}

/**
 * Aggregates contributions by YYYY-MM and returns the highest-output month.
 * Returns null if there are no contributions.
 */
export function findBusiestMonth(
  days: ContributionDay[],
): BusiestMonth | null {
  const monthTotals = new Map<string, number>();

  for (const day of days) {
    if (day.contributionCount <= 0) continue;
    const monthKey = day.date.slice(0, 7);
    monthTotals.set(
      monthKey,
      (monthTotals.get(monthKey) ?? 0) + day.contributionCount,
    );
  }

  let bestKey: string | null = null;
  let bestCount = 0;

  for (const [monthKey, count] of monthTotals.entries()) {
    if (count > bestCount) {
      bestCount = count;
      bestKey = monthKey;
    }
  }

  if (!bestKey || bestCount <= 0) return null;

  return {
    monthKey: bestKey,
    label: formatMonthLabel(bestKey),
    count: bestCount,
  };
}

/**
 * Computes the percentage (0..100, rounded to 1 decimal place) of calendar
 * contributions that occurred on Saturday (6) or Sunday (0).
 */
export function computeWeekendPercentage(days: ContributionDay[]): number {
  let total = 0;
  let weekend = 0;

  for (const day of days) {
    total += day.contributionCount;
    if (day.weekday === 0 || day.weekday === 6) {
      weekend += day.contributionCount;
    }
  }

  if (total <= 0) return 0;
  return Math.round((weekend / total) * 1000) / 10;
}

/**
 * Sums calendar contributions by weekday (0 = Sunday .. 6 = Saturday).
 */
export function computeWeekdayTotals(days: ContributionDay[]): number[] {
  const totals = [0, 0, 0, 0, 0, 0, 0];
  for (const day of days) {
    if (day.weekday >= 0 && day.weekday <= 6) {
      totals[day.weekday] += day.contributionCount;
    }
  }
  return totals;
}

/**
 * Returns the weekday with the highest cumulative contributions, or null if empty.
 */
export function findFavoriteWeekday(
  weekdayTotals: number[],
): { label: string; count: number } | null {
  let bestIdx = -1;
  let bestCount = 0;

  for (let i = 0; i < weekdayTotals.length; i += 1) {
    if (weekdayTotals[i] > bestCount) {
      bestCount = weekdayTotals[i];
      bestIdx = i;
    }
  }

  if (bestIdx === -1 || bestCount <= 0) return null;
  return {
    label: WEEKDAY_LABELS[bestIdx] ?? "Day",
    count: bestCount,
  };
}

/**
 * Returns the top public repositories sorted by stars, then forks, then name.
 */
export function selectTopRepositories(
  repositories: RepositorySummary[],
  limit: number = STORY_CONFIG.maxLeaderboardRepos,
): RepositorySummary[] {
  return [...repositories]
    .sort((a, b) => {
      if (b.stargazerCount !== a.stargazerCount) {
        return b.stargazerCount - a.stargazerCount;
      }
      if (b.forkCount !== a.forkCount) {
        return b.forkCount - a.forkCount;
      }
      return a.nameWithOwner.localeCompare(b.nameWithOwner);
    })
    .slice(0, limit);
}

/**
 * Aggregates language byte sizes across repositories and returns sorted stats.
 * Falls back to primaryLanguage if a repository has no detailed language edges.
 */
export function aggregateLanguages(
  repositories: RepositorySummary[],
): LanguageStat[] {
  const map = new Map<
    string,
    { color: string; totalSize: number; repos: Set<string> }
  >();

  for (const repo of repositories) {
    const entries =
      repo.languages.length > 0
        ? repo.languages
        : repo.primaryLanguage
          ? [{ ...repo.primaryLanguage, size: 1 }]
          : [];

    for (const lang of entries) {
      const existing = map.get(lang.name);
      const size = Math.max(0, lang.size);
      if (existing) {
        existing.totalSize += size;
        existing.repos.add(repo.nameWithOwner);
      } else {
        map.set(lang.name, {
          color: lang.color ?? "#39FF88",
          totalSize: size,
          repos: new Set([repo.nameWithOwner]),
        });
      }
    }
  }

  const totalBytes = Array.from(map.values()).reduce(
    (sum, item) => sum + item.totalSize,
    0,
  );

  return Array.from(map.entries())
    .map(([name, info]) => ({
      name,
      color: info.color,
      totalSize: info.totalSize,
      percentage:
        totalBytes > 0
          ? Math.round((info.totalSize / totalBytes) * 1000) / 10
          : 0,
      repoCount: info.repos.size,
    }))
    .sort((a, b) => {
      if (b.totalSize !== a.totalSize) return b.totalSize - a.totalSize;
      return a.name.localeCompare(b.name);
    });
}
