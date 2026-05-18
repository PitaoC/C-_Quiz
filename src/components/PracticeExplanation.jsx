export default function PracticeExplanation({ tutor, question }) {
  return (
    <>
      <p style={{ marginBottom: '8px', whiteSpace: 'pre-line' }}>
        <strong>Real-World Analogy:</strong><br />
        {tutor.howItWorks.replace('The Real World Analogy First\n', '')}
      </p>
      <p style={{ marginBottom: '8px', whiteSpace: 'pre-line' }}>
        <strong>Line by Line:</strong><br />
        {tutor.logic.replace('Line by Line Explanation\n', '')}
      </p>
      <p style={{ marginBottom: '8px', whiteSpace: 'pre-line' }}>
        <strong>Why This Answer:</strong><br />
        {tutor.answer.replace('Why the answer is correct\n', '')}
      </p>
      <p style={{ marginTop: '8px', whiteSpace: 'pre-line' }}>
        {tutor.problem.replace('The Problem\n', '')}
        {question.concept && `\n\nConcept: ${question.concept}`}
      </p>
    </>
  );
}
