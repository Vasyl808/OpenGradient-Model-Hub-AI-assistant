import type { FC } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import SearchBar from './components/SearchBar';
import ModelCard from './components/ModelCard';
import ModelExplainer from './components/ModelExplainer';
import { useModelSearch } from './hooks/useModelSearch';

const Hero: FC<{ onSearch: (q: string) => void; isSearching: boolean }> = ({ onSearch, isSearching }) => (
  <section className="hero">
    <div className="hero-bg" aria-hidden="true">
      <div className="grid-overlay" />
      <div className="glow glow-1" />
      <div className="glow glow-2" />
    </div>

    <div className="hero-content">
      <div className="hero-badge">
        <span className="badge-dot" />
        Powered by Groq
      </div>

      <h1 className="hero-title">
        Understand any
        <span className="title-accent"> AI model</span>
        <br />in seconds
      </h1>

      <p className="hero-subtitle">
        Search the OpenGradient Model Hub by name or URL.
        Get instant AI-powered explanations, metrics, and usage guides.
      </p>

      <SearchBar onSearch={onSearch} isLoading={isSearching} />
    </div>
  </section>
);

const App: FC = () => {
  const {
    searchResult,
    selectedModel,
    explanation,
    chatHistory,
    isSearching,
    isExplaining,
    isChatting,
    searchError,
    explainError,
    search,
    selectModel,
    sendFollowUp,
    reset,
  } = useModelSearch();

  const hasResults = searchResult !== null;

  return (
    <div className="app">
      <Header onReset={reset} />

      <main className="main">
        {!hasResults ? (
          <Hero onSearch={search} isSearching={isSearching} />
        ) : (
          <div className="results-layout">
            {/* Search bar stays at top in results mode */}
            <div className="results-search-bar">
              <SearchBar
                onSearch={(q) => {
                  reset();
                  search(q);
                }}
                isLoading={isSearching}
                placeholder="Search another model…"
              />
            </div>

            {isSearching && (
              <div className="searching-state">
                <div className="ai-pulse-dots">
                  <span /><span /><span />
                </div>
                <p>Searching OpenGradient Hub…</p>
              </div>
            )}

            {searchError && (
              <div className="error-card big">
                <span className="error-icon">⚠</span>
                <div>
                  <p className="error-title">Model Not Found</p>
                  <p className="error-body">{searchError}</p>
                </div>
              </div>
            )}

            {!isSearching && searchResult && (
              <div className={`results-grid ${searchResult.source !== 'fuzzy' || searchResult.candidates.length === 0 ? 'single-column' : ''}`}>
                {/* Left: candidates (when fuzzy match) */}
                {searchResult.source === 'fuzzy' && searchResult.candidates.length > 0 && (
                  <aside className="candidates-panel">
                    <div className="panel-header">
                      <h3 className="panel-title">Did you mean?</h3>
                      <p className="panel-sub">Select a model to explore</p>
                    </div>
                    <div className="candidates-list">
                      {searchResult.candidates.map((m) => (
                        <ModelCard
                          key={m.name}
                          model={m}
                          isSelected={selectedModel?.name === m.name}
                          onSelect={selectModel}
                          variant="candidate"
                        />
                      ))}
                    </div>
                  </aside>
                )}

                {/* Right: model explainer */}
                <div className="explainer-panel">
                  {selectedModel ? (
                    <ModelExplainer
                      model={selectedModel}
                      explanation={explanation}
                      chatHistory={chatHistory}
                      isExplaining={isExplaining}
                      isChatting={isChatting}
                      explainError={explainError}
                      onFollowUp={sendFollowUp}
                    />
                  ) : (
                    searchResult.source === 'fuzzy' && (
                      <div className="select-prompt">
                        <span className="select-icon">←</span>
                        <p>Select a model from the list to see AI explanations</p>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default App;
