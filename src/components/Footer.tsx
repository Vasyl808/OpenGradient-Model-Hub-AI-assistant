import type { FC } from 'react';

const Footer: FC = () => {
  return (
    <footer className="footer">
      <div className="footer-line" />
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">OG Explorer</span>
          <p className="footer-tagline">
            AI-powered insights for OpenGradient models
          </p>
        </div>

        <div className="footer-links">
          <div className="footer-col">
            <h4 className="footer-col-title">Resources</h4>
            <a href="https://hub.opengradient.ai" target="_blank" rel="noopener noreferrer" className="footer-link">
              Model Hub
            </a>
            <a href="https://docs.opengradient.ai" target="_blank" rel="noopener noreferrer" className="footer-link">
              Documentation
            </a>
            <a href="https://opengradient.ai" target="_blank" rel="noopener noreferrer" className="footer-link">
              OpenGradient
            </a>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">How to search</h4>
            <span className="footer-hint">Model name: <code>og-1hr-volatility-ethusdt</code></span>
            <span className="footer-hint">Full URL from hub</span>
            <span className="footer-hint">Task type: <code>text-classification</code></span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span className="footer-copy">
        · Data from OpenGradient Hub
        </span>
        <span className="footer-tech">React · TypeScript · Vite</span>
      </div>
    </footer>
  );
};

export default Footer;
