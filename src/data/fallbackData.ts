import type {
  ContributionDay,
  GitHubProfile,
  Repository,
} from '../types/profile';

export const DEFAULT_USERNAME = 'anuj-ku-08';

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#8b949e',
  Go: '#00add8',
  Rust: '#dea584',
  HTML: '#e34c26',
  CSS: '#663399',
  SCSS: '#c6538c',
  Shell: '#89e051',
  Jupyter: '#da5b0b',
  'Jupyter Notebook': '#da5b0b',
  Kotlin: '#a97bff',
  Swift: '#f05138',
  Dart: '#00b4ab',
  SQL: '#e38c00',
  Vue: '#41b883',
  Other: '#94a3b8',
};

export function getLanguageColor(language?: string | null): string {
  if (!language) return LANGUAGE_COLORS.Other;
  return LANGUAGE_COLORS[language] || '#64748b';
}

export function createFallbackProfile(username: string, note?: string): GitHubProfile {
  return {
    login: username,
    name: username === 'anuj-ku-08' ? 'Anuj Kumar' : username,
    avatarUrl: '',
    bio: 'Building interactive web applications, clean developer tools, and full-stack software experiments. Edit this profile anytime or sync live from GitHub.',
    location: 'India',
    company: 'Open Source Builder',
    blog: '',
    htmlUrl: `https://github.com/${encodeURIComponent(username)}`,
    followers: 42,
    following: 18,
    publicRepos: 6,
    joinedYear: 2023,
    source: 'fallback',
    statusNote:
      note ||
      'GitHub could not be reached for this username right now. Showing editable starter profile data—update it anytime in Edit Profile.',
  };
}

