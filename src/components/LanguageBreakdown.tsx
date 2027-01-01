import type { LanguageStat } from '../types/profile';

interface LanguageBreakdownProps {
  languages: LanguageStat[];
  selectedLanguage: string;
  onSelectLanguage: (lang: string) => void;
}

export function LanguageBreakdown({
  languages,
  selectedLanguage,
  onSelectLanguage,
}: LanguageBreakdownProps) {
  const handlePick = (langName: string) => {
    const next = selectedLanguage === langName ? 'All' : langName;
    onSelectLanguage(next);
    const section = document.getElementById('repositories');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="languages" className="scroll-mt-20 pt-4 pb-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="glass-panel rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                className="font-display text-2xl font-semibold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                Language Breakdown
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                Click any language below to filter the repository showcase above.
              </p>
            </div>
            {selectedLanguage !== 'All' && (
              <button
                type="button"
                onClick={() => onSelectLanguage('All')}
                className="self-start text-sm font-medium underline underline-offset-4 transition-opacity hover:opacity-80 cursor-pointer sm:self-auto"
                style={{ color: 'var(--accent-primary)' }}
              >
                Clear filter ({selectedLanguage})
              </button>
            )}
          </div>

          {languages.length === 0 ? (
            <p className="mt-6 text-sm" style={{ color: 'var(--text-muted)' }}>
              Add repositories to view language distribution.
            </p>
          ) : (
            <>
              {/* Stacked proportional bar */}
              <div
                className="mt-6 flex h-3.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--heatmap-0)' }}
                role="img"
                aria-label="Repository language distribution bar"
              >
                {languages.map((lang) => {
                  const isDimmed = selectedLanguage !== 'All' && selectedLanguage !== lang.name;
                  return (
                    <button
                      key={lang.name}
                      type="button"
                      onClick={() => handlePick(lang.name)}
                      title={`${lang.name}: ${lang.percentage}% (${lang.repoCount} repos)`}
                      aria-label={`Filter repositories by ${lang.name}`}
                      className="h-full transition-opacity duration-200 cursor-pointer hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                      style={{
                        width: `${Math.max(lang.percentage, 3)}%`,
                        backgroundColor: lang.color,
                        opacity: isDimmed ? 0.28 : 1,
                      }}
                    />
                  );
                })}
              </div>

              {/* Interactive language rows */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {languages.map((lang) => {
                  const isActive = selectedLanguage === lang.name;
                  return (
                    <button
                      key={lang.name}
                      type="button"
                      onClick={() => handlePick(lang.name)}
                      aria-pressed={isActive}
                      className="group flex flex-col rounded-xl border p-4 text-left transition-all duration-150 cursor-pointer hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                      style={{
                        borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        backgroundColor: isActive ? 'var(--accent-soft)' : 'transparent',
                      }}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: lang.color }}
                            aria-hidden="true"
                          />
                          <span
                            className="truncate text-sm font-medium"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {lang.name}
                          </span>
                        </span>
                        <span
                          className="font-mono text-sm font-semibold tabular-nums"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {lang.percentage}%
                        </span>
                      </div>

                      <div
                        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--heatmap-0)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${lang.percentage}%`,
                            backgroundColor: lang.color,
                          }}
                        />
                      </div>

                      <div
                        className="mt-2.5 text-xs font-mono tabular-nums"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {lang.repoCount} {lang.repoCount === 1 ? 'repo' : 'repos'} · {lang.stars.toLocaleString()} stars
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
