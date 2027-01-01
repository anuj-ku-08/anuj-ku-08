export type ThemeId = 'aurora' | 'ember' | 'prism' | 'cosmic';

export interface ThemeHexPalette {
  bg: string;
  bgAlt: string;
  border: string;
  title: string;
  text: string;
  muted: string;
  accent: string;
  secondary: string;
  badgeLabelBg: string;
}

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
  hex: ThemeHexPalette;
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

export interface ActivityTotals {
  pullRequests: number;
  issues: number;
  source: 'live' | 'estimated';
}

export type StatsGlowLevel = 'off' | 'subtle' | 'vivid';
export type StatsGradientStyle = 'wash' | 'diagonal' | 'matte';
export type StatsLayoutMode = 'grid' | 'list' | 'compact';

export interface StatsCardConfig {
  showCommits: boolean;
  showPrs: boolean;
  showIssues: boolean;
  showStars: boolean;
  glowLevel: StatsGlowLevel;
  gradientStyle: StatsGradientStyle;
  layoutMode: StatsLayoutMode;
}

export interface ReadmeExportConfig {
  liveAppUrl: string;
  linkedinHandle: string;
  xHandle: string;
  tagline: string;
}
