import type {
  ActivityTotals,
  ContributionDay,
  ContributionStats,
  GitHubProfile,
  LanguageStat,
  Repository,
} from '../types/profile';
import {
  createFallbackProfile,
  createFallbackRepos,
  generateSeededContributions,
  getLanguageColor,
} from '../data/fallbackData';

export interface GitHubFetchResult {
  profile: GitHubProfile;
  repos: Repository[];
  contributions: ContributionDay[];
  contributionsSource: 'live' | 'estimated';
  activityTotals: ActivityTotals;
}

interface RawGitHubUser {
  login: string;
  name?: string | null;
  avatar_url?: string;
  bio?: string | null;
  location?: string | null;
  company?: string | null;
  blog?: string | null;
  html_url?: string;
  followers?: number;
  following?: number;
  public_repos?: number;
  created_at?: string;
}

interface RawGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description?: string | null;
  language?: string | null;
  stargazers_count?: number;
  forks_count?: number;
  open_issues_count?: number;
  topics?: string[];
  homepage?: string | null;
  html_url: string;
  updated_at?: string;
  fork?: boolean;
}

interface RawContributionResponse {
  total?: Record<string, number>;
  contributions?: Array<{
    date: string;
    count: number;
    level: number;
  }>;
}

interface RawSearchIssuesResponse {
  total_count?: number;
}

