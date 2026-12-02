import type {
  ContributionWeek,
  RawGitHubWrapData,
  RepositorySummary,
  WrapError,
} from "@/types/github-wrap";

const GITHUB_GRAPHQL_ENDPOINT = "https://api.github.com/graphql";

/**
 * GraphQL query fetching only public-safe contribution metrics and public
 * repositories. Private repository names and details are never requested.
 */
export const GITHUB_WRAP_QUERY = `
  query GitHubWrapStats($from: DateTime!, $to: DateTime!) {
    viewer {
      login
      avatarUrl
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalPullRequestReviewContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
            }
          }
        }
      }
      repositories(
        first: 20
        privacy: PUBLIC
        ownerAffiliations: [OWNER]
        isFork: false
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        nodes {
          nameWithOwner
          url
          description
          isPrivate
          stargazerCount
          forkCount
          primaryLanguage {
            name
            color
          }
          languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
                color
              }
            }
          }
        }
      }
    }
  }
`;

export interface GraphQLViewerPayload {
  login: string;
  avatarUrl: string;
  contributionsCollection: {
    totalCommitContributions: number;
    totalPullRequestContributions: number;
    totalIssueContributions: number;
    totalPullRequestReviewContributions: number;
    contributionCalendar: {
      totalContributions: number;
      weeks: ContributionWeek[];
    };
  };
  repositories: {
    nodes: Array<{
      nameWithOwner: string;
      url: string;
      description: string | null;
      isPrivate: boolean;
      stargazerCount: number;
      forkCount: number;
      primaryLanguage: { name: string; color: string | null } | null;
      languages: {
        edges: Array<{
          size: number;
          node: { name: string; color: string | null };
        }>;
      };
    } | null>;
  };
}

export function buildYearDateRange(now: Date = new Date()): {
  year: number;
  from: string;
  to: string;
} {
  const year = now.getUTCFullYear();
  return {
    year,
    from: `${year}-01-01T00:00:00Z`,
    to: now.toISOString(),
  };
}

export function mapViewerToRawWrapData(
  viewer: GraphQLViewerPayload,
  year: number,
  dateRange: { from: string; to: string },
): RawGitHubWrapData {
  const cc = viewer.contributionsCollection;

  // Defense-in-depth: exclude any private repository even though query requests privacy: PUBLIC
  const publicRepos: RepositorySummary[] = viewer.repositories.nodes
    .filter((node): node is NonNullable<typeof node> =>
      Boolean(node && !node.isPrivate),
    )
    .map((repo) => ({
      nameWithOwner: repo.nameWithOwner,
      url: repo.url,
      description: repo.description,
      stargazerCount: repo.stargazerCount,
      forkCount: repo.forkCount,
      primaryLanguage: repo.primaryLanguage,
      languages: repo.languages.edges.map((edge) => ({
        name: edge.node.name,
        color: edge.node.color,
        size: edge.size,
      })),
    }));

  return {
    username: viewer.login,
    avatarUrl: viewer.avatarUrl,
    year,
    dateRange,
    totals: {
      commits: cc.totalCommitContributions,
      prs: cc.totalPullRequestContributions,
      issues: cc.totalIssueContributions,
      reviews: cc.totalPullRequestReviewContributions,
      totalContributions: cc.contributionCalendar.totalContributions,
    },
    calendar: cc.contributionCalendar.weeks,
    topRepositories: publicRepos,
    isDemo: false,
  };
}

export function classifyGitHubError(
  status: number,
  detail: string,
): WrapError {
  const normalized = detail.toLowerCase();

  if (status === 401 || normalized.includes("bad credentials")) {
    return {
      code: "EXPIRED_TOKEN",
      title: "COIN TIMED OUT",
      message: "Your GitHub session token expired or was revoked.",
      hint: "Sign in with GitHub again to insert a fresh coin.",
    };
  }

  if (
    status === 403 ||
    status === 429 ||
    normalized.includes("rate limit") ||
    normalized.includes("secondary rate")
  ) {
    return {
      code: "RATE_LIMITED",
      title: "ARCADE QUEUE FULL",
      message: "GitHub API rate limit reached for this token.",
      hint: "Wait a few minutes and retry, or play Demo Mode right now.",
    };
  }

  return {
    code: "API_ERROR",
    title: "SIGNAL LOST",
    message: "Could not read your stats from the GitHub GraphQL terminal.",
    hint: "Check your connection and retry, or try Demo Mode.",
  };
}

export class GitHubWrapFetchError extends Error {
  readonly wrapError: WrapError;
  readonly status: number;

  constructor(wrapError: WrapError, status: number) {
    super(wrapError.message);
    this.wrapError = wrapError;
    this.status = status;
  }
}

/**
 * Server-only GitHub GraphQL fetch. Never call this from client components.
 */
export async function fetchGitHubWrapData(
  accessToken: string,
  now: Date = new Date(),
): Promise<RawGitHubWrapData> {
  const { year, from, to } = buildYearDateRange(now);

  let response: Response;
  try {
    response = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "User-Agent": "github-wrap-terminal-arcade",
      },
      body: JSON.stringify({
        query: GITHUB_WRAP_QUERY,
        variables: { from, to },
      }),
      cache: "no-store",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Network error";
    throw new GitHubWrapFetchError(classifyGitHubError(502, msg), 502);
  }

  if (!response.ok) {
    const bodyText = await response.text().catch(() => "");
    throw new GitHubWrapFetchError(
      classifyGitHubError(response.status, bodyText),
      response.status,
    );
  }

  const json = (await response.json()) as {
    data?: { viewer?: GraphQLViewerPayload };
    errors?: Array<{ message?: string; type?: string }>;
  };

  if (json.errors && json.errors.length > 0) {
    const combined = json.errors.map((e) => e.message ?? "").join("; ");
    const statusHint = combined.toLowerCase().includes("rate") ? 429 : 502;
    throw new GitHubWrapFetchError(
      classifyGitHubError(statusHint, combined),
      statusHint,
    );
  }

  if (!json.data?.viewer) {
    throw new GitHubWrapFetchError(
      classifyGitHubError(502, "Missing viewer payload"),
      502,
    );
  }

  return mapViewerToRawWrapData(json.data.viewer, year, { from, to });
}
