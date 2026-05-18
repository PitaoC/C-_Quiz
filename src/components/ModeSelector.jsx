import { MODE_CONFIG } from '../constants';

export default function ModeSelector({ onSelectMode }) {
  return (
    <div className="screen active card">
      <h2 style={{ marginTop: 0 }}>Choose Mode</h2>
      <p style={{ color: 'var(--muted)', margin: '6px 0 0' }}>
        100 curated C++ MCQs targeting syntax precision, logical tracing, and edge-case awareness.
      </p>
      <div className="mode-grid">
        {Object.values(MODE_CONFIG).map((mode) => (
          <div
            key={mode.key}
            className="mode"
            onClick={() => onSelectMode(mode.key)}
          >
            <h3>{mode.title}</h3>
            <p>{mode.description}</p>
          </div>
        ))}
      </div>
      <div className="footer-note">Keyboard shortcuts: A/B/C/D answer, Space next question.</div>
    </div>
  );
}
