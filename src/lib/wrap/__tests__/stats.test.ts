import { describe, expect, it } from "vitest";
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
} from "@/lib/wrap/stats";
import type { ContributionDay, RepositorySummary } from "@/types/github-wrap";

function makeDay(date: string, count: number): ContributionDay {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return { date, contributionCount: count, weekday };
}

describe("flattenCalendarDays", () => {
  it("flattens, deduplicates, and sorts calendar days chronologically", () => {
    const result = flattenCalendarDays([
      {
        contributionDays: [makeDay("2026-03-03", 2), makeDay("2026-03-01", 4)],
      },
      {
        contributionDays: [makeDay("2026-03-02", 1), makeDay("2026-03-01", 5)],
      },
    ]);

    expect(result.map((d) => d.date)).toEqual([
      "2026-03-01",
      "2026-03-02",
      "2026-03-03",
    ]);
    expect(result[0].contributionCount).toBe(5);
  });
});

describe("computeStreaks", () => {
  it("returns zeros for an empty calendar", () => {
    expect(computeStreaks([])).toEqual({
      longestStreak: 0,
      longestStreakStart: null,
      longestStreakEnd: null,
      currentStreak: 0,
      activeDays: 0,
    });
  });

  it("computes longest streak, current streak, and active days", () => {
    const days = [
      makeDay("2026-05-01", 2),
      makeDay("2026-05-02", 3),
      makeDay("2026-05-03", 1),
      makeDay("2026-05-04", 0),
      makeDay("2026-05-05", 4),
      makeDay("2026-05-06", 2),
    ];

    expect(computeStreaks(days)).toEqual({
      longestStreak: 3,
      longestStreakStart: "2026-05-01",
      longestStreakEnd: "2026-05-03",
      currentStreak: 2,
      activeDays: 5,
    });
  });

  it("breaks streak when there is a missing calendar day gap", () => {
    const days = [
      makeDay("2026-05-01", 2),
      makeDay("2026-05-02", 2),
      // 2026-05-03 missing
      makeDay("2026-05-04", 2),
    ];

    const streaks = computeStreaks(days);
    expect(streaks.longestStreak).toBe(2);
    expect(streaks.currentStreak).toBe(1);
    expect(streaks.activeDays).toBe(3);
  });
});

describe("findBusiestDay and findBusiestMonth", () => {
  it("returns null when all days have zero contributions", () => {
    const days = [makeDay("2026-01-01", 0), makeDay("2026-01-02", 0)];
    expect(findBusiestDay(days)).toBeNull();
    expect(findBusiestMonth(days)).toBeNull();
  });

  it("identifies the busiest day and busiest month", () => {
    const days = [
      makeDay("2026-02-10", 5),
      makeDay("2026-02-11", 12),
      makeDay("2026-03-05", 9),
      makeDay("2026-03-06", 9),
    ];

    expect(findBusiestDay(days)).toEqual({
      date: "2026-02-11",
      count: 12,
      weekdayLabel: "Wednesday",
    });

    expect(findBusiestMonth(days)).toEqual({
      monthKey: "2026-03",
      label: "March 2026",
      count: 18,
    });
  });
});

describe("computeWeekendPercentage", () => {
  it("returns 0 for empty or zero-activity days", () => {
    expect(computeWeekendPercentage([])).toBe(0);
    expect(computeWeekendPercentage([makeDay("2026-05-02", 0)])).toBe(0);
  });

  it("computes weekend share accurately", () => {
    // 2026-05-02 is Saturday, 2026-05-03 is Sunday, 2026-05-04 is Monday
    const days = [
      makeDay("2026-05-02", 3),
      makeDay("2026-05-03", 1),
      makeDay("2026-05-04", 6),
    ];

    expect(computeWeekendPercentage(days)).toBe(40);
  });
});

describe("computeWeekdayTotals and findFavoriteWeekday", () => {
  it("computes weekday totals and identifies the top coding weekday", () => {
    // 2026-05-02 Sat(6), 2026-05-03 Sun(0), 2026-05-04 Mon(1)
    const days = [
      makeDay("2026-05-02", 3),
      makeDay("2026-05-03", 1),
      makeDay("2026-05-04", 7),
    ];

    const totals = computeWeekdayTotals(days);
    expect(totals).toEqual([1, 7, 0, 0, 0, 0, 3]);
    expect(findFavoriteWeekday(totals)).toEqual({
      label: "Monday",
      count: 7,
    });
    expect(findFavoriteWeekday([0, 0, 0, 0, 0, 0, 0])).toBeNull();
  });
});

describe("selectTopRepositories and aggregateLanguages", () => {
  const repos: RepositorySummary[] = [
    {
      nameWithOwner: "dev/alpha",
      url: "https://github.com/dev/alpha",
      description: null,
      stargazerCount: 10,
      forkCount: 2,
      primaryLanguage: { name: "TypeScript", color: "#3178c6" },
      languages: [
        { name: "TypeScript", color: "#3178c6", size: 800 },
        { name: "CSS", color: "#563d7c", size: 200 },
      ],
    },
    {
      nameWithOwner: "dev/beta",
      url: "https://github.com/dev/beta",
      description: null,
      stargazerCount: 50,
      forkCount: 5,
      primaryLanguage: { name: "Rust", color: "#dea584" },
      languages: [{ name: "Rust", color: "#dea584", size: 1000 }],
    },
  ];

  it("sorts repositories by stars descending and respects limit", () => {
    const top = selectTopRepositories(repos, 1);
    expect(top).toHaveLength(1);
    expect(top[0].nameWithOwner).toBe("dev/beta");
  });

  it("aggregates language sizes and percentages across repositories", () => {
    const langs = aggregateLanguages(repos);
    expect(langs).toEqual([
      {
        name: "Rust",
        color: "#dea584",
        totalSize: 1000,
        percentage: 50,
        repoCount: 1,
      },
      {
        name: "TypeScript",
        color: "#3178c6",
        totalSize: 800,
        percentage: 40,
        repoCount: 1,
      },
      {
        name: "CSS",
        color: "#563d7c",
        totalSize: 200,
        percentage: 10,
        repoCount: 1,
      },
    ]);
  });

  it("returns empty array when no repositories exist", () => {
    expect(selectTopRepositories([])).toEqual([]);
    expect(aggregateLanguages([])).toEqual([]);
  });
});
