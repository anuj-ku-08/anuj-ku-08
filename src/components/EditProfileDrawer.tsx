import { useEffect, useState, type FormEvent } from 'react';
import { X, RefreshCw, Plus, Trash2, Pin, RotateCcw } from 'lucide-react';
import type { GitHubProfile, Repository } from '../types/profile';
import { getLanguageColor, LANGUAGE_COLORS } from '../data/fallbackData';

interface EditProfileDrawerProps {
  open: boolean;
  initialTab?: 'profile' | 'repos';
  editingRepo?: Repository | null;
  profile: GitHubProfile;
  repos: Repository[];
  contribIntensity: number;
  isFetching: boolean;
  onClose: () => void;
  onFetchUsername: (username: string) => Promise<void>;
  onSaveProfile: (next: Partial<GitHubProfile>, intensity: number) => void;
  onSaveRepos: (nextRepos: Repository[]) => void;
  onResetLive: () => void;
}

interface RepoDraft {
  id: string | number | null;
  name: string;
  description: string;
  language: string;
  stars: string;
  forks: string;
  topics: string;
  htmlUrl: string;
  homepage: string;
  pinned: boolean;
}

function makeRepoDraft(repo: Repository | null, username: string): RepoDraft {
  if (repo) {
    return {
      id: repo.id,
      name: repo.name,
      description: repo.description,
      language: repo.language,
      stars: String(repo.stars),
      forks: String(repo.forks),
      topics: repo.topics.join(', '),
      htmlUrl: repo.htmlUrl,
      homepage: repo.homepage,
      pinned: Boolean(repo.pinned),
    };
  }
  return {
    id: null,
    name: '',
    description: '',
    language: 'TypeScript',
    stars: '0',
    forks: '0',
    topics: '',
    htmlUrl: `https://github.com/${username}`,
    homepage: '',
    pinned: false,
  };
}

