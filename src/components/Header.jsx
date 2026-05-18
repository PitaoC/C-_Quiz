import { useState, useRef, useEffect } from 'react';
import { getStoredApiKey, setStoredApiKey } from '../services/aiService';

export default function Header({ stats, isDarkMode, soundOn, onToggleDarkMode, onToggleSound, showApiKeyPrompt, onApiKeyPromptDone }) {
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const inputRef = useRef(null);

  // Open panel when parent requests it (e.g., user clicked AI Explanation without a key)
  useEffect(() => {
    if (showApiKeyPrompt) {
      setKeyInput(getStoredApiKey());
      setShowKeyPanel(true);
    }
  }, [showApiKeyPrompt]);

  const openPanel = () => {
    setKeyInput(getStoredApiKey());
    setShowKeyPanel(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const saveKey = () => {
    setStoredApiKey(keyInput);
    setShowKeyPanel(false);
    onApiKeyPromptDone?.();
  };

  const hasKey = !!getStoredApiKey();

  return (
    <div className="header">
      <div className="brand">
        <h1>CodeSharp</h1>
        <div className="subtitle">C++ Developer Quiz Platform</div>
      </div>
      <div className="toolbar">
        <span className="chip">High Score: <span>{stats.highScore}</span></span>
        <span className="chip">Quizzes: <span>{stats.totalQuizzes}</span></span>
        <button className="secondary" onClick={onToggleSound}>
          Sound: {soundOn ? 'On' : 'Off'}
        </button>
        <button className="secondary" onClick={onToggleDarkMode}>
          {isDarkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button
          className={hasKey ? 'secondary' : 'primary'}
          onClick={openPanel}
          title="Set your free Groq API key for AI explanations"
          style={{ fontSize: '0.85rem' }}
        >
          {hasKey ? '✨ AI: On' : '✨ Add AI Key'}
        </button>
      </div>

      {showKeyPanel && (
        <div className="api-key-panel">
          <div className="api-key-panel-inner">
            <div style={{ fontWeight: 700, marginBottom: '6px' }}>
              Groq API Key <span style={{ color: 'var(--accent)', fontWeight: 400 }}>(free)</span>
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '0.82rem', marginBottom: '10px' }}>
              Get a free key at{' '}
              <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>
                console.groq.com
              </a>
              {' '}— 14,400 free requests/day.
            </div>
            <input
              ref={inputRef}
              type="password"
              className="api-key-input"
              placeholder="AIza…"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') saveKey(); if (e.key === 'Escape') { setShowKeyPanel(false); onApiKeyPromptDone?.(); } }}
              autoComplete="off"
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button className="primary" style={{ flex: 1 }} onClick={saveKey}>
                Save
              </button>
              {hasKey && (
                <button className="danger" onClick={() => { setStoredApiKey(''); setKeyInput(''); setShowKeyPanel(false); onApiKeyPromptDone?.(); }}>
                  Remove
                </button>
              )}
              <button className="secondary" onClick={() => { setShowKeyPanel(false); onApiKeyPromptDone?.(); }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
