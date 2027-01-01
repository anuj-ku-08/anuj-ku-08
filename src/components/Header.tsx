interface HeaderProps {
  username: string;
  onEditClick: () => void;
}

export function Header({ username, onEditClick }: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-xl transition-colors duration-300"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#overview"
          className="font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-sm"
          style={{ color: 'var(--text-primary)' }}
        >
          {username}
        </a>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          style={{ color: 'var(--text-muted)' }}
        >
          <a
            href="#overview"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] hover:underline underline-offset-8 decoration-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-sm"
          >
            Overview
          </a>
          <a
            href="#repositories"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] hover:underline underline-offset-8 decoration-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-sm"
          >
            Repositories
          </a>
          <a
            href="#activity"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] hover:underline underline-offset-8 decoration-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-sm"
          >
            Activity
          </a>
          <a
            href="#languages"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] hover:underline underline-offset-8 decoration-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-sm"
          >
            Languages
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onEditClick}
          className="whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150 cursor-pointer hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent-primary)]"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-ink)',
          }}
        >
          Edit Profile
        </button>
      </div>
    </header>
  );
}
