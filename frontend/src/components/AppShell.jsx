import { useEffect, useRef } from 'react';
import ScreenNav from './ScreenNav.jsx';

export default function AppShell({ pages, activeHash, children }) {
  const mainRef = useRef(null);
  const previousHash = useRef(activeHash);

  useEffect(() => {
    if (previousHash.current !== activeHash) {
      previousHash.current = activeHash;
      mainRef.current?.focus();
    }
  }, [activeHash]);

  function skipToMain(event) {
    event.preventDefault();
    mainRef.current?.focus();
  }

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={skipToMain}>
        Skip to main content
      </a>
      <header className="topbar">
        <p className="brand">Daily Tasks</p>
        <p className="brand-subtitle">Local-only task manager</p>
      </header>
      <div className="layout">
        <ScreenNav pages={pages} activeHash={activeHash} />
        <main className="screen-content" id="main-content" ref={mainRef} tabIndex={-1}>
          {children}
        </main>
      </div>
    </>
  );
}
