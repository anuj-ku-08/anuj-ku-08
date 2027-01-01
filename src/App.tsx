import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, ExternalLink, RotateCcw } from 'lucide-react';
import type {
  ActivityTotals,
  ContributionDay,
  GitHubProfile,
  ReadmeExportConfig,
  Repository,
  StatsCardConfig,
  ThemeId,
} from './types/profile';
import { THEME_MAP } from './data/themes';
import {
  DEFAULT_USERNAME,
  createFallbackProfile,
  createFallbackRepos,
  generateSeededContributions,
} from './data/fallbackData';
import {
  computeContributionStats,
  computeLanguageStats,
  estimateActivityTotals,
  fetchGitHubBundle,
} from './services/github';
import { DEFAULT_README_CONFIG } from './utils/readmeBuilder';
import { AmbientBackground, type ParticleDensity } from './components/AmbientBackground';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ThemeSwitcherBar } from './components/ThemeSwitcherBar';
import { RepoCard } from './components/RepoCard';
import { RepoDetailsModal } from './components/RepoDetailsModal';
import { ContributionHeatmap } from './components/ContributionHeatmap';
import { StatsCardWidget } from './components/StatsCardWidget';
import { LanguageBreakdown } from './components/LanguageBreakdown';
import { EditProfileDrawer } from './components/EditProfileDrawer';
import { ReadmeModal } from './components/ReadmeModal';

const STORAGE_KEYS = {
  theme: 'gh_theme_id_v1',
  density: 'gh_particle_density_v1',
  paused: 'gh_motion_paused_v1',
  customBundle: 'gh_custom_bundle_v1',
  statsConfig: 'gh_stats_card_config_v1',
  readmeConfig: 'gh_readme_export_config_v1',
};

const DEFAULT_STATS_CONFIG: StatsCardConfig = {
  showCommits: true,
  showPrs: true,
  showIssues: true,
  showStars: true,
  glowLevel: 'subtle',
  gradientStyle: 'wash',
  layoutMode: 'grid',
};

interface SavedBundle {
  username: string;
  profile: GitHubProfile;
  repos: Repository[];
  contribIntensity: number;
}

