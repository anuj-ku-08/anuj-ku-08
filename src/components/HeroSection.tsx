import { useState, useEffect } from 'react';
import { ArrowDownRight, ExternalLink, MapPin, Building2, Globe } from 'lucide-react';
import type { GitHubProfile } from '../types/profile';

interface HeroSectionProps {
  profile: GitHubProfile;
  totalStars: number;
  totalForks: number;
  totalContributions: number;
  repoCount: number;
  isLoading: boolean;
}

export function HeroSection({
  profile,
  totalStars,
  totalForks,
  totalContributions,
  repoCount,
  isLoading,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [profile.avatarUrl]);

  const initials = (profile.name || profile.login)
    .split(/[\s-_]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const showAvatar = Boolean(profile.avatarUrl) && !imgFailed;

  const kpis = [
    { label: 'Public Repositories', value: Math.max(profile.publicRepos, repoCount) },
    { label: 'Total Stars', value: totalStars },
    { label: 'Total Forks', value: totalForks },
    { label: 'Yearly Contributions', value: totalContributions },
  ];

  return (
    <section id="overview" className="scroll-mt-20 pt-10 pb-8 sm:pt-14 sm:pb-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Balanced 2-Column Hero Split */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left column: Identity & narrative */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p
              className="mb-3 font-mono text-sm tracking-tight"
              style={{ color: 'var(--accent-primary)' }}
            >
              github.com/{profile.login}
            </p>

            {isLoading ? (
              <div className="space-y-4">
                <div
                  className="h-12 w-3/4 animate-pulse rounded-xl"
                  style={{ backgroundColor: 'var(--border-subtle)' }}
                />
                <div
                  className="h-5 w-full max-w-xl animate-pulse rounded-lg"
                  style={{ backgroundColor: 'var(--border-subtle)' }}
                />
                <div
                  className="h-5 w-2/3 animate-pulse rounded-lg"
                  style={{ backgroundColor: 'var(--border-subtle)' }}
                />
              </div>
            ) : (
              <>
                <h1
                  className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {profile.name}
                </h1>
                <p
                  className="mt-4 max-w-xl text-base leading-relaxed sm:text-[1.0625rem]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {profile.bio}
                </p>
              </>
            )}

            {/* Clean unboxed metadata strip */}
            <div
              className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm"
              style={{ color: 'var(--text-muted)' }}
            >
              {profile.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {profile.location}
                </span>
              )}
              {profile.location && profile.company && <span aria-hidden="true">·</span>}
              {profile.company && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {profile.company}
                </span>
              )}
              {(profile.location || profile.company) && <span aria-hidden="true">·</span>}
              <span>Joined {profile.joinedYear}</span>
              {profile.blog && (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href={profile.blog}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent-primary)] hover:underline underline-offset-4"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    Website
                  </a>
                </>
              )}
            </div>

            {/* Primary & secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#repositories"
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-ink)',
                }}
              >
                Explore Repositories
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={profile.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                View on GitHub
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right column: Luminous Avatar Showcase Card */}
          <div className="lg:col-span-5">
            <div
              className="glow-tilt-card flex h-full flex-col items-center justify-center rounded-2xl p-8 text-center"
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const rx = ((y - rect.height / 2) / rect.height) * -6;
                const ry = ((x - rect.width / 2) / rect.width) * 6;
                e.currentTarget.style.setProperty('--mx', `${x}px`);
                e.currentTarget.style.setProperty('--my', `${y}px`);
                e.currentTarget.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
                e.currentTarget.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.setProperty('--rx', '0deg');
                e.currentTarget.style.setProperty('--ry', '0deg');
              }}
            >
              <div className="relative mb-5">
                <div
                  className="absolute -inset-2 rounded-full opacity-65 blur-md transition-all duration-300"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary), var(--accent-tertiary))',
                  }}
                  aria-hidden="true"
                />
                <div
                  className="relative h-28 w-28 overflow-hidden rounded-full border-2 sm:h-32 sm:w-32"
                  style={{
                    borderColor: 'var(--border-strong)',
                    background:
                      'linear-gradient(135deg, var(--bg-elevated) 0%, var(--bg-surface-solid) 100%)',
                  }}
                >
                  {showAvatar ? (
                    <img
                      src={profile.avatarUrl}
                      alt={`${profile.name} GitHub avatar`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center font-display text-3xl font-bold tracking-tight"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {initials || 'AK'}
                    </div>
                  )}
                </div>
              </div>

              <div className="font-display text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                @{profile.login}
              </div>
              <div className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                {profile.source === 'live'
                  ? 'Live GitHub Profile'
                  : profile.source === 'custom'
                    ? 'Customized Profile'
                    : 'Starter Profile Preview'}
              </div>

              <div
                className="mt-6 grid w-full grid-cols-2 gap-4 border-t pt-5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div>
                  <div
                    className="font-mono text-2xl font-semibold tabular-nums"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {profile.followers.toLocaleString()}
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                    Followers
                  </div>
                </div>
                <div>
                  <div
                    className="font-mono text-2xl font-semibold tabular-nums"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {profile.following.toLocaleString()}
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                    Following
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column KPI Strip Below Hero Split */}
        <div
          className="glass-panel mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl lg:grid-cols-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {kpis.map((item, idx) => (
            <div
              key={item.label}
              className={`px-6 py-5 transition-colors duration-200 hover:bg-[var(--accent-soft)] ${
                idx > 0 ? 'lg:border-l' : ''
              } ${idx >= 2 ? 'border-t lg:border-t-0' : ''} ${idx % 2 === 1 ? 'border-l' : ''}`}
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div
                className="font-mono text-2xl font-semibold tabular-nums sm:text-3xl"
                style={{ color: 'var(--text-primary)' }}
              >
                {isLoading ? '—' : item.value.toLocaleString()}
              </div>
              <div className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
