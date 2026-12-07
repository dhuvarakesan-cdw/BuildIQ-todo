export default function ScreenNav({ pages, activeHash }) {
  return (
    <nav className="screen-nav" aria-label="Primary">
      {pages.map(({ hash, title }) => (
        <a key={hash} href={hash} aria-current={hash === activeHash ? 'page' : undefined}>
          {title}
        </a>
      ))}
    </nav>
  );
}
