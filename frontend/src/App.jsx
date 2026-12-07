import { useEffect, useRef, useSyncExternalStore } from 'react';

const pages = [
  { hash: '#dashboard', title: 'Dashboard' },
  { hash: '#tasks', title: 'Tasks' },
  { hash: '#create', title: 'Create Task' },
];

function subscribeToHash(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function readHash() {
  return window.location.hash;
}

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, readHash);
  const page = pages.find((entry) => entry.hash === hash) ?? pages[0];
  const mainRef = useRef(null);
  const previousRoute = useRef(page.hash);

  useEffect(() => {
    if (previousRoute.current !== page.hash) {
      previousRoute.current = page.hash;
      mainRef.current?.focus();
    }
  }, [page.hash]);

  function skipToMain(event) {
    event.preventDefault();
    mainRef.current?.focus();
  }

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={skipToMain}>
        Skip to main content
      </a>
      <header className="topbar">Task Management</header>
      <div className="layout">
        <nav aria-label="Primary">
          {pages.map(({ hash: path, title }) => (
            <a key={path} href={path} aria-current={page.hash === path ? 'page' : undefined}>
              {title}
            </a>
          ))}
        </nav>
        <main id="main-content" ref={mainRef} tabIndex={-1}>
          <h1>{page.title}</h1>
        </main>
      </div>
    </>
  );
}
