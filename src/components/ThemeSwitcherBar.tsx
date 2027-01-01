import { useState } from 'react';
import { Pause, Play, RefreshCw, Info, Check, FileCode2 } from 'lucide-react';
import type { ThemeId } from '../types/profile';
import { THEME_PRESETS } from '../data/themes';
import type { ParticleDensity } from './AmbientBackground';

interface ThemeSwitcherBarProps {
  activeTheme: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
  paused: boolean;
  onTogglePaused: () => void;
  density: ParticleDensity;
  onChangeDensity: (density: ParticleDensity) => void;
  onRefresh: () => void;
  isLoading: boolean;
  statusNote?: string;
  onOpenEdit: () => void;
  onOpenReadme: () => void;
}

export function ThemeSwitcherBar({
  activeTheme,
  onSelectTheme,
  paused,
  onTogglePaused,
  density,
  onChangeDensity,
  onRefresh,
  isLoading,
  statusNote,
  onOpenEdit,
  onOpenReadme,
}: ThemeSwitcherBarProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section aria-label="Theme and animation controls" className="pb-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Theme Presets
            </h2>
            <p className="mt-0.5 text-sm" style={{ color: 'var(--text-muted)' }}>
              Switch ambient gradients, particle colors, and glass lighting instantly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented density selector */}
            <div
              role="group"
              aria-label="Particle density"
              className="flex items-center gap-1 rounded-lg border p-1"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              {(['low', 'medium', 'high'] as ParticleDensity[]).map((level) => {
                const selected = density === level;
                const label = level === 'low' ? 'Subtle' : level === 'medium' ? 'Balanced' : 'Rich';
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onChangeDensity(level)}
                    className="whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    style={{
                      backgroundColor: selected ? 'var(--accent-soft)' : 'transparent',
                      color: selected ? 'var(--accent-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onTogglePaused}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              {paused ? (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Resume Motion
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Pause Motion
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer hover:border-[var(--border-strong)] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {isLoading ? 'Syncing' : 'Sync GitHub'}
            </button>

            <button
              type="button"
              onClick={onOpenReadme}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              Profile README
            </button>
          </div>
        </div>

        {/* 4 Sample Theme Cards with generated preview images */}
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {THEME_PRESETS.map((preset) => {
            const isActive = activeTheme === preset.id;
            const imgFailed = failedImages[preset.id];
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectTheme(preset.id)}
                aria-pressed={isActive}
                className="group relative overflow-hidden rounded-xl border text-left transition-all duration-200 cursor-pointer hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                style={{
                  borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  boxShadow: isActive ? '0 0 0 1px var(--accent-primary), var(--card-shadow)' : 'none',
                }}
              >
                <div
                  className="relative aspect-[16/9] w-full overflow-hidden"
                  style={{ background: preset.swatchGradient }}
                >
                  {!imgFailed && (
                    <img
                      src={preset.previewImage}
                      alt={`${preset.name} theme preview`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [preset.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.12) 48%, transparent 100%)',
                    }}
                  />
                  {isActive && (
                    <span
                      className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full shadow-md"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-ink)',
                      }}
                      aria-label="Active theme"
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div
                      className="truncate text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {preset.name}
                    </div>
                    <div className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                      {preset.subtitle}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quiet inline fallback/sync note when relevant */}
        {statusNote && (
          <div
            className="mt-5 flex flex-col gap-2 rounded-xl border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
            }}
          >
            <div className="flex items-start gap-2.5">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: 'var(--accent-primary)' }}
                aria-hidden="true"
              />
              <span>{statusNote}</span>
            </div>
            <button
              type="button"
              onClick={onOpenEdit}
              className="self-start whitespace-nowrap shrink-0 text-sm font-medium underline underline-offset-4 transition-opacity hover:opacity-80 cursor-pointer sm:self-auto"
              style={{ color: 'var(--accent-primary)' }}
            >
              Customize profile
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
