import { useEffect, useMemo, useState } from 'react';
import { X, Copy, Check, Download, ExternalLink } from 'lucide-react';
import type {
  ActivityTotals,
  ContributionStats,
  GitHubProfile,
  LanguageStat,
  ReadmeExportConfig,
  Repository,
  StatsCardConfig,
  ThemePreset,
} from '../types/profile';
import { buildProfileReadmeMarkdown } from '../utils/readmeBuilder';

interface ReadmeModalProps {
  open: boolean;
  onClose: () => void;
  profile: GitHubProfile;
  repos: Repository[];
  languages: LanguageStat[];
  theme: ThemePreset;
  statsConfig: StatsCardConfig;
  contribStats: ContributionStats;
  activityTotals: ActivityTotals;
  totalStars: number;
  readmeConfig: ReadmeExportConfig;
  onUpdateReadmeConfig: (next: ReadmeExportConfig) => void;
  onToast: (message: string) => void;
}

type ModalTab = 'preview' | 'markdown' | 'setup';

export function ReadmeModal({
  open,
  onClose,
  profile,
  repos,
  languages,
  theme,
  statsConfig,
  contribStats,
  activityTotals,
  totalStars,
  readmeConfig,
  onUpdateReadmeConfig,
  onToast,
}: ReadmeModalProps) {
  const [tab, setTab] = useState<ModalTab>('preview');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const markdown = useMemo(
    () =>
      buildProfileReadmeMarkdown({
        profile,
        repos,
        languages,
        theme,
        statsConfig,
        readmeConfig,
      }),
    [profile, repos, languages, theme, statsConfig, readmeConfig]
  );

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      onToast('README.md copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast('Copy failed — select and copy from the Markdown tab');
      setTab('markdown');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'README.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onToast('Downloaded README.md');
  };

  const featuredRepos = [...repos]
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return b.stars - a.stars;
    })
    .slice(0, 4);

  const visibleStats = [
    statsConfig.showCommits && { label: 'Commits', value: contribStats.total },
    statsConfig.showPrs && { label: 'Pull Requests', value: activityTotals.pullRequests },
    statsConfig.showIssues && { label: 'Issues', value: activityTotals.issues },
    statsConfig.showStars && { label: 'Stars', value: totalStars },
  ].filter(Boolean) as Array<{ label: string; value: number }>;

  const hex = theme.hex;
  const inputStyle = {
    backgroundColor: 'var(--bg-canvas)',
    borderColor: 'var(--border-subtle)',
    color: 'var(--text-primary)',
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="readme-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="animate-modal-in relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface-solid)',
          borderColor: 'var(--border-strong)',
        }}
      >
        {/* Top gradient ribbon */}
        <div
          className="h-1 w-full shrink-0"
          style={{
            background:
              'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), var(--accent-tertiary))',
          }}
          aria-hidden="true"
        />

        {/* Header */}
        <div
          className="flex items-start justify-between gap-4 border-b px-6 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2
              id="readme-modal-title"
              className="font-display text-xl font-bold tracking-tight sm:text-2xl"
              style={{ color: 'var(--text-primary)' }}
            >
              GitHub Profile README
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Synced to <span style={{ color: 'var(--accent-primary)' }}>{theme.name}</span> colors and your visible stats toggles.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close README generator"
            className="rounded-lg border p-2 transition-colors cursor-pointer hover:border-[var(--border-strong)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Editable link & social inputs */}
        <div
          className="grid grid-cols-1 gap-3 border-b px-6 py-3.5 sm:grid-cols-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <label
              htmlFor="readme-live-url"
              className="block text-[11px] font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              Live Theme URL Placeholder
            </label>
            <input
              id="readme-live-url"
              type="url"
              value={readmeConfig.liveAppUrl}
              onChange={(e) =>
                onUpdateReadmeConfig({ ...readmeConfig, liveAppUrl: e.target.value })
              }
              placeholder="https://your-url.com"
              className="mt-1 w-full rounded-lg border px-2.5 py-1.5 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              style={inputStyle}
            />
          </div>
          <div>
            <label
              htmlFor="readme-linkedin"
              className="block text-[11px] font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              LinkedIn Username (optional)
            </label>
            <input
              id="readme-linkedin"
              type="text"
              value={readmeConfig.linkedinHandle}
              onChange={(e) =>
                onUpdateReadmeConfig({ ...readmeConfig, linkedinHandle: e.target.value })
              }
              placeholder="anuj-kumar"
              className="mt-1 w-full rounded-lg border px-2.5 py-1.5 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              style={inputStyle}
            />
          </div>
          <div>
            <label
              htmlFor="readme-x"
              className="block text-[11px] font-medium"
              style={{ color: 'var(--text-muted)' }}
            >
              X / Twitter Handle (optional)
            </label>
            <input
              id="readme-x"
              type="text"
              value={readmeConfig.xHandle}
              onChange={(e) =>
                onUpdateReadmeConfig({ ...readmeConfig, xHandle: e.target.value })
              }
              placeholder="anuj_ku_08"
              className="mt-1 w-full rounded-lg border px-2.5 py-1.5 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              style={inputStyle}
            />
          </div>
        </div>

        {/* Tabs + Actions row */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-1" role="tablist">
            {(
              [
                ['preview', 'Visual Preview'],
                ['markdown', 'Markdown Source'],
                ['setup', 'Setup Steps'],
              ] as Array<[ModalTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className="whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: tab === id ? 'var(--accent-soft)' : 'transparent',
                  color: tab === id ? 'var(--accent-primary)' : 'var(--text-muted)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer hover:border-[var(--border-strong)]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .md
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer hover:brightness-110"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-ink)',
              }}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Markdown
                </>
              )}
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="subtle-scroll flex-1 overflow-y-auto p-6">
          {tab === 'preview' && (
            <div
              className="overflow-hidden rounded-xl border"
              style={{
                backgroundColor: `#${hex.bg}`,
                borderColor: `#${hex.border}`,
                color: `#${hex.text}`,
              }}
            >
              {/* Simulated waving banner header */}
              <div
                className="px-6 py-10 text-center"
                style={{
                  background: `linear-gradient(135deg, #${hex.bg} 0%, #${hex.bgAlt} 52%, #${hex.title}55 100%)`,
                }}
              >
                <div className="font-display text-2xl font-bold sm:text-3xl" style={{ color: `#${hex.text}` }}>
                  {profile.name}
                </div>
                <div className="mt-1 font-mono text-xs" style={{ color: `#${hex.title}` }}>
                  @{profile.login} · {theme.name}
                </div>
                <p className="mx-auto mt-3 max-w-lg text-sm" style={{ color: `#${hex.muted}` }}>
                  {readmeConfig.tagline || profile.bio}
                </p>
                <div
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                  style={{ color: `#${hex.title}` }}
                >
                  Explore the Full Animated Profile Theme
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </div>

                {/* Socials badge strip preview */}
                <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] font-mono">
                  <span
                    className="rounded px-2.5 py-1"
                    style={{ backgroundColor: `#${hex.badgeLabelBg}`, color: `#${hex.title}`, border: `1px solid #${hex.border}` }}
                  >
                    GitHub / {profile.login}
                  </span>
                  {readmeConfig.linkedinHandle.trim() && (
                    <span
                      className="rounded px-2.5 py-1"
                      style={{ backgroundColor: `#${hex.badgeLabelBg}`, color: `#${hex.accent}`, border: `1px solid #${hex.border}` }}
                    >
                      LinkedIn / {readmeConfig.linkedinHandle.trim()}
                    </span>
                  )}
                  {readmeConfig.xHandle.trim() && (
                    <span
                      className="rounded px-2.5 py-1"
                      style={{ backgroundColor: `#${hex.badgeLabelBg}`, color: `#${hex.secondary}`, border: `1px solid #${hex.border}` }}
                    >
                      X / @{readmeConfig.xHandle.trim().replace(/^@/, '')}
                    </span>
                  )}
                  <span
                    className="rounded px-2.5 py-1"
                    style={{ backgroundColor: `#${hex.title}`, color: theme.mode === 'light' ? '#ffffff' : `#${hex.bg}` }}
                  >
                    {theme.name}
                  </span>
                </div>
              </div>

              <div className="space-y-6 p-6">
                {/* Language strip */}
                <div>
                  <div className="text-center text-xs font-medium" style={{ color: `#${hex.muted}` }}>
                    Top Languages
                  </div>
                  <div className="mt-2.5 flex flex-wrap justify-center gap-2">
                    {languages.slice(0, 6).map((lang) => (
                      <span
                        key={lang.name}
                        className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-mono"
                        style={{
                          backgroundColor: `#${hex.badgeLabelBg}`,
                          color: `#${hex.text}`,
                          border: `1px solid #${hex.border}`,
                        }}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: lang.color }}
                        />
                        {lang.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Stats card preview */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div
                    className="rounded-xl border p-4"
                    style={{ backgroundColor: `#${hex.bgAlt}`, borderColor: `#${hex.border}` }}
                  >
                    <div className="text-sm font-semibold" style={{ color: `#${hex.title}` }}>
                      {profile.name}&apos;s GitHub Stats
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-xs">
                      {visibleStats.map((stat) => (
                        <div key={stat.label}>
                          <div className="text-[11px]" style={{ color: `#${hex.muted}` }}>
                            {stat.label}
                          </div>
                          <div className="text-base font-semibold tabular-nums" style={{ color: `#${hex.text}` }}>
                            {stat.value.toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="rounded-xl border p-4"
                    style={{ backgroundColor: `#${hex.bgAlt}`, borderColor: `#${hex.border}` }}
                  >
                    <div className="text-sm font-semibold" style={{ color: `#${hex.title}` }}>
                      Contribution Streak
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono">
                      <div>
                        <div className="text-lg font-semibold tabular-nums" style={{ color: `#${hex.text}` }}>
                          {contribStats.total.toLocaleString()}
                        </div>
                        <div className="text-[10px]" style={{ color: `#${hex.muted}` }}>
                          Total
                        </div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold tabular-nums" style={{ color: `#${hex.accent}` }}>
                          {contribStats.currentStreak}
                        </div>
                        <div className="text-[10px]" style={{ color: `#${hex.muted}` }}>
                          Current
                        </div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold tabular-nums" style={{ color: `#${hex.text}` }}>
                          {contribStats.longestStreak}
                        </div>
                        <div className="text-[10px]" style={{ color: `#${hex.muted}` }}>
                          Longest
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Top repositories preview table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr style={{ color: `#${hex.title}`, borderBottom: `1px solid #${hex.border}` }}>
                        <th className="py-2 pr-3 font-medium">Repository</th>
                        <th className="py-2 pr-3 font-medium">Language</th>
                        <th className="py-2 text-right font-medium">Stars</th>
                      </tr>
                    </thead>
                    <tbody>
                      {featuredRepos.map((repo) => (
                        <tr
                          key={repo.id}
                          style={{ borderBottom: `1px solid #${hex.border}55` }}
                        >
                          <td className="py-2 pr-3 font-medium" style={{ color: `#${hex.text}` }}>
                            {repo.name}
                          </td>
                          <td className="py-2 pr-3" style={{ color: `#${hex.muted}` }}>
                            {repo.language}
                          </td>
                          <td className="py-2 text-right font-mono tabular-nums" style={{ color: `#${hex.accent}` }}>
                            {repo.stars.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'markdown' && (
            <pre
              className="subtle-scroll overflow-x-auto rounded-xl border p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <code>{markdown}</code>
            </pre>
          )}

          {tab === 'setup' && (
            <div className="space-y-5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <div className="rounded-xl border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                <h3 className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                  01. Create your special profile repository
                </h3>
                <p className="mt-1.5">
                  On GitHub, create a <strong>public</strong> repository named exactly{' '}
                  <code className="rounded px-1.5 py-0.5 font-mono text-xs" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                    {profile.login}
                  </code>{' '}
                  and check <strong>Add a README file</strong>. GitHub automatically pins that file at the top of{' '}
                  <span className="font-mono text-xs">github.com/{profile.login}</span>.
                </p>
              </div>

              <div className="rounded-xl border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                <h3 className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                  02. Replace the live theme URL placeholder
                </h3>
                <p className="mt-1.5">
                  Deploy this animated web app (via GitHub Pages, Vercel, or Netlify), paste the live URL into the{' '}
                  <strong>Live Theme URL Placeholder</strong> box above, and add the same URL to your GitHub profile&apos;s{' '}
                  <strong>Website</strong> field under <em>Edit profile</em>.
                </p>
              </div>

              <div className="rounded-xl border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                <h3 className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                  03. Paste and commit your themed README.md
                </h3>
                <p className="mt-1.5">
                  Click <strong>Copy Markdown</strong> (or <strong>Download .md</strong>), open <span className="font-mono text-xs">README.md</span> in your{' '}
                  <span className="font-mono text-xs">{profile.login}/{profile.login}</span> repository, replace the contents, and commit your changes. Your themed header, badges, stats card, and streak graph go live immediately.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