export function createFallbackRepos(username: string): Repository[] {
  const baseUrl = `https://github.com/${encodeURIComponent(username)}`;
  return [
    {
      id: 'fb-1',
      name: 'aurora-profile-theme',
      fullName: `${username}/aurora-profile-theme`,
      description:
        'Animated GitHub profile showcase with interactive particle physics, multi-theme gradients, and 3D-tilt repository cards.',
      language: 'TypeScript',
      languageColor: getLanguageColor('TypeScript'),
      stars: 28,
      forks: 7,
      openIssues: 1,
      topics: ['react', 'tailwindcss', 'canvas', 'portfolio'],
      homepage: '',
      htmlUrl: `${baseUrl}/aurora-profile-theme`,
      updatedAt: '2026-12-18T10:20:00Z',
      pinned: true,
      notes: 'Designed to stay smooth at 60fps using GPU-composited transforms and semantic CSS tokens across dark and light modes.',
      languagesBreakdown: [
        { name: 'TypeScript', pct: 68, color: getLanguageColor('TypeScript') },
        { name: 'CSS', pct: 22, color: getLanguageColor('CSS') },
        { name: 'HTML', pct: 10, color: getLanguageColor('HTML') },
      ],
    },
    {
      id: 'fb-2',
      name: 'dev-analytics-hub',
      fullName: `${username}/dev-analytics-hub`,
      description:
        'Lightweight dashboard for tracking commit streaks, pull request cadence, and weekly repository momentum.',
      language: 'JavaScript',
      languageColor: getLanguageColor('JavaScript'),
      stars: 19,
      forks: 5,
      openIssues: 2,
      topics: ['github-api', 'analytics', 'visualization'],
      homepage: '',
      htmlUrl: `${baseUrl}/dev-analytics-hub`,
      updatedAt: '2026-11-29T14:40:00Z',
      pinned: true,
      languagesBreakdown: [
        { name: 'JavaScript', pct: 74, color: getLanguageColor('JavaScript') },
        { name: 'CSS', pct: 18, color: getLanguageColor('CSS') },
        { name: 'HTML', pct: 8, color: getLanguageColor('HTML') },
      ],
    },
    {
      id: 'fb-3',
      name: 'algo-visualizer-studio',
      fullName: `${username}/algo-visualizer-studio`,
      description:
        'Step-by-step pathfinding, sorting, and graph traversal playground built for intuitive visual debugging.',
      language: 'Python',
      languageColor: getLanguageColor('Python'),
      stars: 15,
      forks: 4,
      openIssues: 0,
      topics: ['algorithms', 'visualization', 'education'],
      homepage: '',
      htmlUrl: `${baseUrl}/algo-visualizer-studio`,
      updatedAt: '2026-11-04T09:15:00Z',
      pinned: true,
      languagesBreakdown: [
        { name: 'Python', pct: 82, color: getLanguageColor('Python') },
        { name: 'Shell', pct: 18, color: getLanguageColor('Shell') },
      ],
    },
    {
      id: 'fb-4',
      name: 'cloud-notes-api',
      fullName: `${username}/cloud-notes-api`,
      description:
        'Fast REST API service with tag indexing, markdown search, and clean rate-limited endpoint middleware.',
      language: 'TypeScript',
      languageColor: getLanguageColor('TypeScript'),
      stars: 12,
      forks: 3,
      openIssues: 1,
      topics: ['node', 'express', 'rest-api', 'markdown'],
      homepage: '',
      htmlUrl: `${baseUrl}/cloud-notes-api`,
      updatedAt: '2026-10-16T18:05:00Z',
      pinned: false,
      languagesBreakdown: [
        { name: 'TypeScript', pct: 86, color: getLanguageColor('TypeScript') },
        { name: 'SQL', pct: 14, color: getLanguageColor('SQL') },
      ],
    },
    {
      id: 'fb-5',
      name: 'shader-mesh-lab',
      fullName: `${username}/shader-mesh-lab`,
      description:
        'Collection of subtle CSS and Canvas ambient gradient recipes for dark-mode interfaces and hero sections.',
      language: 'CSS',
      languageColor: getLanguageColor('CSS'),
      stars: 9,
      forks: 2,
      openIssues: 0,
      topics: ['gradients', 'ui-design', 'animation'],
      homepage: '',
      htmlUrl: `${baseUrl}/shader-mesh-lab`,
      updatedAt: '2026-09-22T12:30:00Z',
      pinned: false,
      languagesBreakdown: [
        { name: 'CSS', pct: 64, color: getLanguageColor('CSS') },
        { name: 'JavaScript', pct: 36, color: getLanguageColor('JavaScript') },
      ],
    },
    {
      id: 'fb-6',
      name: 'cli-snippet-vault',
      fullName: `${username}/cli-snippet-vault`,
      description:
        'Terminal utility to save, search, and copy reusable shell commands and code templates in one keystroke.',
      language: 'Go',
      languageColor: getLanguageColor('Go'),
      stars: 7,
      forks: 1,
      openIssues: 0,
      topics: ['cli', 'productivity', 'developer-tools'],
      homepage: '',
      htmlUrl: `${baseUrl}/cli-snippet-vault`,
      updatedAt: '2026-08-30T16:45:00Z',
      pinned: false,
      languagesBreakdown: [
        { name: 'Go', pct: 92, color: getLanguageColor('Go') },
        { name: 'Shell', pct: 8, color: getLanguageColor('Shell') },
      ],
    },
  ];
}

// Seeded PRNG so contribution fallback feels organic yet consistent across renders
function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSeededContributions(seedText: string, intensityMultiplier = 1): ContributionDay[] {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rand = mulberry32(Math.abs(hash) + 17);
  const days: ContributionDay[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const dayOfWeek = d.getDay();
    const wave = 0.55 + 0.45 * Math.sin(i / 28);
    const weekendDip = dayOfWeek === 0 || dayOfWeek === 6 ? 0.55 : 1;
    const roll = rand();

    let raw = 0;
    if (roll < 0.24) {
      raw = 0;
    } else if (roll < 0.56) {
      raw = Math.ceil(rand() * 3 * wave * weekendDip);
    } else if (roll < 0.82) {
      raw = Math.ceil((2 + rand() * 5) * wave * weekendDip);
    } else if (roll < 0.94) {
      raw = Math.ceil((5 + rand() * 6) * wave);
    } else {
      raw = Math.ceil((9 + rand() * 8) * wave);
    }

    const count = Math.max(0, Math.round(raw * intensityMultiplier));
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
    days.push({ date: iso, count, level });
  }
  return days;
}
