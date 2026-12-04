import { useId, useRef, useState } from 'react';

function ShellIcon({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export default function AppShell({ children, headerActions }) {
  const [isDark, setIsDark] = useState(false);
  const mainId = useId();
  const mainRef = useRef(null);

  return (
    <div className="app-shell" data-theme={isDark ? 'dark' : 'light'}>
      <a className="skip-link" href={`#${mainId}`} onClick={() => mainRef.current?.focus()}>
        Skip to main content
      </a>
      <header className="shell-header">
        <div className="shell-wrapper shell-header__inner">
          <div className="shell-brand">
            <span className="shell-brand__mark">
              <ShellIcon>
                <path d="m3 6 1.5 1.5L7 5m-4 7 1.5 1.5L7 11m-4 7 1.5 1.5L7 17M11 6h10m-10 6h10m-10 6h10" />
              </ShellIcon>
            </span>
            <span>Private Todo List</span>
          </div>
          <div className="shell-header__actions">
            {headerActions}
            <button
              className="button button--icon"
              type="button"
              aria-label="Dark mode"
              aria-pressed={isDark}
              onClick={() => setIsDark((current) => !current)}
            >
              <ShellIcon>
                {isDark ? (
                  <>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19" />
                  </>
                ) : (
                  <path d="M20.8 14.2A9 9 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z" />
                )}
              </ShellIcon>
            </button>
          </div>
        </div>
      </header>

      <main className="shell-main reading-width" id={mainId} tabIndex={-1} ref={mainRef}>
        {children}
      </main>

      <footer className="shell-footer">
        <div className="shell-wrapper shell-footer__inner">
          <ShellIcon>
            <rect x="5" y="10" width="14" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
          </ShellIcon>
          <span>Invite-only access</span>
        </div>
      </footer>
    </div>
  );
}
