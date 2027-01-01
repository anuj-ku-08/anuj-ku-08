import type { PointerEvent } from 'react';
import { Star, GitFork, Pin, ArrowUpRight } from 'lucide-react';
import type { Repository } from '../types/profile';
import { formatRelativeDate } from '../services/github';

interface RepoCardProps {
  repo: Repository;
  onSelect: (repo: Repository) => void;
  reducedMotion?: boolean;
}

export function RepoCard({ repo, onSelect, reducedMotion = false }: RepoCardProps) {
  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mx', `${x}px`);
    e.currentTarget.style.setProperty('--my', `${y}px`);
    if (!reducedMotion) {
      const rx = ((y - rect.height / 2) / rect.height) * -7;
      const ry = ((x - rect.width / 2) / rect.width) * 7;
      e.currentTarget.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      e.currentTarget.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    }
  };

  const handlePointerLeave = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(repo)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="glow-tilt-card group flex h-full w-full flex-col rounded-2xl p-6 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
    >
      {/* Top title row */}
      <div className="flex w-full items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3
              className="truncate font-display text-lg font-semibold tracking-tight transition-colors group-hover:text-[var(--accent-primary)]"
              style={{ color: 'var(--text-primary)' }}
            >
              {repo.name}
            </h3>
            {repo.pinned && (
              <Pin
                className="h-3.5 w-3.5 shrink-0 rotate-45"
                style={{ color: 'var(--accent-primary)' }}
                aria-label="Pinned repository"
              />
            )}
          </div>
        </div>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 opacity-45 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
          style={{ color: 'var(--accent-primary)' }}
          aria-hidden="true"
        />
      </div>

      {/* Description */}
      <p
        className="mt-2.5 line-clamp-2 flex-1 text-sm leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
      >
        {repo.description}
      </p>

      {/* Unboxed inline metadata row (zero pills) */}
      <div
        className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t pt-4 text-xs"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--text-secondary)' }}>
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: repo.languageColor }}
            aria-hidden="true"
          />
          {repo.language}
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
          <Star className="h-3.5 w-3.5" aria-hidden="true" />
          {repo.stars.toLocaleString()}
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
          <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
          {repo.forks.toLocaleString()}
        </span>
        <span aria-hidden="true" className="hidden sm:inline">
          ·
        </span>
        <span className="hidden sm:inline ml-auto font-mono">
          {formatRelativeDate(repo.updatedAt)}
        </span>
      </div>
    </button>
  );
}
