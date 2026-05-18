import { useState, useCallback } from 'react';
import { getAIExplanation, getStoredApiKey } from '../services/aiService';

function safeMarkdown(text) {
  // Escape HTML entities first to prevent XSS, then apply safe markdown
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const html = escaped
    .replace(/\*\*(.+?)\*\*/gs, '<strong>$1</strong>')
    .replace(/`([^`\n]+)`/g, '<code class="ai-code">$1</code>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br />');

  return { __html: `<p>${html}</p>` };
}

export default function AIExplainer({ question, selectedOption, onPromptApiKey }) {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');

  const handleFetch = useCallback(async () => {
    const apiKey = getStoredApiKey();
    if (!apiKey) {
      onPromptApiKey?.();
      return;
    }

    setStatus('loading');
    setError('');
    try {
      const text = await getAIExplanation(question, selectedOption, apiKey);
      setExplanation(text);
      setStatus('done');
    } catch (e) {
      if (e.message === 'NO_KEY') {
        onPromptApiKey?.();
        setStatus('idle');
      } else {
        setError(e.message);
        setStatus('error');
      }
    }
  }, [question, selectedOption, onPromptApiKey]);

  if (status === 'idle') {
    return (
      <button
        className="secondary ai-btn"
        onClick={handleFetch}
        title="Get a detailed AI-powered explanation using Google Gemini"
      >
        ✨ AI Explanation
      </button>
    );
  }

  if (status === 'loading') {
    return (
      <div className="ai-loading">
        <div className="ai-spinner" />
        Generating AI explanation…
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="ai-error">
        <span>{error}</span>
        <button className="secondary" style={{ fontSize: '0.8rem', padding: '4px 10px' }} onClick={handleFetch}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="ai-result">
      <div className="ai-result-header">✨ AI Explanation <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: '0.8rem' }}>via Gemini</span></div>
      <div
        className="ai-result-body"
        dangerouslySetInnerHTML={safeMarkdown(explanation)}
      />
      <button
        className="secondary"
        style={{ fontSize: '0.8rem', padding: '4px 10px', marginTop: '6px' }}
        onClick={() => setStatus('idle')}
      >
        Regenerate
      </button>
    </div>
  );
}
