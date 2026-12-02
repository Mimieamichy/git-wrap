import { describe, expect, it } from "vitest";
import { MOCK_NEW_PLAYER_DATA, MOCK_WRAP_DATA } from "@/data/mock-wrap";
import {
  calculateLevel,
  calculateXp,
  computeWrapStats,
  determineCharacterClass,
  evaluateAchievements,
} from "@/lib/wrap/game";

describe("calculateXp and calculateLevel", () => {
  it("computes XP using configured weights (10/30/20/15)", () => {
    const xp = calculateXp({
      commits: 10,
      prs: 2,
      reviews: 3,
      issues: 4,
      totalContributions: 19,
    });
    // 10*10 + 2*30 + 3*20 + 4*15 = 100 + 60 + 60 + 60 = 280
    expect(xp).toBe(280);
  });

  it("computes level = floor(sqrt(XP / 100)) + 1 and progress", () => {
    expect(calculateLevel(0)).toEqual({
      level: 1,
      xpForCurrentLevel: 0,
      xpForNextLevel: 100,
      xpProgressPercent: 0,
    });

    expect(calculateLevel(100)).toEqual({
      level: 2,
      xpForCurrentLevel: 100,
      xpForNextLevel: 400,
      xpProgressPercent: 0,
    });

    expect(calculateLevel(250)).toEqual({
      level: 2,
      xpForCurrentLevel: 100,
      xpForNextLevel: 400,
      xpProgressPercent: 50,
    });

    expect(calculateLevel(400).level).toBe(3);
  });
});

describe("evaluateAchievements", () => {
  it("returns no achievements for zero activity", () => {
    const unlocked = evaluateAchievements({
      totals: { commits: 0, prs: 0, reviews: 0, issues: 0, totalContributions: 0 },
      streaks: {
        longestStreak: 0,
        longestStreakStart: null,
        longestStreakEnd: null,
        currentStreak: 0,
        activeDays: 0,
      },
      uniqueLanguageCount: 0,
      weekendPercentage: 0,
      totalCalendarContributions: 0,
      busiestMonth: null,
    });

    expect(unlocked).toEqual([]);
  });

  it("unlocks all 7 achievements when thresholds are met", () => {
    const unlocked = evaluateAchievements({
      totals: {
        commits: 200,
        prs: 20,
        reviews: 50,
        issues: 10,
        totalContributions: 280,
      },
      streaks: {
        longestStreak: 30,
        longestStreakStart: "2026-04-01",
        longestStreakEnd: "2026-04-30",
        currentStreak: 5,
        activeDays: 120,
      },
      uniqueLanguageCount: 5,
      weekendPercentage: 35,
      totalCalendarContributions: 200,
      busiestMonth: {
        monthKey: "2026-10",
        label: "October 2026",
        count: 110,
      },
    });

    expect(unlocked.map((a) => a.id)).toEqual([
      "first-blood",
      "on-fire",
      "unstoppable",
      "polyglot",
      "reviewer",
      "weekend-warrior",
      "century",
    ]);
  });

  it("does not unlock weekend-warrior below minimum contribution threshold", () => {
    const unlocked = evaluateAchievements({
      totals: { commits: 3, prs: 0, reviews: 0, issues: 0, totalContributions: 3 },
      streaks: {
        longestStreak: 1,
        longestStreakStart: "2026-05-02",
        longestStreakEnd: "2026-05-02",
        currentStreak: 0,
        activeDays: 1,
      },
      uniqueLanguageCount: 1,
      weekendPercentage: 100,
      totalCalendarContributions: 3,
      busiestMonth: {
        monthKey: "2026-05",
        label: "May 2026",
        count: 3,
      },
    });

    expect(unlocked.map((a) => a.id)).toEqual(["first-blood"]);
  });
});

describe("determineCharacterClass", () => {
  it("assigns new-player for zero or very low activity", () => {
    expect(
      determineCharacterClass({
        commits: 2,
        prs: 0,
        reviews: 0,
        issues: 0,
        totalContributions: 2,
      }).id,
    ).toBe("new-player");
  });

  it("assigns specialist classes when one category dominates", () => {
    expect(
      determineCharacterClass({
        commits: 100,
        prs: 2,
        reviews: 1,
        issues: 1,
        totalContributions: 104,
      }).id,
    ).toBe("commit-knight");

    expect(
      determineCharacterClass({
        commits: 10,
        prs: 30,
        reviews: 2,
        issues: 1,
        totalContributions: 43,
      }).id,
    ).toBe("pr-wizard");

    expect(
      determineCharacterClass({
        commits: 10,
        prs: 2,
        reviews: 40,
        issues: 1,
        totalContributions: 53,
      }).id,
    ).toBe("review-guardian");

    expect(
      determineCharacterClass({
        commits: 10,
        prs: 1,
        reviews: 1,
        issues: 40,
        totalContributions: 52,
      }).id,
    ).toBe("bug-hunter");
  });

  it("assigns all-rounder when activity is balanced", () => {
    expect(
      determineCharacterClass({
        commits: 20, // 200 xp
        prs: 7, // 210 xp
        reviews: 10, // 200 xp
        issues: 12, // 180 xp
        totalContributions: 49,
      }).id,
    ).toBe("all-rounder");
  });
});

describe("computeWrapStats integration with mock fixtures", () => {
  it("computes complete stats for demo data", () => {
    const stats = computeWrapStats(MOCK_WRAP_DATA);

    expect(stats.isDemo).toBe(true);
    expect(stats.isNewPlayer).toBe(false);
    expect(stats.level).toBeGreaterThan(1);
    expect(stats.streaks.longestStreak).toBeGreaterThanOrEqual(18);
    expect(stats.busiestDay?.count).toBe(24);
    expect(stats.topRepositories).toHaveLength(5);
    expect(stats.topLanguages.length).toBeGreaterThanOrEqual(5);
    expect(stats.achievements.map((a) => a.id)).toContain("polyglot");
    expect(stats.achievements.map((a) => a.id)).toContain("century");
  });

  it("handles new-player mock fixture gracefully", () => {
    const stats = computeWrapStats(MOCK_NEW_PLAYER_DATA);

    expect(stats.isNewPlayer).toBe(true);
    expect(stats.characterClass.id).toBe("new-player");
    expect(stats.topRepositories).toEqual([]);
    expect(stats.topLanguages).toEqual([]);
    expect(stats.achievements.map((a) => a.id)).toEqual(["first-blood"]);
  });
});
