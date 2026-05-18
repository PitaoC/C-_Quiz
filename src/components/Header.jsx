import { useState } from 'react';

export default function Header({ stats, isDarkMode, soundOn, onToggleDarkMode, onToggleSound }) {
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
      </div>
    </div>
  );
}
