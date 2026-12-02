import { describe, expect, it } from "vitest";
import {
  buildYearDateRange,
  classifyGitHubError,
  mapViewerToRawWrapData,
  type GraphQLViewerPayload,
} from "@/lib/github/graphql";

describe("buildYearDateRange", () => {
  it("builds range from Jan 1 of the current UTC year to now", () => {
    const now = new Date("2026-08-15T12:30:00.000Z");
    expect(buildYearDateRange(now)).toEqual({
      year: 2026,
      from: "2026-01-01T00:00:00Z",
      to: "2026-08-15T12:30:00.000Z",
    });
  });
});

describe("mapViewerToRawWrapData", () => {
  it("excludes private repositories and maps public stats cleanly", () => {
    const viewer: GraphQLViewerPayload = {
      login: "octo-arcade",
      avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
      contributionsCollection: {
        totalCommitContributions: 42,
        totalPullRequestContributions: 7,
        totalIssueContributions: 3,
        totalPullRequestReviewContributions: 9,
        contributionCalendar: {
          totalContributions: 61,
          weeks: [
            {
              contributionDays: [
                { date: "2026-01-02", contributionCount: 4, weekday: 5 },
              ],
            },
          ],
        },
      },
      repositories: {
        nodes: [
          {
            nameWithOwner: "octo-arcade/secret-repo",
            url: "https://github.com/octo-arcade/secret-repo",
            description: "Should never appear",
            isPrivate: true,
            stargazerCount: 999,
            forkCount: 0,
            primaryLanguage: { name: "TypeScript", color: "#3178c6" },
            languages: { edges: [] },
          },
          {
            nameWithOwner: "octo-arcade/public-game",
            url: "https://github.com/octo-arcade/public-game",
            description: "Public arcade game",
            isPrivate: false,
            stargazerCount: 25,
            forkCount: 4,
            primaryLanguage: { name: "Rust", color: "#dea584" },
            languages: {
              edges: [
                { size: 5000, node: { name: "Rust", color: "#dea584" } },
              ],
            },
          },
        ],
      },
    };

    const result = mapViewerToRawWrapData(viewer, 2026, {
      from: "2026-01-01T00:00:00Z",
      to: "2026-08-15T12:30:00.000Z",
    });

    expect(result.isDemo).toBe(false);
    expect(result.username).toBe("octo-arcade");
    expect(result.topRepositories).toHaveLength(1);
    expect(result.topRepositories[0].nameWithOwner).toBe(
      "octo-arcade/public-game",
    );
    expect(result.totals.commits).toBe(42);
    expect(result.totals.totalContributions).toBe(61);
  });
});

describe("classifyGitHubError", () => {
  it("classifies 401 as EXPIRED_TOKEN", () => {
    expect(classifyGitHubError(401, "Bad credentials").code).toBe(
      "EXPIRED_TOKEN",
    );
  });

  it("classifies 403/429 rate limit as RATE_LIMITED", () => {
    expect(classifyGitHubError(403, "API rate limit exceeded").code).toBe(
      "RATE_LIMITED",
    );
    expect(classifyGitHubError(429, "Too many requests").code).toBe(
      "RATE_LIMITED",
    );
  });

  it("classifies unknown failures as API_ERROR", () => {
    expect(classifyGitHubError(500, "Internal Server Error").code).toBe(
      "API_ERROR",
    );
  });
});
