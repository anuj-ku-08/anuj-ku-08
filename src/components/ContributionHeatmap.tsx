import { useMemo, useState } from 'react';
import type { ContributionDay, ContributionStats } from '../types/profile';
import { formatShortDate } from '../services/github';

interface ContributionHeatmapProps {
  days: ContributionDay[];
  stats: ContributionStats;
  source: 'live' | 'estimated';
  themeKey: string;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export function ContributionHeatmap({ days, stats, source, themeKey }: ContributionHeatmapProps) {
  const [hovered, setHovered] = useState<ContributionDay | null>(null);

  const { weeks, monthLabels } = useMemo(() => {
    if (days.length === 0) return { weeks: [] as Array<Array<ContributionDay | null>>, monthLabels: [] as Array<{ col: number; label: string }> };

    const firstDate = new Date(`${days[0].date}T00:00:00`);
    const leadingBlanks = firstDate.getDay();
    const padded: Array<ContributionDay | null> = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...days,
    ];

    const grouped: Array<Array<ContributionDay | null>> = [];
    for (let i = 0; i < padded.length; i += 7) {
      grouped.push(padded.slice(i, i + 7));
    }

    const labels: Array<{ col: number; label: string }> = [];
    let lastMonth = -1;
    grouped.forEach((week, colIdx) => {
      const sample = week.find(Boolean);
      if (!sample) return;
      const month = new Date(`${sample.date}T00:00:00`).getMonth();
      if (month !== lastMonth) {
        if (colIdx === 0 || colIdx - (labels[labels.length - 1]?.col ?? -10) >= 3) {
          labels.push({ col: colIdx, label: MONTH_NAMES[month] });
          lastMonth = month;
        }
      }
    });

    return { weeks: grouped, monthLabels: labels };
  }, [days]);

  const activeInfo = hovered
    ? `${hovered.count} contribution${hovered.count === 1 ? '' : 's'} on ${formatShortDate(hovered.date)}`
    : 'Hover or focus a square to inspect daily contributions';

  return (
    <section id="activity" className="scroll-mt-20 py-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="glass-panel rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                className="font-display text-2xl font-semibold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                Contribution Activity
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                {stats.total.toLocaleString()} contributions in the last 12 months
                <span aria-hidden="true"> · </span>
                <span>{source === 'live' ? 'Live GitHub calendar' : 'Estimated activity'}</span>
              </p>
            </div>

            <div className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }} aria-live="polite">
              {activeInfo}
            </div>
          </div>

          {/* Heatmap grid container */}
          <div className="subtle-scroll mt-6 overflow-x-auto pb-2">
            <div className="inline-block min-w-[680px]">
              {/* Month labels */}
              <div className="mb-1.5 flex pl-9 text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                <div
                  className="grid gap-[4px]"
                  style={{ gridTemplateColumns: `repeat(${weeks.length}, 12px)` }}
                >
                  {weeks.map((_, colIdx) => {
                    const match = monthLabels.find((m) => m.col === colIdx);
                    return (
                      <div key={colIdx} className="overflow-visible whitespace-nowrap text-[10px]">
                        {match ? match.label : ''}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                {/* Weekday labels */}
                <div
                  className="grid w-7 shrink-0 gap-[4px] text-right font-mono text-[10px]"
                  style={{ color: 'var(--text-muted)', gridTemplateRows: 'repeat(7, 12px)' }}
                >
                  {DAY_LABELS.map((label, idx) => (
                    <span key={idx} className="leading-[12px]">
                      {label}
                    </span>
                  ))}
                </div>

                {/* Contribution columns */}
                <div
                  key={themeKey}
                  className="grid gap-[4px]"
                  style={{ gridTemplateColumns: `repeat(${weeks.length}, 12px)` }}
                  role="grid"
                  aria-label="Contribution heatmap calendar"
                >
                  {weeks.map((week, colIdx) => (
                    <div key={colIdx} className="grid gap-[4px]" style={{ gridTemplateRows: 'repeat(7, 12px)' }}>
                      {Array.from({ length: 7 }).map((_, rowIdx) => {
                        const day = week[rowIdx];
                        if (!day) {
                          return <div key={rowIdx} className="h-[12px] w-[12px]" />;
                        }
                        const isHovered = hovered?.date === day.date;
                        return (
                          <button
                            key={day.date}
                            type="button"
                            onMouseEnter={() => setHovered(day)}
                            onFocus={() => setHovered(day)}
                            onMouseLeave={() => setHovered(null)}
                            onBlur={() => setHovered(null)}
                            aria-label={`${day.count} contributions on ${formatShortDate(day.date)}`}
                            className="heatmap-cell-anim h-[12px] w-[12px] rounded-[3px] transition-transform duration-150 hover:scale-125 focus-visible:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
                            style={{
                              backgroundColor: `var(--heatmap-${day.level})`,
                              animationDelay: `${Math.min(colIdx * 9, 420)}ms`,
                              boxShadow:
                                isHovered && day.level > 0
                                  ? '0 0 10px rgba(var(--glow-rgb), 0.75)'
                                  : day.level === 4
                                    ? '0 0 8px rgba(var(--glow-rgb), 0.32)'
                                    : 'none',
                            }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Legend & Summary stats */}
          <div
            className="mt-6 flex flex-col gap-5 border-t pt-5 lg:flex-row lg:items-center lg:justify-between"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
              <div>
                <div className="font-mono text-lg font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {stats.longestStreak} days
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Longest Streak
                </div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {stats.currentStreak} days
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Current Streak
                </div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {stats.activeDays}
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Active Days
                </div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {stats.mostActiveDay.count}
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Best Day {stats.mostActiveDay.date ? `(${stats.mostActiveDay.date.slice(5)})` : ''}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span>Less</span>
              {[0, 1, 2, 3, 4].map((lvl) => (
                <span
                  key={lvl}
                  className="h-3 w-3 rounded-[3px]"
                  style={{ backgroundColor: `var(--heatmap-${lvl})` }}
                  aria-hidden="true"
                />
              ))}
              <span>More</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
