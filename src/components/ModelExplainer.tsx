import { useState, useRef, useEffect, type FC, type KeyboardEvent } from 'react';
import type { OGModel, AIExplanation } from '../types/model';

const renderText = (str: string) => {
  if (!str) return null;
  const parts = str.split(/`([^`]+)`/g);
  return parts.map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : part));
};

interface ChatMsg {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ModelExplainerProps {
  model: OGModel;
  explanation: AIExplanation | null;
  chatHistory: ChatMsg[];
  isExplaining: boolean;
  isChatting: boolean;
  explainError: string | null;
  onFollowUp: (question: string) => void;
}

const ModelExplainer: FC<ModelExplainerProps> = ({
  model,
  explanation,
  chatHistory,
  isExplaining,
  isChatting,
  explainError,
  onFollowUp,
}) => {
  const [question, setQuestion] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleAsk = () => {
    if (question.trim() && !isChatting) {
      onFollowUp(question.trim());
      setQuestion('');
    }
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  const suggestions = [
    'What input format does this model expect?',
    'How does it compare to similar models?',
    'What are the typical accuracy benchmarks?',
    'How do I integrate it with OpenGradient SDK?',
  ];

  return (
    <div className="explainer">
      {/* Model Header */}
      <div className="explainer-header">
        <div className="explainer-title-row">
          <div>
            <p className="explainer-author">{model.author}</p>
            <h2 className="explainer-name">{model.name}</h2>
          </div>
          <a
            href={`https://hub.opengradient.ai/models/${model.author}/${model.name}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hub-link-btn"
          >
            Open in Hub ↗
          </a>
        </div>

        <div className="explainer-meta">
          {model.taskName && <span className="meta-chip task">{model.taskName}</span>}
          {model.tags.map((t) => <span key={t} className="meta-chip tag">{t}</span>)}
        </div>

        {model.ipfsCid && (
          <div className="cid-row">
            <span className="cid-label">IPFS CID:</span>
            <code className="cid-value">{model.ipfsCid}</code>
          </div>
        )}
      </div>

      {/* AI Explanation */}
      <div className="ai-section">
        {isExplaining && (
          <div className="ai-loading">
            <div className="ai-pulse-dots">
              <span /><span /><span />
            </div>
            <p className="ai-loading-text">Analyzing model with AI…</p>
          </div>
        )}

        {explainError && (
          <div className="error-card">
            <span className="error-icon">⚠</span>
            <p>{explainError}</p>
          </div>
        )}

        {explanation && !isExplaining && (
          <div className="explanation-grid">
            {/* Overview */}
            <section className="exp-card overview-card">
              <h3 className="exp-card-title">
                <span className="exp-icon">◈</span> Overview
              </h3>
              <div className="exp-text">
                {explanation.overview.split('\n').map((line, i) => (
                  <p key={i}>{renderText(line)}</p>
                ))}
              </div>
            </section>

            {/* Use Cases */}
            <section className="exp-card">
              <h3 className="exp-card-title">
                <span className="exp-icon">◉</span> Use Cases
              </h3>
              <ul className="exp-list">
                {explanation.useCases.map((uc, i) => (
                  <li key={i} className="exp-list-item">
                    <span className="list-bullet">→</span>
                    <span>{renderText(uc)}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Key Metrics */}
            <section className="exp-card">
              <h3 className="exp-card-title">
                <span className="exp-icon">◇</span> Key Metrics
              </h3>
              <div className="metrics-grid">
                {explanation.keyMetrics.map((m, i) => (
                  <div key={i} className="metric-item">
                    <span className="metric-name">{renderText(m.name)}</span>
                    <span className="metric-desc">{renderText(m.description)}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* How to Use */}
            <section className="exp-card how-to-card">
              <h3 className="exp-card-title">
                <span className="exp-icon">▷</span> How to Use
              </h3>
              <ol className="exp-steps">
                {explanation.howToUse.map((step, i) => (
                  <li key={i} className="exp-step">
                    <span className="step-num">{i + 1}</span>
                    <span className="step-text">{renderText(step)}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Technical Details and Code Snippet */}
            <section className="exp-card tech-card">
              <h3 className="exp-card-title">
                <span className="exp-icon">⊞</span> Technical Details
              </h3>
              <p className="exp-text mono">{renderText(explanation.technicalDetails)}</p>
            </section>

            {explanation.pythonCodeSnippet && (
              <section className="exp-card code-card">
                <h3 className="exp-card-title">
                  <span className="exp-icon">{"</>"}</span> Python SDK Snippet
                </h3>
                <pre className="chat-code">
                  <code>{explanation.pythonCodeSnippet}</code>
                </pre>
                {explanation.codeExplanation && (
                  <p className="exp-text code-desc" style={{ marginTop: '1rem' }}>
                    {renderText(explanation.codeExplanation)}
                  </p>
                )}
              </section>
            )}

            {/* Limitations */}
            <section className="exp-card limits-card">
              <h3 className="exp-card-title">
                <span className="exp-icon">△</span> Limitations
              </h3>
              <div className="exp-text">
                {explanation.limitations.split('\n').map((line, i) => (
                  <p key={i}>{renderText(line)}</p>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Follow-up Chat */}
      {(explanation || explainError) && !isExplaining && (
        <div className="chat-section">
          <h3 className="chat-title">Ask a follow-up question</h3>

          {chatHistory.length === 0 && (
            <div className="suggestions">
              {suggestions.map((s) => (
                <button
                  key={s}
                  className="suggestion-chip"
                  onClick={() => onFollowUp(s)}
                  disabled={isChatting}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {chatHistory.length > 0 && (
            <div className="chat-messages">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`chat-msg ${msg.role}`}>
                  <span className="chat-role">{msg.role === 'user' ? 'You' : 'AI'}</span>
                  <div className="chat-content">
                    {(() => {
                      const parts = msg.content.split(/```(\w*)\n([\s\S]*?)```/g);
                      const elements = [];
                      for (let k = 0; k < parts.length; k++) {
                        if (k % 3 === 0) {
                          if (parts[k].trim()) {
                            elements.push(
                              <div key={k} className="chat-text">
                                {parts[k].split('\n').map((line, l) => (
                                  <p key={l}>{line}</p>
                                ))}
                              </div>
                            );
                          }
                        } else if (k % 3 === 2) {
                          elements.push(
                            <pre key={k} className="chat-code">
                              <code>{parts[k]}</code>
                            </pre>
                          );
                        }
                      }
                      return elements;
                    })()}
                  </div>
                </div>
              ))}
              {isChatting && (
                <div className="chat-msg assistant thinking">
                  <span className="chat-role">AI</span>
                  <div className="chat-content">
                    <div className="ai-pulse-dots small"><span /><span /><span /></div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}

          <div className="chat-input-row">
            <textarea
              className="chat-input"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask anything about this model… (Enter to send, Shift+Enter for new line)"
              rows={2}
              disabled={isChatting}
            />
            <button
              className={`chat-send-btn ${isChatting ? 'loading' : ''}`}
              onClick={handleAsk}
              disabled={!question.trim() || isChatting}
              aria-label="Send question"
            >
              {isChatting ? <span className="btn-spinner" /> : '↑'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModelExplainer;
