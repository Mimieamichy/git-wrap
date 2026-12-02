import type {
  ContributionDay,
  ContributionWeek,
  RawGitHubWrapData,
} from "@/types/github-wrap";

/**
 * Deterministic pseudo-random helper so demo mode produces identical,
 * reproducible stats across server, client, and tests.
 */
function seededValue(index: number): number {
  const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates a realistic year-to-date contribution calendar starting Jan 1
 * of `year` up to `endDateIso` (YYYY-MM-DD).
 */
function buildDemoCalendar(year: number, endDateIso: string): ContributionWeek[] {
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(`${endDateIso}T00:00:00Z`);
  const weeks: ContributionWeek[] = [];

  let currentWeek: ContributionDay[] = [];
  const cursor = new Date(start);
  let dayIndex = 0;

  while (cursor <= end) {
    const weekday = cursor.getUTCDay();
    const month = cursor.getUTCMonth();
    const iso = cursor.toISOString().slice(0, 10);

    // Create a noticeable 18-day streak in May (month === 4) and busy October (month === 9)
    let count = 0;
    const dayOfMonth = cursor.getUTCDate();

    if (month === 4 && dayOfMonth >= 5 && dayOfMonth <= 22) {
      count = 3 + Math.floor(seededValue(dayIndex) * 7);
    } else if (month === 9) {
      // High-output month (> 100 contributions) to trigger Century
      count = weekday === 0 ? 2 : 4 + Math.floor(seededValue(dayIndex) * 6);
    } else if (weekday === 0 || weekday === 6) {
      // Weekend activity (~30%+ overall)
      count = seededValue(dayIndex) > 0.28 ? 2 + Math.floor(seededValue(dayIndex + 7) * 5) : 0;
    } else {
      count = seededValue(dayIndex) > 0.35 ? 1 + Math.floor(seededValue(dayIndex + 3) * 5) : 0;
    }

    // Peak busiest day on Oct 14
    if (month === 9 && dayOfMonth === 14) {
      count = 24;
    }

    currentWeek.push({
      date: iso,
      contributionCount: count,
      weekday,
    });

    if (weekday === 6) {
      weeks.push({ contributionDays: currentWeek });
      currentWeek = [];
    }

    cursor.setUTCDate(cursor.getUTCDate() + 1);
    dayIndex += 1;
  }

  if (currentWeek.length > 0) {
    weeks.push({ contributionDays: currentWeek });
  }

  return weeks;
}

const DEMO_YEAR = new Date().getUTCFullYear();
const DEMO_END_ISO = `${DEMO_YEAR}-11-30`;
const DEMO_CALENDAR = buildDemoCalendar(DEMO_YEAR, DEMO_END_ISO);
const DEMO_CALENDAR_TOTAL = DEMO_CALENDAR.reduce(
  (sum, week) =>
    sum +
    week.contributionDays.reduce((wSum, d) => wSum + d.contributionCount, 0),
  0,
);

/**
 * Built-in demo dataset for unauthenticated "DEMO MODE" playback.
 * Clearly labelled `isDemo: true` and uses fictional public repositories.
 */
export const MOCK_WRAP_DATA: RawGitHubWrapData = {
  username: "arcade-player",
  avatarUrl: "",
  year: DEMO_YEAR,
  dateRange: {
    from: `${DEMO_YEAR}-01-01T00:00:00Z`,
    to: `${DEMO_END_ISO}T23:59:59Z`,
  },
  totals: {
    commits: Math.max(420, DEMO_CALENDAR_TOTAL - 142),
    prs: 68,
    issues: 24,
    reviews: 54,
    totalContributions: DEMO_CALENDAR_TOTAL,
  },
  calendar: DEMO_CALENDAR,
  topRepositories: [
    {
      nameWithOwner: "arcade-player/retro-terminal-ui",
      url: "https://github.com/arcade-player/retro-terminal-ui",
      description: "CRT shaders, pixel borders, and accessible terminal widgets",
      stargazerCount: 312,
      forkCount: 28,
      primaryLanguage: { name: "TypeScript", color: "#3178c6" },
      languages: [
        { name: "TypeScript", color: "#3178c6", size: 64000 },
        { name: "CSS", color: "#563d7c", size: 18000 },
      ],
    },
    {
      nameWithOwner: "arcade-player/chip8-wasm",
      url: "https://github.com/arcade-player/chip8-wasm",
      description: "Cycle-accurate fantasy console emulator compiled to WebAssembly",
      stargazerCount: 184,
      forkCount: 15,
      primaryLanguage: { name: "Rust", color: "#dea584" },
      languages: [
        { name: "Rust", color: "#dea584", size: 52000 },
        { name: "TypeScript", color: "#3178c6", size: 14000 },
      ],
    },
    {
      nameWithOwner: "arcade-player/gh-metrics-cli",
      url: "https://github.com/arcade-player/gh-metrics-cli",
      description: "Fast GraphQL CLI for inspecting repository velocity",
      stargazerCount: 97,
      forkCount: 9,
      primaryLanguage: { name: "Go", color: "#00ADD8" },
      languages: [
        { name: "Go", color: "#00ADD8", size: 39000 },
        { name: "Shell", color: "#89e051", size: 4200 },
      ],
    },
    {
      nameWithOwner: "arcade-player/synthwave-audio",
      url: "https://github.com/arcade-player/synthwave-audio",
      description: "Zero-dependency Web Audio 8-bit synthesizer hooks",
      stargazerCount: 64,
      forkCount: 6,
      primaryLanguage: { name: "JavaScript", color: "#f1e05a" },
      languages: [{ name: "JavaScript", color: "#f1e05a", size: 22000 }],
    },
    {
      nameWithOwner: "arcade-player/dotfiles-2026",
      url: "https://github.com/arcade-player/dotfiles-2026",
      description: "Neovim, tmux, and terminal arcade colorschemes",
      stargazerCount: 41,
      forkCount: 4,
      primaryLanguage: { name: "Lua", color: "#000080" },
      languages: [
        { name: "Lua", color: "#000080", size: 16500 },
        { name: "Shell", color: "#89e051", size: 7800 },
      ],
    },
  ],
  isDemo: true,
};

/**
 * Minimal / zero-activity fixture for testing the encouraging "New Player" edge case.
 */
export const MOCK_NEW_PLAYER_DATA: RawGitHubWrapData = {
  username: "new-challenger",
  avatarUrl: "",
  year: DEMO_YEAR,
  dateRange: {
    from: `${DEMO_YEAR}-01-01T00:00:00Z`,
    to: `${DEMO_END_ISO}T23:59:59Z`,
  },
  totals: {
    commits: 2,
    prs: 0,
    issues: 0,
    reviews: 0,
    totalContributions: 2,
  },
  calendar: [
    {
      contributionDays: [
        { date: `${DEMO_YEAR}-11-01`, contributionCount: 2, weekday: 6 },
      ],
    },
  ],
  topRepositories: [],
  isDemo: true,
};