type SortKey = 'stars' | 'forks' | 'updated';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = readStorage<ThemeId>(STORAGE_KEYS.theme, 'aurora');
    return THEME_MAP[saved] ? saved : 'aurora';
  });
  const [density, setDensity] = useState<ParticleDensity>(() => {
    const saved = readStorage<ParticleDensity>(STORAGE_KEYS.density, 'medium');
    return saved === 'low' || saved === 'medium' || saved === 'high' ? saved : 'medium';
  });
  const [paused, setPaused] = useState<boolean>(() => readStorage<boolean>(STORAGE_KEYS.paused, false));

  const [profile, setProfile] = useState<GitHubProfile>(() =>
    createFallbackProfile(DEFAULT_USERNAME)
  );
  const [repos, setRepos] = useState<Repository[]>(() => createFallbackRepos(DEFAULT_USERNAME));
  const [contributions, setContributions] = useState<ContributionDay[]>(() =>
    generateSeededContributions(DEFAULT_USERNAME, 1)
  );
  const [contribSource, setContribSource] = useState<'live' | 'estimated'>('estimated');
  const [activityTotals, setActivityTotals] = useState<ActivityTotals>(() =>
    estimateActivityTotals(
      createFallbackRepos(DEFAULT_USERNAME),
      generateSeededContributions(DEFAULT_USERNAME, 1)
    )
  );
  const [contribIntensity, setContribIntensity] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [statsConfig, setStatsConfig] = useState<StatsCardConfig>(() => ({
    ...DEFAULT_STATS_CONFIG,
    ...readStorage<Partial<StatsCardConfig>>(STORAGE_KEYS.statsConfig, {}),
  }));
  const [readmeConfig, setReadmeConfig] = useState<ReadmeExportConfig>(() => ({
    ...DEFAULT_README_CONFIG,
    ...readStorage<Partial<ReadmeExportConfig>>(STORAGE_KEYS.readmeConfig, {}),
  }));

  // Filters & interactive views
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [sortBy, setSortBy] = useState<SortKey>('stars');
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'profile' | 'repos'>('profile');
  const [editingRepo, setEditingRepo] = useState<Repository | null>(null);
  const [readmeModalOpen, setReadmeModalOpen] = useState(false);
  const [toast, setToast] = useState<string>('');

  const activeTheme = THEME_MAP[themeId];

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Keep root data-theme and Tailwind .dark class strictly synchronized
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeId);
    if (activeTheme.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(themeId));
    } catch {
      // Ignore storage quota issues
    }
  }, [themeId, activeTheme.mode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.density, JSON.stringify(density));
      window.localStorage.setItem(STORAGE_KEYS.paused, JSON.stringify(paused));
    } catch {
      // Ignore storage errors
    }
  }, [density, paused]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.statsConfig, JSON.stringify(statsConfig));
    } catch {
      // Ignore storage errors
    }
  }, [statsConfig]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.readmeConfig, JSON.stringify(readmeConfig));
    } catch {
      // Ignore storage errors
    }
  }, [readmeConfig]);

  const loadFromGitHub = useCallback(
    async (username: string, announce = false) => {
      setIsLoading(true);
      try {
        const result = await fetchGitHubBundle(username);
        setProfile(result.profile);
        setRepos(result.repos);
        setContributions(result.contributions);
        setContribSource(result.contributionsSource);
        setActivityTotals(result.activityTotals);
        setLanguageFilter('All');
        if (announce) {
          showToast(
            result.profile.source === 'live'
              ? `Synced live GitHub profile for @${result.profile.login}`
              : `Loaded editable fallback profile for @${result.profile.login}`
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [showToast]
  );

  // Initial hydration: honor saved custom edits if present, else fetch live GitHub for anuj-ku-08
  useEffect(() => {
    const saved = readStorage<SavedBundle | null>(STORAGE_KEYS.customBundle, null);
    if (saved && saved.profile && Array.isArray(saved.repos)) {
      setProfile(saved.profile);
      setRepos(saved.repos);
      const scale = saved.contribIntensity || 1;
      setContribIntensity(scale);
      const seeded = generateSeededContributions(saved.username || DEFAULT_USERNAME, scale);
      setContributions(seeded);
      setActivityTotals(estimateActivityTotals(saved.repos, seeded));
      setContribSource('estimated');
      setIsLoading(false);
      return;
    }
    void loadFromGitHub(DEFAULT_USERNAME, false);
  }, [loadFromGitHub]);

  const persistCustom = useCallback(
    (nextProfile: GitHubProfile, nextRepos: Repository[], nextIntensity: number) => {
      const payload: SavedBundle = {
        username: nextProfile.login,
        profile: nextProfile,
        repos: nextRepos,
        contribIntensity: nextIntensity,
      };
      try {
        window.localStorage.setItem(STORAGE_KEYS.customBundle, JSON.stringify(payload));
      } catch {
        // Ignore storage errors
      }
    },
    []
  );

  const handleFetchUsername = async (username: string) => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.customBundle);
    } catch {
      // ignore
    }
    setContribIntensity(1);
    await loadFromGitHub(username, true);
  };

  const handleSaveProfile = (partial: Partial<GitHubProfile>, intensity: number) => {
    const nextProfile: GitHubProfile = {
      ...profile,
      ...partial,
      source: 'custom',
      statusNote: 'Showing your customized local profile. Click Reset to Live to re-sync from GitHub.',
    };
    setProfile(nextProfile);
    setContribIntensity(intensity);
    if (contribSource === 'estimated') {
      const seeded = generateSeededContributions(nextProfile.login, intensity);
      setContributions(seeded);
      setActivityTotals(estimateActivityTotals(repos, seeded));
    }
    persistCustom(nextProfile, repos, intensity);
    setDrawerOpen(false);
    showToast('Profile updates saved locally');
  };

  const handleSaveRepos = (nextRepos: Repository[]) => {
    const nextProfile: GitHubProfile = {
      ...profile,
      publicRepos: Math.max(nextRepos.length, profile.publicRepos),
      source: 'custom',
      statusNote: 'Showing your customized local repositories. Click Reset to Live to re-sync from GitHub.',
    };
    setRepos(nextRepos);
    setProfile(nextProfile);
    persistCustom(nextProfile, nextRepos, contribIntensity);
    showToast('Repositories updated');
  };

  const handleTogglePin = (id: Repository['id']) => {
    const nextRepos = repos.map((r) => (r.id === id ? { ...r, pinned: !r.pinned } : r));
    setRepos(nextRepos);
    setSelectedRepo((curr) => (curr && curr.id === id ? { ...curr, pinned: !curr.pinned } : curr));
    persistCustom(profile, nextRepos, contribIntensity);
  };

  const handleResetLive = async () => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.customBundle);
    } catch {
      // ignore
    }
    setContribIntensity(1);
    setDrawerOpen(false);
    await loadFromGitHub(profile.login || DEFAULT_USERNAME, true);
  };

  // Derived metrics & filters
  const contribStats = useMemo(() => computeContributionStats(contributions), [contributions]);
  const languageStats = useMemo(() => computeLanguageStats(repos), [repos]);
  const totalStars = useMemo(() => repos.reduce((sum, r) => sum + r.stars, 0), [repos]);
  const totalForks = useMemo(() => repos.reduce((sum, r) => sum + r.forks, 0), [repos]);

  const filterLanguages = useMemo(() => {
    return ['All', ...languageStats.slice(0, 5).map((l) => l.name)];
  }, [languageStats]);

  const visibleRepos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return repos
      .filter((repo) => {
        if (languageFilter !== 'All' && repo.language !== languageFilter) return false;
        if (!query) return true;
        return (
          repo.name.toLowerCase().includes(query) ||
          repo.description.toLowerCase().includes(query) ||
          repo.language.toLowerCase().includes(query) ||
          repo.topics.some((t) => t.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        if (sortBy === 'stars') return b.stars - a.stars;
        if (sortBy === 'forks') return b.forks - a.forks;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [repos, searchQuery, languageFilter, sortBy]);

  return (
    <div className="relative min-h-screen">
      <AmbientBackground theme={activeTheme} paused={paused} density={density} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          username={profile.login}
          onEditClick={() => {
            setEditingRepo(null);
            setDrawerTab('profile');
            setDrawerOpen(true);
          }}
        />

        <main className="flex-1">
          <HeroSection
            profile={profile}
            totalStars={totalStars}
            totalForks={totalForks}
            totalContributions={contribStats.total}
            repoCount={repos.length}
            isLoading={isLoading}
          />

          <ThemeSwitcherBar
            activeTheme={themeId}
            onSelectTheme={(id) => {
              setThemeId(id);
              showToast(`Switched to ${THEME_MAP[id].name}`);
            }}
            paused={paused}
            onTogglePaused={() => setPaused((p) => !p)}
            density={density}
            onChangeDensity={setDensity}
            onRefresh={() => void loadFromGitHub(profile.login, true)}
            isLoading={isLoading}
            statusNote={profile.statusNote}
            onOpenEdit={() => {
              setEditingRepo(null);
              setDrawerTab('profile');
              setDrawerOpen(true);
            }}
            onOpenReadme={() => setReadmeModalOpen(true)}
          />

          {/* Top Repositories Showcase */}
          <section id="repositories" className="scroll-mt-20 py-10">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2
                    className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Top Repositories
                  </h2>
                  <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                    Hover any card to illuminate its surface; click to inspect details and language mix.
                  </p>
                </div>

                {/* Search & sort toolbar */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
                      style={{ color: 'var(--text-muted)' }}
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter repositories..."
                      aria-label="Filter repositories"
                      className="w-52 rounded-lg border py-2 pr-3 pl-9 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] sm:w-60"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <div className="relative inline-flex items-center">
                    <SlidersHorizontal
                      className="pointer-events-none absolute left-3 h-3.5 w-3.5"
                      style={{ color: 'var(--text-muted)' }}
                      aria-hidden="true"
                    />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortKey)}
                      aria-label="Sort repositories"
                      className="rounded-lg border py-2 pr-3 pl-8 text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <option value="stars">Most Stars</option>
                      <option value="forks">Most Forks</option>
                      <option value="updated">Recently Updated</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Functional interactive language filter tabs */}
              {filterLanguages.length > 1 && (
                <div
                  className="subtle-scroll mt-5 flex items-center gap-1.5 overflow-x-auto pb-1"
                  role="group"
                  aria-label="Filter by programming language"
                >
                  {filterLanguages.map((lang) => {
                    const selected = languageFilter === lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLanguageFilter(lang)}
                        className="whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                        style={{
                          borderColor: selected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface)',
                          color: selected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        }}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Repository cards grid */}
              {isLoading ? (
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="glass-panel h-48 animate-pulse rounded-2xl p-6"
                    />
                  ))}
                </div>
              ) : visibleRepos.length === 0 ? (
                <div className="glass-panel mt-6 rounded-2xl p-10 text-center">
                  <p className="text-base font-medium" style={{ color: 'var(--text-primary)' }}>
                    No repositories match your current filter.
                  </p>
                  <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                    Try clearing the search query or selecting All languages.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setLanguageFilter('All');
                    }}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {visibleRepos.map((repo) => (
                    <RepoCard
                      key={repo.id}
                      repo={repo}
                      onSelect={setSelectedRepo}
                      reducedMotion={paused}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Activity Split: Contribution Heatmap + Customizable Stats Card */}
          <section id="activity" className="scroll-mt-20 py-10">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
                <div className="lg:col-span-7 xl:col-span-8 min-w-0">
                  <ContributionHeatmap
                    days={contributions}
                    stats={contribStats}
                    source={contribSource}
                    themeKey={themeId}
                  />
                </div>
                <div className="lg:col-span-5 xl:col-span-4 min-w-0">
                  <StatsCardWidget
                    username={profile.login}
                    theme={activeTheme}
                    contribStats={contribStats}
                    activityTotals={activityTotals}
                    totalStars={totalStars}
                    config={statsConfig}
                    onChangeConfig={setStatsConfig}
                    onOpenReadme={() => setReadmeModalOpen(true)}
                  />
                </div>
              </div>
            </div>
          </section>

          <LanguageBreakdown
            languages={languageStats}
            selectedLanguage={languageFilter}
            onSelectLanguage={setLanguageFilter}
          />
        </main>

        {/* Quiet minimal footer */}
        <footer
          className="border-t py-8"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 text-sm sm:flex-row sm:items-center sm:px-8">
            <span style={{ color: 'var(--text-muted)' }}>
              {profile.name} · @{profile.login}
            </span>
            <div className="flex flex-wrap items-center gap-5" style={{ color: 'var(--text-secondary)' }}>
              <button
                type="button"
                onClick={() => setReadmeModalOpen(true)}
                className="transition-colors hover:text-[var(--accent-primary)] cursor-pointer"
              >
                Profile README
              </button>
              <a
                href={profile.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent-primary)]"
              >
                GitHub
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setEditingRepo(null);
                  setDrawerTab('repos');
                  setDrawerOpen(true);
                }}
                className="transition-colors hover:text-[var(--accent-primary)] cursor-pointer"
              >
                Manage Repositories
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Modals & Drawers */}
      <ReadmeModal
        open={readmeModalOpen}
        onClose={() => setReadmeModalOpen(false)}
        profile={profile}
        repos={repos}
        languages={languageStats}
        theme={activeTheme}
        statsConfig={statsConfig}
        contribStats={contribStats}
        activityTotals={activityTotals}
        totalStars={totalStars}
        readmeConfig={readmeConfig}
        onUpdateReadmeConfig={setReadmeConfig}
        onToast={showToast}
      />

      <RepoDetailsModal
        repo={selectedRepo}
        onClose={() => setSelectedRepo(null)}
        onTogglePin={handleTogglePin}
        onEditRepo={(repo) => {
          setEditingRepo(repo);
          setDrawerTab('repos');
          setDrawerOpen(true);
        }}
      />

      <EditProfileDrawer
        open={drawerOpen}
        initialTab={drawerTab}
        editingRepo={editingRepo}
        profile={profile}
        repos={repos}
        contribIntensity={contribIntensity}
        isFetching={isLoading}
        onClose={() => {
          setDrawerOpen(false);
          setEditingRepo(null);
        }}
        onFetchUsername={handleFetchUsername}
        onSaveProfile={handleSaveProfile}
        onSaveRepos={handleSaveRepos}
        onResetLive={() => void handleResetLive()}
      />

      {/* Quiet transient toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg border px-4 py-2 text-sm font-medium shadow-xl backdrop-blur-md whitespace-nowrap"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
