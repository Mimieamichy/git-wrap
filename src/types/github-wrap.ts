export interface ContributionDay {
  /** ISO date string YYYY-MM-DD */
  date: string;
  contributionCount: number;
  /** 0 = Sunday .. 6 = Saturday */
  weekday: number;
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface RepositoryLanguage {
  name: string;
  color: string | null;
  /** Byte size of code in this language within the repository */
  size: number;
}

/**
 * Public repository summary only.
 * Private repository names and details must never be stored or exposed.
 */
export interface RepositorySummary {
  nameWithOwner: string;
  url: string;
  description: string | null;
  stargazerCount: number;
  forkCount: number;
  primaryLanguage: {
    name: string;
    color: string | null;
  } | null;
  languages: RepositoryLanguage[];
}

export interface ContributionTotals {
  commits: number;
  prs: number;
  issues: number;
  reviews: number;
  totalContributions: number;
}

export interface RawGitHubWrapData {
  username: string;
  avatarUrl: string;
  year: number;
  dateRange: {
    from: string;
    to: string;
  };
  totals: ContributionTotals;
  calendar: ContributionWeek[];
  topRepositories: RepositorySummary[];
  /** True when powered by built-in demo data rather than a live GitHub login */
  isDemo: boolean;
}

export interface LanguageStat {
  name: string;
  color: string;
  totalSize: number;
  percentage: number;
  repoCount: number;
}

export interface BusiestDay {
  date: string;
  count: number;
  weekdayLabel: string;
}

export interface BusiestMonth {
  /** YYYY-MM */
  monthKey: string;
  label: string;
  count: number;
}

export interface StreakStats {
  longestStreak: number;
  longestStreakStart: string | null;
  longestStreakEnd: string | null;
  currentStreak: number;
  activeDays: number;
}

export type AchievementId =
  | "first-blood"
  | "on-fire"
  | "unstoppable"
  | "polyglot"
  | "reviewer"
  | "weekend-warrior"
  | "century";

export interface UnlockedAchievement {
  id: AchievementId;
  title: string;
  description: string;
  badge: string;
  unlockedAtMetric: string;
}

export type CharacterClassId =
  | "new-player"
  | "commit-knight"
  | "pr-wizard"
  | "review-guardian"
  | "bug-hunter"
  | "all-rounder";

export interface CharacterClass {
  id: CharacterClassId;
  name: string;
  tagline: string;
  flavorText: string;
  accentColor: "green" | "amber" | "magenta" | "cyan";
}

export interface ComputedWrapStats {
  username: string;
  avatarUrl: string;
  year: number;
  isDemo: boolean;
  isNewPlayer: boolean;
  totals: ContributionTotals;
  xp: number;
  level: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  xpProgressPercent: number;
  streaks: StreakStats;
  busiestDay: BusiestDay | null;
  busiestMonth: BusiestMonth | null;
  weekendPercentage: number;
  weekdayTotals: number[];
  favoriteWeekday: { label: string; count: number } | null;
  totalStars: number;
  topRepositories: RepositorySummary[];
  topLanguages: LanguageStat[];
  achievements: UnlockedAchievement[];
  characterClass: CharacterClass;
}

export type WrapTheme = "arcade" | "diary";

export type WrapErrorCode =
  | "EXPIRED_TOKEN"
  | "RATE_LIMITED"
  | "API_ERROR"
  | "UNAUTHORIZED";

export interface WrapError {
  code: WrapErrorCode;
  title: string;
  message: string;
  hint: string;
}
