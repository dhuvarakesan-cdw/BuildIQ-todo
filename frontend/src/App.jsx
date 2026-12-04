import { useRef, useState } from 'react';

function CalendarIcon() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M7 3v4m10-4v4M3 10h18m-14 4h2m3 0h2m3 0h1M7 17h2m3 0h2" />
    </svg>
  );
}

function CalendarIllustration() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="hero-art"
      viewBox="0 0 320 240"
      fill="none"
    >
      <circle cx="160" cy="120" r="99" fill="var(--tint)" />
      <circle cx="160" cy="120" r="113" stroke="var(--border)" strokeDasharray="2 7" />
      <rect x="83" y="63" width="154" height="122" rx="15" fill="var(--surface)" />
      <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <rect x="83" y="63" width="154" height="122" rx="15" />
        <path d="M83 96h154m-114-44v22m74-22v22" />
        <path d="M108 119h13m13 0h13m26 0h13m14 0h13m-105 22h13m13 0h13m53 0h13" />
        <path d="M108 163h13m13 0h13m26 0h13m14 0h13" />
        <circle cx="166" cy="141" r="12" fill="var(--tint)" />
        <path d="m161 141 3 3 7-7M44 157v14m-7-7h14m224-99v14m-7-7h14" />
      </g>
    </svg>
  );
}

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const mainRef = useRef(null);

  function skipToContent(event) {
    event.preventDefault();
    mainRef.current.focus();
  }

  return (
    <div className="shell" data-theme={isDark ? 'dark' : 'light'}>
      <a className="skip-link control" href="#main-content" onClick={skipToContent}>
        Skip to main content
      </a>
      <header className="site-header">
        <div className="container header-content">
          <div className="brand">
            <span className="brand-icon"><CalendarIcon /></span>
            <div>
              <span className="brand-name">Clinic Scheduling</span>
              <span className="brand-subtitle">Appointment services</span>
            </div>
          </div>
          <nav className="navigation" aria-label="Sample navigation">
            <a className="control" href="./" aria-current="page">Overview</a>
            <a className="control" href="#about-preview">About this preview</a>
          </nav>
          <button
            className="control theme-toggle"
            type="button"
            aria-pressed={isDark}
            onClick={() => setIsDark((previous) => !previous)}
          >
            Dark mode
          </button>
        </div>
      </header>

      <main id="main-content" className="container main-content" tabIndex={-1} ref={mainRef}>
        <section className="hero" aria-labelledby="preview-title">
          <div>
            <p className="eyebrow">Local preview · Sample only</p>
            <h1 id="preview-title">Appointment scheduling preview</h1>
            <p>Explore the appointment services layout without connecting to a live clinic.</p>
            <p className="viewing-as"><strong>Viewing as:</strong> Sample visitor</p>
          </div>
          <CalendarIllustration />
        </section>
        <section id="about-preview" className="preview-details" aria-labelledby="about-title">
          <h2 id="about-title">About this preview</h2>
          <p>
            This preview cannot book or change appointments, access clinic records, or grant
            production access. It does not qualify a vendor or approve a production launch.
          </p>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-content">
          <span>Clinic Scheduling · Local preview</span>
          <span>Preview time zone: UTC</span>
        </div>
      </footer>
    </div>
  );
}
