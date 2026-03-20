import { useState, type FC, type FormEvent, type KeyboardEvent } from "react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  placeholder?: string;
}

const SearchBar: FC<SearchBarProps> = ({
  onSearch,
  isLoading,
  placeholder = "Enter model name or paste OpenGradient URL…",
}) => {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (value.trim() && !isLoading) {
      onSearch(value.trim());
    }
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSubmit(e);
    }
  };

  const isUrl = value.startsWith("http://") || value.startsWith("https://");

  return (
    <div className={`search-wrapper ${focused ? "focused" : ""}`}>
      <form className="search-form" onSubmit={handleSubmit}>
        <div className="search-input-row">
          <span className="search-icon" aria-hidden="true">
            {isUrl ? (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M10 2C5.58 2 2 5.58 2 10s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zm0 14.4c-3.53 0-6.4-2.87-6.4-6.4S6.47 3.6 10 3.6 16.4 6.47 16.4 10 13.53 16.4 10 16.4zm-1-9.4h2v6H9V7zm0-4h2v2H9V3z"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle
                  cx="9"
                  cy="9"
                  r="6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M13.5 13.5L17 17"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </span>

          <input
            className="search-input"
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKey}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            disabled={isLoading}
            aria-label="Search for a model"
            autoComplete="off"
            spellCheck={false}
          />

          {value && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setValue("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}

          <button
            type="submit"
            className={`search-btn ${isLoading ? "loading" : ""}`}
            disabled={isLoading || !value.trim()}
            aria-label="Search"
          >
            {isLoading ? (
              <span className="btn-spinner" aria-hidden="true" />
            ) : (
              <span>Explore</span>
            )}
          </button>
        </div>
      </form>

      <div className="search-hints">
        <span className="hint-label">Try:</span>
        {[
          "https://hub.opengradient.ai/models/OpenGradient/og-1hr-volatility-ethusdt",
          "https://hub.opengradient.ai/models/OpenGradient/og-amm-fee-optimization-ethusdt",
          "https://hub.opengradient.ai/models/OpenGradient/og-30min-return-suiusdt",
        ].map((hint) => (
          <button
            key={hint}
            className="hint-chip"
            onClick={() => {
              setValue(hint);
              onSearch(hint);
            }}
            disabled={isLoading}
            title={hint}
          >
            {hint.split("/").pop()}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchBar;
