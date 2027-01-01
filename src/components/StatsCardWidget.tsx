import { useState, type PointerEvent } from 'react';
import {
  SlidersHorizontal,
  GitCommitHorizontal,
  GitPullRequest,
  CircleDot,
  Star,
  FileCode2,
} from 'lucide-react';
import type {
  ActivityTotals,
  ContributionStats,
  StatsCardConfig,
  StatsGlowLevel,
  StatsGradientStyle,
  StatsLayoutMode,
  ThemePreset,
} from '../types/profile';

interface StatsCardWidgetProps {
  username: string;
  theme: ThemePreset;
  contribStats: ContributionStats;
  activityTotals: ActivityTotals;
  totalStars: number;
  config: StatsCardConfig;
  onChangeConfig: (next: StatsCardConfig) => void;
  onOpenReadme: () => void;
}

export function StatsCardWidget({
  username,
  theme,
  contribStats,
  activityTotals,
  totalStars,
  config,
  onChangeConfig,
  onOpenReadme,
}: StatsCardWidgetProps) {
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const metrics = [
    {
      key: 'showCommits' as const,
      label: 'Total Commits',
      shortLabel: 'Commits',
      value: contribStats.total,
      icon: GitCommitHorizontal,
      color: 'var(--accent-primary)',
    },
    {
      key: 'showPrs' as const,
      label: 'Pull Requests',
      shortLabel: 'PRs',
      value: activityTotals.pullRequests,
      icon: GitPullRequest,
      color: 'var(--accent-secondary)',
    },
    {
      key: 'showIssues' as const,
      label: 'Issues',
      shortLabel: 'Issues',
      value: activityTotals.issues,
      icon: CircleDot,
      color: 'var(--accent-tertiary)',
    },
    {
      key: 'showStars' as const,
      label: 'Total Stars',
      shortLabel: 'Stars',
      value: totalStars,
      icon: Star,
      color: 'var(--accent-primary)',
    },
  ];

  const enabledCount = metrics.filter((m) => config[m.key]).length;
  const visibleMetrics = metrics.filter((m) => config[m.key]);

  const toggleMetric = (key: 'showCommits' | 'showPrs' | 'showIssues' | 'showStars') => {
    const currentlyOn = config[key];
    // Prevent hiding the last visible metric so the card always remains meaningful
    if (currentlyOn && enabledCount <= 1) return;
    onChangeConfig({ ...config, [key]: !currentlyOn });
  };

  // Dynamic gradient surface matching active theme
  const surfaceBackground =
    config.gradientStyle === 'wash'
      ? `radial-gradient(circle at 0% 0%, rgba(var(--glow-rgb), 0.18), transparent 55%), radial-gradient(circle at 100% 100%, rgba(var(--glow-secondary-rgb), 0.16), transparent 55%), var(--bg-surface)`
      : config.gradientStyle === 'diagonal'
        ? `linear-gradient(135deg, rgba(var(--glow-rgb), 0.18) 0%, var(--bg-surface) 46%, rgba(var(--glow-secondary-rgb), 0.18) 100%)`
        : 'var(--bg-surface)';

  const borderColor =
    config.glowLevel === 'vivid'
      ? 'var(--accent-primary)'
      : config.glowLevel === 'subtle'
        ? 'var(--border-strong)'
        : 'var(--border-subtle)';

  const boxShadow =
    config.glowLevel === 'vivid'
      ? '0 0 0 1px rgba(var(--glow-rgb), 0.35), 0 18px 50px -12px rgba(var(--glow-rgb), 0.38), var(--card-shadow)'
      : config.glowLevel === 'subtle'
        ? '0 14px 36px -18px rgba(var(--glow-rgb), 0.24), var(--card-shadow)'
        : 'var(--card-shadow)';

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className="relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 transition-all duration-300 backdrop-blur-xl sm:p-7"
      style={{
        background: surfaceBackground,
        borderColor,
        boxShadow,
      }}
    >
      {/* Top gradient rim line when glow is enabled */}
      {config.glowLevel !== 'off' && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{
            opacity: config.glowLevel === 'vivid' ? 0.95 : 0.55,
            background:
              'linear-gradient(90deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)',
          }}
          aria-hidden="true"
        />
      )}

      {/* Card header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            className="font-display text-xl font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            GitHub Stats
          </h3>
          <p className="mt-0.5 truncate text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
            @{username} · {activityTotals.source === 'live' ? 'Live totals' : 'Estimated totals'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCustomizeOpen((prev) => !prev)}
          aria-expanded={customizeOpen}
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
          style={{
            borderColor: customizeOpen ? 'var(--accent-primary)' : 'var(--border-subtle)',
            backgroundColor: customizeOpen ? 'var(--accent-soft)' : 'transparent',
            color: customizeOpen ? 'var(--accent-primary)' : 'var(--text-secondary)',
          }}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          Customize
        </button>
      </div>

      {/* Metrics view obeying chosen layout mode */}
      <div
        className={`mt-6 flex-1 ${
          config.layoutMode === 'grid'
            ? 'grid grid-cols-2 gap-3.5 content-start'
            : config.layoutMode === 'list'
              ? 'flex flex-col gap-2.5'
              : 'flex flex-wrap items-stretch gap-2.5 content-start'
        }`}
      >
        {visibleMetrics.map((metric) => {
          const Icon = metric.icon;
          if (config.layoutMode === 'list') {
            return (
              <div
                key={metric.key}
                className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor:
                    theme.mode === 'light' ? 'rgba(255,255,255,0.58)' : 'rgba(0,0,0,0.2)',
                }}
              >
                <span className="inline-flex items-center gap-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <Icon className="h-4 w-4 shrink-0" style={{ color: metric.color }} aria-hidden="true" />
                  {metric.label}
                </span>
                <span
                  className="font-mono text-lg font-semibold tabular-nums"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {metric.value.toLocaleString()}
                </span>
              </div>
            );
          }

          if (config.layoutMode === 'compact') {
            return (
              <div
                key={metric.key}
                className="flex min-w-[110px] flex-1 flex-col justify-center rounded-xl border px-3.5 py-2.5"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor:
                    theme.mode === 'light' ? 'rgba(255,255,255,0.58)' : 'rgba(0,0,0,0.2)',
                }}
              >
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {metric.shortLabel}
                </span>
                <span
                  className="mt-0.5 font-mono text-lg font-semibold tabular-nums"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {metric.value.toLocaleString()}
                </span>
              </div>
            );
          }

          // Default 2x2 grid card
          return (
            <div
              key={metric.key}
              className="flex flex-col justify-between rounded-xl border p-4 transition-colors"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor:
                  theme.mode === 'light' ? 'rgba(255,255,255,0.58)' : 'rgba(0,0,0,0.2)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <Icon className="h-4 w-4 shrink-0" style={{ color: metric.color }} aria-hidden="true" />
                <span className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {metric.shortLabel}
                </span>
              </div>
              <div
                className="mt-3 font-mono text-2xl font-semibold tabular-nums sm:text-[1.65rem]"
                style={{ color: 'var(--text-primary)' }}
              >
                {metric.value.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {metric.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable inline customization panel */}
      {customizeOpen && (
        <div
          className="mt-5 space-y-4 rounded-xl border p-4 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor:
              theme.mode === 'light' ? 'rgba(255,255,255,0.72)' : 'rgba(0,0,0,0.28)',
          }}
        >
          {/* Show / Hide metrics */}
          <div>
            <div className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              Visible Metrics
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {metrics.map((m) => {
                const checked = config[m.key];
                const locked = checked && enabledCount <= 1;
                return (
                  <label
                    key={m.key}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition-colors ${
                      locked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-[var(--border-strong)]'
                    }`}
                    style={{
                      borderColor: checked ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={locked}
                      onChange={() => toggleMetric(m.key)}
                      className="accent-[var(--accent-primary)]"
                    />
                    <span className="truncate">{m.shortLabel}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Border Glow */}
          <div>
            <div className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              Border Glow
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(['off', 'subtle', 'vivid'] as StatsGlowLevel[]).map((level) => {
                const active = config.glowLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, glowLevel: level })}
                    className="rounded-md border px-2.5 py-1.5 font-medium capitalize transition-colors cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                      color: active ? 'var(--accent-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gradient Style */}
          <div>
            <div className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              Gradient Style
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  ['wash', 'Wash'],
                  ['diagonal', 'Diagonal'],
                  ['matte', 'Matte'],
                ] as Array<[StatsGradientStyle, string]>
              ).map(([id, label]) => {
                const active = config.gradientStyle === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, gradientStyle: id })}
                    className="rounded-md border px-2.5 py-1.5 font-medium transition-colors cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                      color: active ? 'var(--accent-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Layout Mode */}
          <div>
            <div className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              Card Layout
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  ['grid', 'Grid'],
                  ['list', 'List'],
                  ['compact', 'Compact'],
                ] as Array<[StatsLayoutMode, string]>
              ).map(([id, label]) => {
                const active = config.layoutMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, layoutMode: id })}
                    className="rounded-md border px-2.5 py-1.5 font-medium transition-colors cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                      color: active ? 'var(--accent-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Footer export trigger */}
      <div
        className="mt-6 flex items-center justify-between gap-3 border-t pt-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <span className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
          {theme.name} palette
        </span>
        <button
          type="button"
          onClick={onOpenReadme}
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-all cursor-pointer hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-ink)',
          }}
        >
          <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
          Profile README
        </button>
      </div>
    </div>
  );
}
