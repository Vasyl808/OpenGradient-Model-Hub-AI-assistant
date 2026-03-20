import type { FC } from 'react';

interface HeaderProps {
  onReset: () => void;
}

const Header: FC<HeaderProps> = ({ onReset }) => {
  return (
    <header className="header">
      <div className="header-inner">
        <button className="logo-btn" onClick={onReset} aria-label="Go to home">
          <span className="logo-icon" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect x="2" y="2" width="12" height="12" rx="2" fill="var(--accent-primary)" opacity="0.9" />
              <rect x="18" y="2" width="12" height="12" rx="2" fill="var(--accent-secondary)" opacity="0.7" />
              <rect x="2" y="18" width="12" height="12" rx="2" fill="var(--accent-secondary)" opacity="0.7" />
              <rect x="18" y="18" width="12" height="12" rx="2" fill="var(--accent-primary)" opacity="0.5" />
              <circle cx="16" cy="16" r="3" fill="white" opacity="0.9" />
            </svg>
          </span>
          <span className="logo-text">
            <span className="logo-og">OpenGradient</span>
            <span className="logo-sub">Model Explorer</span>
          </span>
        </button>

        <nav className="header-nav">
          <a
            href="https://hub.opengradient.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link"
          >
            Model Hub ↗
          </a>
          <a
            href="https://docs.opengradient.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link"
          >
            Docs ↗
          </a>
        </nav>
      </div>

      {/* Decorative grid line */}
      <div className="header-line" />
    </header>
  );
};

export default Header;
