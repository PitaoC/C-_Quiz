import { TOPIC_LABELS, topicTarget } from '../constants';
import { gradeFor } from '../utils';

export default function ResultsScreen({
  score,
  perTopic,
  totalQuestions,
  bestStreak,
  onRetry,
  onPracticeWeak,
  onShareScore
}) {
  const answered = Object.values(perTopic).reduce((a, b) => a + b.total, 0);
  const correct = Object.values(perTopic).reduce((a, b) => a + b.correct, 0);
  const percent = answered ? Math.round((correct / answered) * 100) : 0;

  const entries = Object.entries(perTopic)
    .filter(([, v]) => v.total > 0)
    .map(([topic, v]) => ({
      topic,
      acc: v.correct / v.total,
      correct: v.correct,
      total: v.total
    }));

  entries.sort((a, b) => b.acc - a.acc);

  const strong = entries.length > 0 ? entries[0] : null;
  const weak = entries.length > 0 ? entries[entries.length - 1] : null;

  return (
    <div className="screen active card">
      <h2 style={{ marginTop: 0 }}>Run Complete</h2>
      <p style={{ fontSize: '1.1rem' }}>
        Final Score: {score} | Accuracy: {correct}/{answered} ({percent}%)
      </p>
      <p style={{ fontSize: '1.1rem' }}>
        Grade: <span dangerouslySetInnerHTML={{ __html: gradeFor(percent) }} />
      </p>
      <p>
        {strong && weak
          ? `Strongest: ${TOPIC_LABELS[strong.topic]} (${strong.correct}/${strong.total}) | Weakest: ${TOPIC_LABELS[weak.topic]} (${weak.correct}/${weak.total})`
          : 'No topic data available.'}
      </p>

      <div className="topic-grid">
        {Object.entries(perTopic).map(([topic, stat]) => {
          if (!stat.total) return null;
          return (
            <div key={topic} className="topic-card">
              <strong>{TOPIC_LABELS[topic]}</strong>
              <div>{stat.correct}/{stat.total} correct</div>
            </div>
          );
        })}
      </div>

      <div className="controls" style={{ marginTop: '14px' }}>
        <button className="primary" onClick={onRetry}>
          Retry
        </button>
        <button className="secondary" onClick={onPracticeWeak}>
          Practice Weak Topics
        </button>
        <button className="secondary" onClick={onShareScore}>
          Share Score
        </button>
      </div>
    </div>
  );
}
