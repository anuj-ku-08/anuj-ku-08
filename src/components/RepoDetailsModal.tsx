import { useEffect } from 'react';
import {
  X,
  Star,
  GitFork,
  AlertCircle,
  ExternalLink,
  Pin,
  Pencil,
  Globe,
} from 'lucide-react';
import type { Repository } from '../types/profile';
import { formatRelativeDate } from '../services/github';

interface RepoDetailsModalProps {
  repo: Repository | null;
  onClose: () => void;
  onTogglePin: (id: Repository['id']) => void;
  onEditRepo: (repo: Repository) => void;
}

export function RepoDetailsModal({
  repo,
  onClose,
  onTogglePin,
  onEditRepo,
}: RepoDetailsModalProps) {
  useEffect(() => {
    if (!repo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [repo, onClose]);

  if (!repo) return null;

  const breakdown =
    repo.languagesBreakdown && repo.languagesBreakdown.length > 0
      ? repo.languagesBreakdown
      : [{ name: repo.language, pct: 100, color: repo.languageColor }];

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="repo-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="animate-modal-in relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface-solid)',
          borderColor: 'var(--border-strong)',
        }}
      >
        {/* Top ambient edge glow */}
        <div
          className="h-1 w-full"
          style={{
            background:
              'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), var(--accent-tertiary))',
          }}
          aria-hidden="true"
        />

        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                {repo.fullName}
              </div>
              <h2
                id="repo-modal-title"
                className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl"
                style={{ color: 'var(--text-primary)' }}
              >
                {repo.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close repository details"
              className="rounded-lg border p-2 transition-colors cursor-pointer hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p
            className="mt-4 text-base leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {repo.description}
          </p>

          {repo.notes && (
            <p
              className="mt-3 text-sm leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {repo.notes}
            </p>
          )}

          {/* Metrics strip */}
          <div
            className="mt-6 grid grid-cols-3 gap-4 border-y py-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <div
                className="flex items-center gap-1.5 font-mono text-xl font-semibold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                <Star className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                {repo.stars.toLocaleString()}
              </div>
              <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                Stars
              </div>
            </div>
            <div>
              <div
                className="flex items-center gap-1.5 font-mono text-xl font-semibold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                <GitFork className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} aria-hidden="true" />
                {repo.forks.toLocaleString()}
              </div>
              <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                Forks
              </div>
            </div>
            <div>
              <div
                className="flex items-center gap-1.5 font-mono text-xl font-semibold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                <AlertCircle className="h-4 w-4" style={{ color: 'var(--accent-tertiary)' }} aria-hidden="true" />
                {repo.openIssues.toLocaleString()}
              </div>
              <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                Open Issues
              </div>
            </div>
          </div>

          {/* Language composition bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                Language Breakdown
              </span>
              <span className="font-mono">Updated {formatRelativeDate(repo.updatedAt)}</span>
            </div>
            <div
              className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--heatmap-0)' }}
            >
              {breakdown.map((item) => (
                <div
                  key={item.name}
                  style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                  title={`${item.name}: ${item.pct}%`}
                />
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {breakdown.map((item) => (
                <span key={item.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span>{item.name}</span>
                  <span className="font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {item.pct}%
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Clean unboxed topics */}
          {repo.topics.length > 0 && (
            <div className="mt-5 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                Topics:
              </span>{' '}
              {repo.topics.join(' · ')}
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={repo.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-ink)',
                }}
              >
                Open on GitHub
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              {repo.homepage && (
                <a
                  href={repo.homepage}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:border-[var(--border-strong)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Live Demo
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onTogglePin(repo.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:border-[var(--border-strong)]"
                style={{
                  borderColor: repo.pinned ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: repo.pinned ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  backgroundColor: repo.pinned ? 'var(--accent-soft)' : 'transparent',
                }}
              >
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                {repo.pinned ? 'Pinned' : 'Pin Repo'}
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditRepo(repo);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:border-[var(--border-strong)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