export function estimateActivityTotals(
  repos: Repository[],
  contributions: ContributionDay[]
): ActivityTotals {
  const totalContrib = contributions.reduce((sum, d) => sum + d.count, 0);
  const openIssuesSum = repos.reduce((sum, r) => sum + r.openIssues, 0);
  const pullRequests = Math.max(8, Math.round(totalContrib * 0.09) + Math.round(repos.length * 1.5));
  const issues = Math.max(4, openIssuesSum + Math.round(totalContrib * 0.04));
  return { pullRequests, issues, source: 'estimated' };
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      const error = new Error(`Request failed (${res.status})`) as Error & { status?: number };
      error.status = res.status;
      throw error;
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export function normalizeUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export async function fetchGitHubBundle(usernameInput: string): Promise<GitHubFetchResult> {
  const username = usernameInput.trim().replace(/^@/, '');
  if (!username) {
    throw new Error('Please enter a GitHub username.');
  }

  try {
    const [user, rawRepos] = await Promise.all([
      fetchJsonWithTimeout<RawGitHubUser>(
        `https://api.github.com/users/${encodeURIComponent(username)}`
      ),
      fetchJsonWithTimeout<RawGitHubRepo[]>(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`
      ),
    ]);

    const sortedRepos = [...rawRepos]
      .sort((a, b) => {
        const starDiff = (b.stargazers_count || 0) - (a.stargazers_count || 0);
        if (starDiff !== 0) return starDiff;
        const forkDiff = (b.forks_count || 0) - (a.forks_count || 0);
        if (forkDiff !== 0) return forkDiff;
        return new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime();
      })
      .map((repo, idx): Repository => {
        const lang = repo.language || 'Other';
        return {
          id: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          description:
            repo.description?.trim() || 'Explore the source code, history, and documentation on GitHub.',
          language: lang,
          languageColor: getLanguageColor(lang),
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0,
          openIssues: repo.open_issues_count || 0,
          topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 6) : [],
          homepage: normalizeUrl(repo.homepage),
          htmlUrl: repo.html_url,
          updatedAt: repo.updated_at || new Date().toISOString(),
          pinned: idx < 3 && !repo.fork,
        };
      });

    // Fetch live contribution heatmap from public endpoint, falling back to estimated calendar
    let contributions: ContributionDay[] = [];
    let contributionsSource: 'live' | 'estimated' = 'estimated';
    try {
      const contribData = await fetchJsonWithTimeout<RawContributionResponse>(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user.login)}?y=last`,
        7000
      );
      if (Array.isArray(contribData.contributions) && contribData.contributions.length > 0) {
        contributions = contribData.contributions.slice(-365).map((entry) => {
          const clamped = Math.min(4, Math.max(0, Number(entry.level) || 0)) as 0 | 1 | 2 | 3 | 4;
          return {
            date: entry.date,
            count: Math.max(0, Number(entry.count) || 0),
            level: clamped,
          };
        });
        contributionsSource = 'live';
      }
    } catch {
      contributions = generateSeededContributions(user.login, 0.85);
    }

    if (contributions.length === 0) {
      contributions = generateSeededContributions(user.login, 0.85);
    }

    const profile: GitHubProfile = {
      login: user.login,
      name: user.name?.trim() || user.login,
      avatarUrl: user.avatar_url || '',
      bio:
        user.bio?.trim() ||
        'Developer crafting software and sharing open-source repositories on GitHub.',
      location: user.location?.trim() || '',
      company: user.company?.trim() || '',
      blog: normalizeUrl(user.blog),
      htmlUrl: user.html_url || `https://github.com/${encodeURIComponent(user.login)}`,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
      publicRepos: user.public_repos ?? sortedRepos.length,
      joinedYear: user.created_at ? new Date(user.created_at).getFullYear() : 2024,
      source: 'live',
      statusNote:
        contributionsSource === 'estimated'
          ? 'Live profile and repositories loaded. Contribution graph is estimated because the calendar feed was unavailable.'
          : undefined,
    };

    // Fetch live PR and issue totals via GitHub Search API (graceful fallback if rate-limited)
    let activityTotals = estimateActivityTotals(sortedRepos, contributions);
    try {
      const [prRes, issueRes] = await Promise.all([
        fetchJsonWithTimeout<RawSearchIssuesResponse>(
          `https://api.github.com/search/issues?q=author:${encodeURIComponent(user.login)}+type:pr&per_page=1`,
          6000
        ),
        fetchJsonWithTimeout<RawSearchIssuesResponse>(
          `https://api.github.com/search/issues?q=author:${encodeURIComponent(user.login)}+type:issue&per_page=1`,
          6000
        ),
      ]);
      if (typeof prRes.total_count === 'number' && typeof issueRes.total_count === 'number') {
        activityTotals = {
          pullRequests: prRes.total_count,
          issues: issueRes.total_count,
          source: 'live',
        };
      }
    } catch {
      // Keep estimated fallback quietly when search API is rate-limited
    }

    return {
      profile,
      repos: sortedRepos,
      contributions,
      contributionsSource,
      activityTotals,
    };
  } catch (err) {
    const status = (err as { status?: number })?.status;
    let note =
      'Could not reach GitHub right now. Displaying editable fallback data so you can customize everything immediately.';
    if (status === 404) {
      note = `GitHub user "${username}" was not found publicly. Showing editable fallback data—update it in Edit Profile or try another username.`;
    } else if (status === 403) {
      note =
        'GitHub API rate limit reached for this network. Showing editable fallback data until the limit resets.';
    }
    const fallbackRepos = createFallbackRepos(username);
    const fallbackContribs = generateSeededContributions(username, 1);
    return {
      profile: createFallbackProfile(username, note),
      repos: fallbackRepos,
      contributions: fallbackContribs,
      contributionsSource: 'estimated',
      activityTotals: estimateActivityTotals(fallbackRepos, fallbackContribs),
    };
  }
}

export function computeContributionStats(days: ContributionDay[]): ContributionStats {
  let total = 0;
  let longestStreak = 0;
  let running = 0;
  let activeDays = 0;
  let mostActiveDay = { date: days[days.length - 1]?.date || '', count: 0 };

  for (const day of days) {
    total += day.count;
    if (day.count > 0) {
      activeDays += 1;
      running += 1;
      if (running > longestStreak) longestStreak = running;
      if (day.count > mostActiveDay.count) {
        mostActiveDay = { date: day.date, count: day.count };
      }
    } else {
      running = 0;
    }
  }

  // Current streak counts backwards from today (allowing today to be 0 if yesterday had activity)
  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) {
      currentStreak += 1;
    } else if (i === days.length - 1) {
      continue;
    } else {
      break;
    }
  }

  return {
    total,
    longestStreak,
    currentStreak,
    mostActiveDay,
    activeDays,
  };
}

export function computeLanguageStats(repos: Repository[]): LanguageStat[] {
  const counts = new Map<string, { color: string; repoCount: number; stars: number }>();
  for (const repo of repos) {
    const name = repo.language || 'Other';
    const existing = counts.get(name);
    if (existing) {
      existing.repoCount += 1;
      existing.stars += repo.stars;
    } else {
      counts.set(name, {
        color: repo.languageColor || getLanguageColor(name),
        repoCount: 1,
        stars: repo.stars,
      });
    }
  }

  const totalRepos = repos.length || 1;
  return Array.from(counts.entries())
    .map(([name, info]) => ({
      name,
      color: info.color,
      repoCount: info.repoCount,
      stars: info.stars,
      percentage: Math.round((info.repoCount / totalRepos) * 100),
    }))
    .sort((a, b) => b.repoCount - a.repoCount || b.stars - a.stars);
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function formatShortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
