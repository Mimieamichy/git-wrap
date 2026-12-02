import type {
  AchievementId,
  CharacterClass,
  CharacterClassId,
} from "@/types/github-wrap";

/**
 * GITHUB WRAP — GAME RULES CONFIG
 *
 * All XP weights, level formulas, achievement thresholds, character class
 * rules, and story playback timings live in this single file so you can
 * tune the game balance without touching calculation or UI code.
 */

export const XP_WEIGHTS = {
  commit: 10,
  pr: 30,
  review: 20,
  issue: 15,
} as const;

export const LEVEL_FORMULA = {
  /** Level = floor(sqrt(XP / xpPerUnit)) + 1 */
  xpPerUnit: 100,
} as const;

export const STORY_CONFIG = {
  /** Auto-advance delay in milliseconds after stage animations complete */
  autoAdvanceMs: 6000,
  /** Total number of playable story stages */
  stageCount: 10,
  /**
   * Players at or below this total contribution count receive the
   * encouraging "New Player" class and gentle onboarding copy.
   */
  newPlayerMaxContributions: 5,
  /** Maximum repositories shown on the Leaderboard stage */
  maxLeaderboardRepos: 5,
  /** Maximum languages shown in the Inventory stage */
  maxInventoryLanguages: 6,
} as const;

export interface AchievementRule {
  id: AchievementId;
  title: string;
  description: string;
  /** Short ASCII/pixel-friendly badge code */
  badge: string;
  /** Threshold value documented for display and tuning */
  threshold: number;
}

export const ACHIEVEMENT_RULES: AchievementRule[] = [
  {
    id: "first-blood",
    title: "FIRST BLOOD",
    description: "Logged your first contribution of the year.",
    badge: "LVL1",
    threshold: 1,
  },
  {
    id: "on-fire",
    title: "ON FIRE",
    description: "Maintained a 7-day contribution streak.",
    badge: "STRK7",
    threshold: 7,
  },
  {
    id: "unstoppable",
    title: "UNSTOPPABLE",
    description: "Maintained a 30-day contribution streak.",
    badge: "STRK30",
    threshold: 30,
  },
  {
    id: "polyglot",
    title: "POLYGLOT",
    description: "Used 5 or more languages across your top repos.",
    badge: "LANG5",
    threshold: 5,
  },
  {
    id: "reviewer",
    title: "REVIEWER",
    description: "Completed 50 or more pull request reviews.",
    badge: "REV50",
    threshold: 50,
  },
  {
    id: "weekend-warrior",
    title: "WEEKEND WARRIOR",
    description: "30%+ of your calendar contributions happened on weekends.",
    badge: "WKND",
    threshold: 30,
  },
  {
    id: "century",
    title: "CENTURY",
    description: "Shipped 100+ contributions in a single month.",
    badge: "100M",
    threshold: 100,
  },
];

/**
 * Minimum total calendar contributions required before Weekend Warrior
 * can unlock, preventing a single Saturday commit from triggering 100%.
 */
export const WEEKEND_WARRIOR_MIN_CONTRIBUTIONS = 10;

export const CHARACTER_CLASSES: Record<CharacterClassId, CharacterClass> = {
  "new-player": {
    id: "new-player",
    name: "NEW PLAYER",
    tagline: "INSERT COIN TO BEGIN",
    flavorText:
      "Every legend starts at 0 XP. Your terminal is booted and your next commit is waiting.",
    accentColor: "cyan",
  },
  "commit-knight": {
    id: "commit-knight",
    name: "COMMIT KNIGHT",
    tagline: "STEADY BLADE, DAILY PUSH",
    flavorText:
      "You forge progress one clean commit at a time, keeping the main branch alive.",
    accentColor: "green",
  },
  "pr-wizard": {
    id: "pr-wizard",
    name: "PR WIZARD",
    tagline: "MASTER OF MERGE SPELLS",
    flavorText:
      "You conjure features into branches and land pull requests with surgical precision.",
    accentColor: "cyan",
  },
  "review-guardian": {
    id: "review-guardian",
    name: "REVIEW GUARDIAN",
    tagline: "SHIELD OF THE CODEBASE",
    flavorText:
      "No bug slips past your watch. Your thoughtful reviews level up the whole party.",
    accentColor: "magenta",
  },
  "bug-hunter": {
    id: "bug-hunter",
    name: "BUG HUNTER",
    tagline: "TRACKER OF EDGE CASES",
    flavorText:
      "You spot anomalies in the matrix, file crisp issues, and clear the backlog.",
    accentColor: "amber",
  },
  "all-rounder": {
    id: "all-rounder",
    name: "ALL-ROUNDER",
    tagline: "BALANCED ARCADE HERO",
    flavorText:
      "Commits, PRs, reviews, and issues — you play every role on the cabinet.",
    accentColor: "amber",
  },
};

/**
 * Share thresholds used by `determineCharacterClass` to decide if a single
 * activity type dominates the player's year, or if they are an All-Rounder.
 * Shares are calculated over weighted XP so high-effort actions (PRs/reviews)
 * are fairly represented alongside raw commit counts.
 */
export const CLASS_SELECTION_RULES = {
  /** Minimum share of total XP (0..1) to claim a specialist class */
  specialistMinShare: 0.42,
  /** Minimum lead over the second-highest category share (0..1) */
  specialistMinLead: 0.1,
} as const;
