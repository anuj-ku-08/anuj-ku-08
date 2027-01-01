export type ThemeId = 'aurora' | 'ember' | 'prism' | 'cosmic';

export interface ThemePreset {
  id: ThemeId;
  name: string;
  subtitle: string;
  mode: 'dark' | 'light';
  previewImage: string;
  swatchGradient: string;
  particleColors: string[];
  linkColor: string;
  lineOpacity: number;
}

export interface GitHubProfile {
  login: string;
  name: string;
  avatarUrl: string;
  bio: string;
  location: string;
  company: string;
  blog: string;
  htmlUrl: string;
  followers: number;
  following: number;
  publicRepos: number;
  joinedYear: number;
  source: 'live' | 'custom' | 'fallback';
  statusNote?: string;
}

export interface Repository {
  id: number | string;
  name: string;
  fullName: string;
  description: string;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
  openIssues: number;
  topics: string[];
  homepage: string;
  htmlUrl: string;
  updatedAt: string;
  pinned?: boolean;
  notes?: string;
  languagesBreakdown?: Array<{ name: string; pct: number; color: string }>;
}

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionStats {
  total: number;
  longestStreak: number;
  currentStreak: number;
  mostActiveDay: { date: string; count: number };
  activeDays: number;
}

export interface LanguageStat {
  name: string;
  color: string;
  repoCount: number;
  stars: number;
  percentage: number;
}