export function EditProfileDrawer({
  open,
  initialTab = 'profile',
  editingRepo = null,
  profile,
  repos,
  contribIntensity,
  isFetching,
  onClose,
  onFetchUsername,
  onSaveProfile,
  onSaveRepos,
  onResetLive,
}: EditProfileDrawerProps) {
  const [tab, setTab] = useState<'profile' | 'repos'>(initialTab);
  const [lookupInput, setLookupInput] = useState(profile.login);
  const [lookupError, setLookupError] = useState('');

  // Profile form state
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);
  const [company, setCompany] = useState(profile.company);
  const [blog, setBlog] = useState(profile.blog);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [followers, setFollowers] = useState(String(profile.followers));
  const [following, setFollowing] = useState(String(profile.following));
  const [intensity, setIntensity] = useState(contribIntensity);

  // Repo draft state
  const [repoDraft, setRepoDraft] = useState<RepoDraft>(() => makeRepoDraft(editingRepo, profile.login));
  const [repoError, setRepoError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTab(editingRepo ? 'repos' : initialTab);
    setLookupInput(profile.login);
    setLookupError('');
    setName(profile.name);
    setBio(profile.bio);
    setLocation(profile.location);
    setCompany(profile.company);
    setBlog(profile.blog);
    setAvatarUrl(profile.avatarUrl);
    setFollowers(String(profile.followers));
    setFollowing(String(profile.following));
    setIntensity(contribIntensity);
    setRepoDraft(makeRepoDraft(editingRepo, profile.login));
    setRepoError('');

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, initialTab, editingRepo, profile, contribIntensity, onClose]);

  if (!open) return null;

  const handleFetch = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().replace(/^@/, '');
    if (!cleaned) {
      setLookupError('Enter a valid GitHub username.');
      return;
    }
    setLookupError('');
    await onFetchUsername(cleaned);
  };

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile(
      {
        name: name.trim() || profile.login,
        bio: bio.trim(),
        location: location.trim(),
        company: company.trim(),
        blog: blog.trim(),
        avatarUrl: avatarUrl.trim(),
        followers: Math.max(0, Number.parseInt(followers, 10) || 0),
        following: Math.max(0, Number.parseInt(following, 10) || 0),
        source: 'custom',
      },
      intensity
    );
  };

  const handleRepoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = repoDraft.name.trim();
    if (!cleanName) {
      setRepoError('Repository name is required.');
      return;
    }
    setRepoError('');

    const lang = repoDraft.language.trim() || 'Other';
    const topics = repoDraft.topics
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);

    const record: Repository = {
      id: repoDraft.id ?? `custom-${Date.now()}`,
      name: cleanName,
      fullName: `${profile.login}/${cleanName}`,
      description: repoDraft.description.trim() || 'Custom repository showcase card.',
      language: lang,
      languageColor: getLanguageColor(lang),
      stars: Math.max(0, Number.parseInt(repoDraft.stars, 10) || 0),
      forks: Math.max(0, Number.parseInt(repoDraft.forks, 10) || 0),
      openIssues: 0,
      topics,
      homepage: repoDraft.homepage.trim(),
      htmlUrl: repoDraft.htmlUrl.trim() || `https://github.com/${profile.login}/${cleanName}`,
      updatedAt: new Date().toISOString(),
      pinned: repoDraft.pinned,
    };

    const exists = repoDraft.id !== null && repos.some((r) => r.id === repoDraft.id);
    const nextRepos = exists
      ? repos.map((r) => (r.id === repoDraft.id ? { ...r, ...record } : r))
      : [record, ...repos];

    onSaveRepos(nextRepos);
    setRepoDraft(makeRepoDraft(null, profile.login));
  };

  const handleDeleteRepo = (id: Repository['id']) => {
    onSaveRepos(repos.filter((r) => r.id !== id));
    if (repoDraft.id === id) {
      setRepoDraft(makeRepoDraft(null, profile.login));
    }
  };

  const handleTogglePin = (id: Repository['id']) => {
    onSaveRepos(repos.map((r) => (r.id === id ? { ...r, pinned: !r.pinned } : r)));
  };

  const inputStyle = {
    backgroundColor: 'var(--bg-canvas)',
    borderColor: 'var(--border-subtle)',
    color: 'var(--text-primary)',
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="animate-drawer-in relative z-10 flex h-full w-full max-w-lg flex-col border-l shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface-solid)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Drawer header */}
        <div
          className="flex items-center justify-between border-b px-6 py-5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2
              id="drawer-title"
              className="font-display text-xl font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Customize Profile
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              Sync live from GitHub or personalize your fallback showcase locally.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="rounded-lg border p-2 transition-colors cursor-pointer hover:border-[var(--border-strong)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live GitHub username fetcher */}
        <form
          onSubmit={handleFetch}
          className="border-b px-6 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <label
            htmlFor="gh-username-input"
            className="block text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            Fetch GitHub Username
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="gh-username-input"
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="e.g. anuj-ku-08"
              className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              style={inputStyle}
            />
            <button
              type="submit"
              disabled={isFetching}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-all cursor-pointer hover:brightness-110 disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-ink)',
              }}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} aria-hidden="true" />
              Fetch
            </button>
          </div>
          {lookupError && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {lookupError}
            </p>
          )}
        </form>

        {/* Tabs */}
        <div
          className="flex gap-1 border-b px-6 py-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            onClick={() => setTab('profile')}
            className="rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: tab === 'profile' ? 'var(--accent-soft)' : 'transparent',
              color: tab === 'profile' ? 'var(--accent-primary)' : 'var(--text-muted)',
            }}
          >
            Profile Details
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'repos'}
            onClick={() => setTab('repos')}
            className="rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: tab === 'repos' ? 'var(--accent-soft)' : 'transparent',
              color: tab === 'repos' ? 'var(--accent-primary)' : 'var(--text-muted)',
            }}
          >
            Repositories ({repos.length})
          </button>
        </div>

        {/* Scrollable body */}
        <div className="subtle-scroll flex-1 overflow-y-auto px-6 py-5">
          {tab === 'profile' ? (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  style={inputStyle}
                />
              </div>

              <div>
                <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  style={inputStyle}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Company / School
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Website URL
                </label>
                <input
                  type="url"
                  value={blog}
                  onChange={(e) => setBlog(e.target.value)}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  style={inputStyle}
                />
              </div>

              <div>
                <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Avatar Image URL (optional)
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="Leave blank for monogram initials"
                  className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  style={inputStyle}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Followers
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={followers}
                    onChange={(e) => setFollowers(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border px-3 py-2 font-mono text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Following
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={following}
                    onChange={(e) => setFollowing(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border px-3 py-2 font-mono text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="contrib-scale" className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Estimated Heatmap Activity Scale
                  </label>
                  <span className="font-mono tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                    {intensity.toFixed(1)}×
                  </span>
                </div>
                <input
                  id="contrib-scale"
                  type="range"
                  min={0.4}
                  max={2.2}
                  step={0.1}
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent-primary)]"
                />
                <p className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Applies when showing estimated/fallback contribution history.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-lg px-5 py-2.5 text-sm font-medium transition-all cursor-pointer hover:brightness-110"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-ink)',
                  }}
                >
                  Save Profile Changes
                </button>
                <button
                  type="button"
                  onClick={onResetLive}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer hover:border-[var(--border-strong)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset to Live
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Add/Edit Repository Form */}
              <form
                onSubmit={handleRepoSubmit}
                className="space-y-3 rounded-xl border p-4"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {repoDraft.id !== null ? 'Edit Repository Card' : 'Add Repository Card'}
                  </h3>
                  {repoDraft.id !== null && (
                    <button
                      type="button"
                      onClick={() => setRepoDraft(makeRepoDraft(null, profile.login))}
                      className="text-xs underline underline-offset-4 cursor-pointer"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      New repo
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Repository name"
                    value={repoDraft.name}
                    onChange={(e) => setRepoDraft((d) => ({ ...d, name: e.target.value }))}
                    className="rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    style={inputStyle}
                  />
                  <select
                    value={repoDraft.language}
                    onChange={(e) => setRepoDraft((d) => ({ ...d, language: e.target.value }))}
                    className="rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    style={inputStyle}
                  >
                    {Object.keys(LANGUAGE_COLORS).map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={2}
                  placeholder="Short description"
                  value={repoDraft.description}
                  onChange={(e) => setRepoDraft((d) => ({ ...d, description: e.target.value }))}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  style={inputStyle}
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={0}
                    placeholder="Stars"
                    value={repoDraft.stars}
                    onChange={(e) => setRepoDraft((d) => ({ ...d, stars: e.target.value }))}
                    className="rounded-lg border px-3 py-2 font-mono text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    style={inputStyle}
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Forks"
                    value={repoDraft.forks}
                    onChange={(e) => setRepoDraft((d) => ({ ...d, forks: e.target.value }))}
                    className="rounded-lg border px-3 py-2 font-mono text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    style={inputStyle}
                  />
                </div>

                <input
                  type="text"
                  placeholder="Topics (comma separated)"
                  value={repoDraft.topics}
                  onChange={(e) => setRepoDraft((d) => ({ ...d, topics: e.target.value }))}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  style={inputStyle}
                />

                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                    <input
                      type="checkbox"
                      checked={repoDraft.pinned}
                      onChange={(e) => setRepoDraft((d) => ({ ...d, pinned: e.target.checked }))}
                      className="accent-[var(--accent-primary)]"
                    />
                    Pin to top
                  </label>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-all cursor-pointer hover:brightness-110"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {repoDraft.id !== null ? 'Update Card' : 'Add Card'}
                  </button>
                </div>

                {repoError && (
                  <p className="text-xs text-rose-400" role="alert">
                    {repoError}
                  </p>
                )}
              </form>

              {/* Existing repos list */}
              <div className="space-y-2">
                {repos.map((repo) => (
                  <div
                    key={repo.id}
                    className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() => setRepoDraft(makeRepoDraft(repo, profile.login))}
                      className="min-w-0 flex-1 text-left cursor-pointer hover:opacity-80"
                    >
                      <div className="truncate text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {repo.name}
                      </div>
                      <div className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                        {repo.language} · {repo.stars} stars
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTogglePin(repo.id)}
                        aria-label={repo.pinned ? 'Unpin repository' : 'Pin repository'}
                        className="rounded-md p-1.5 transition-colors cursor-pointer hover:bg-[var(--accent-soft)]"
                        style={{ color: repo.pinned ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRepo(repo.id)}
                        aria-label="Delete repository"
                        className="rounded-md p-1.5 transition-colors cursor-pointer hover:bg-rose-500/15"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
