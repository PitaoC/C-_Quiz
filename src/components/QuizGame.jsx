import { TOPIC_LABELS, MODE_CONFIG } from '../constants';
import { letterOf, escapeHtml, buildTutorResponse } from '../utils';
import PracticeExplanation from './PracticeExplanation';
import AIExplainer from './AIExplainer';
import { useEffect } from 'react';

export default function QuizGame({
  question,
  questionIndex,
  totalQuestions,
  score,
  streak,
  bestStreak,
  answered,
  selectedOption,
  eliminatedOption,
  hintUsed,
  remaining,
  isBookmarked,
  mode,
  onSelectAnswer,
  onNextQuestion,
  onUseHint,
  onBookmark,
  onExit,
  onPromptApiKey
}) {
  const isCorrect = answered && selectedOption === question.correct;
  const cfg = MODE_CONFIG[mode];
  const progressPercent = ((questionIndex + 1) / totalQuestions) * 100;

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeydown = (e) => {
      if (!answered) {
        const map = { a: 0, b: 1, c: 2, d: 3 };
        const key = e.key.toLowerCase();
        if (map[key] !== undefined && map[key] !== eliminatedOption) {
          onSelectAnswer(map[key]);
        }
      }
      if (answered && e.code === 'Space') {
        e.preventDefault();
        onNextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [answered, eliminatedOption, onSelectAnswer, onNextQuestion]);

  const tutor = answered && mode === 'practice' ? buildTutorResponse(question) : null;
  const hideNextButton = !answered;

  return (
    <div className="screen active">
      <div className="stats">
        <div className="stat">
          <div className="stat-label">Progress</div>
          <div className="stat-value">Question {questionIndex + 1} of {totalQuestions}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Timer</div>
          <div className="stat-value">{remaining !== null ? remaining + 's' : 'Off'}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Score</div>
          <div className="stat-value">{score}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Streak</div>
          <div className="stat-value">🔥 {streak}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Best Streak</div>
          <div className="stat-value">{bestStreak}</div>
        </div>
      </div>
      
      <div className="progress-wrap">
        <div className="progress-bar" style={{ width: progressPercent + '%' }}></div>
      </div>

      <div className="card">
        <div className="meta-row">
          <span className="pill">Type: {question.type}</span>
          <span className="pill">Difficulty: {question.difficulty}</span>
          <span className="pill">Topic: {TOPIC_LABELS[question.topic]}</span>
          <button
            className="secondary"
            style={{ padding: '4px 8px', fontSize: '0.8rem' }}
            onClick={onBookmark}
          >
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
          <button
            className="danger"
            style={{ padding: '4px 8px', fontSize: '0.8rem' }}
            onClick={() => alert('Thanks. Question flagged for review in this session.')}
          >
            Report Bug
          </button>
        </div>

        <div className="question-text">{question.question}</div>
        {question.code && question.code.trim() && <pre>{question.code}</pre>}

        <div className="options">
          {question.options.map((option, idx) => (
            <button
              key={idx}
              className={`option ${
                answered && idx === question.correct ? 'correct' : ''
              } ${answered && idx === selectedOption && !isCorrect ? 'wrong' : ''} ${
                !answered && idx === eliminatedOption ? 'eliminated' : ''
              }`}
              data-index={idx}
              onClick={() => !answered && idx !== eliminatedOption && onSelectAnswer(idx)}
              disabled={answered || idx === eliminatedOption}
            >
              <span className="key">{letterOf(idx)}</span>
              <span dangerouslySetInnerHTML={{ __html: escapeHtml(option) }} />
            </button>
          ))}
        </div>

        {answered && (
          <div className={`feedback show`}>
            <h3>
              {selectedOption === -1
                ? 'Time Up'
                : isCorrect
                ? 'Correct'
                : `Incorrect. Correct: ${letterOf(question.correct)}`}
            </h3>
            
            {mode === 'practice' && tutor && (
              <PracticeExplanation tutor={tutor} question={question} />
            )}
            
            {mode !== 'practice' && (
              <>
                <p>{question.explanation}</p>
                <p style={{ marginTop: '8px' }}>Concept: {question.concept}</p>
              </>
            )}

            <AIExplainer
              question={question}
              selectedOption={selectedOption}
              onPromptApiKey={onPromptApiKey}
            />
          </div>
        )}

        <div className="controls">
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className="secondary"
              onClick={onUseHint}
              disabled={answered || hintUsed}
            >
              Use Hint (-5)
            </button>
            <button className="danger" onClick={onExit}>
              Exit to Modes
            </button>
          </div>
          <button
            className={`primary ${hideNextButton ? 'hidden' : ''}`}
            onClick={onNextQuestion}
          >
            {cfg.suddenDeath && !isCorrect && answered ? 'View Result' : 'Next Question'}
          </button>
        </div>
      </div>
    </div>
  );
}
