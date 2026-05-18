import { useState, useEffect, useRef, useCallback } from 'react';
import { QUESTIONS } from './questions';
import { MODE_CONFIG, TOPIC_LABELS, topicTarget } from './constants';
import { normalizeQuestionBank, buildAdversarialOptions, shuffle, sample, playTone, confettiBurst } from './utils';
import Header from './components/Header';
import ModeSelector from './components/ModeSelector';
import QuizGame from './components/QuizGame';
import ResultsScreen from './components/ResultsScreen';
import './App.css';

const NORMALIZED_QUESTIONS = normalizeQuestionBank(QUESTIONS);

function App() {
  const [screen, setScreen] = useState('modes'); // 'modes', 'quiz', 'results'
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [showApiKeyPrompt, setShowApiKeyPrompt] = useState(false);
  
  // Game state
  const [currentMode, setCurrentMode] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [perTopic, setPerTopic] = useState({});
  const [bookmarked, setBookmarked] = useState(new Set());
  const [stats, setStats] = useState(loadStats());
  const [weakTopicsFilter, setWeakTopicsFilter] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [eliminatedOption, setEliminatedOption] = useState(null);
  const [remaining, setRemaining] = useState(null);
  
  const timerRef = useRef(null);

  // Load stats from localStorage
  function loadStats() {
    try {
      const saved = JSON.parse(localStorage.getItem('codesharp_stats') || 'null');
      return saved || {
        highScore: 0,
        bestStreak: 0,
        totalQuizzes: 0,
        weakTopicHistory: {}
      };
    } catch {
      return {
        highScore: 0,
        bestStreak: 0,
        totalQuizzes: 0,
        weakTopicHistory: {}
      };
    }
  }

  // Save stats to localStorage
  const saveStats = useCallback(() => {
    localStorage.setItem('codesharp_stats', JSON.stringify(stats));
  }, [stats]);

  // Apply theme
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.remove('light');
    } else {
      document.body.classList.add('light');
    }
  }, [isDarkMode]);

  // Prepare questions for a game mode
  function prepareQuestions(modeKey, forcedTopic = null) {
    let base = [...NORMALIZED_QUESTIONS];
    if (forcedTopic) {
      base = NORMALIZED_QUESTIONS.filter((q) => q.topic === forcedTopic);
    }

    let picked;
    const cfg = MODE_CONFIG[modeKey];
    if (modeKey === 'speed') {
      picked = sample(base, cfg.total);
    } else if (modeKey === 'practice' && forcedTopic) {
      picked = shuffle(base);
    } else {
      picked = shuffle(base).slice(0, cfg.total);
    }

    return picked.map((q) => {
      const hardened = buildAdversarialOptions(q);
      const indexed = hardened.map((text, i) => ({ text, i }));
      const shuffledOptions = shuffle(indexed);
      return {
        ...q,
        options: shuffledOptions.map((o) => o.text),
        correct: shuffledOptions.findIndex((o) => o.i === 0)
      };
    });
  }

  // Start a game
  const startGame = useCallback((modeKey, forcedTopic = null) => {
    const preparedQuestions = prepareQuestions(modeKey, forcedTopic);
    setCurrentMode(modeKey);
    setQuestions(preparedQuestions);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setAnswered(false);
    setLastAnswerCorrect(false);
    setHintUsed(false);
    setSelectedOption(null);
    setEliminatedOption(null);
    setBookmarked(new Set());
    setWeakTopicsFilter(forcedTopic);

    // Initialize per-topic tracking
    const newPerTopic = {};
    Object.keys(topicTarget).forEach((topic) => {
      newPerTopic[topic] = { correct: 0, total: 0 };
    });
    setPerTopic(newPerTopic);

    setScreen('quiz');
    
    // Start timer if mode has one
    const cfg = MODE_CONFIG[modeKey];
    if (cfg.timer) {
      setRemaining(cfg.timer);
    } else {
      setRemaining(null);
    }
  }, []);

  // Timer effect
  useEffect(() => {
    if (screen !== 'quiz' || answered || remaining === null) {
      return;
    }

    if (remaining <= 0) {
      handleAnswerSubmit(-1, true); // Time's up
      return;
    }

    timerRef.current = setTimeout(() => {
      setRemaining((prev) => prev - 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [remaining, answered, screen]);

  // Handle answer selection
  const handleAnswerSubmit = useCallback((optionIndex, timedOut = false) => {
    if (answered) return;

    const q = questions[currentIndex];
    const isCorrect = optionIndex === q.correct;
    
    setAnswered(true);
    setSelectedOption(optionIndex);
    setLastAnswerCorrect(isCorrect);
    
    if (timerRef.current) clearTimeout(timerRef.current);

    // Update topic tracking
    setPerTopic((prev) => {
      const newPerTopic = { ...prev };
      newPerTopic[q.topic].total += 1;
      if (isCorrect) {
        newPerTopic[q.topic].correct += 1;
      }
      return newPerTopic;
    });

    // Update score and streak
    if (isCorrect) {
      const cfg = MODE_CONFIG[currentMode];
      let gain = 10;
      
      if (cfg.timer && remaining !== null) {
        if (remaining > cfg.timer - 10) {
          gain = 15;
        }
      }
      
      if (hintUsed) gain = Math.max(0, gain - 5);
      
      setScore((prev) => {
        let newScore = prev + gain;
        if ((streak + 1) % 10 === 0) newScore += 60;
        else if ((streak + 1) % 5 === 0) newScore += 25;
        return newScore;
      });

      setStreak((prev) => prev + 1);
      setBestStreak((prev) => Math.max(prev, streak + 1));

      if (soundOn) playTone(true);
    } else {
      setStreak(0);
      if (!timedOut && soundOn) playTone(false);
    }
  }, [questions, currentIndex, answered, currentMode, remaining, hintUsed, soundOn, streak]);

  // Move to next question
  const handleNextQuestion = useCallback(() => {
    const cfg = MODE_CONFIG[currentMode];
    
    if (cfg.suddenDeath && !lastAnswerCorrect && answered) {
      handleGameEnd();
      return;
    }

    if (currentIndex + 1 >= questions.length) {
      handleGameEnd();
    } else {
      setCurrentIndex((prev) => prev + 1);
      setAnswered(false);
      setSelectedOption(null);
      setEliminatedOption(null);
      setHintUsed(false);
      
      const newTimer = cfg.timer;
      if (newTimer) {
        setRemaining(newTimer);
      }
    }
  }, [currentIndex, questions.length, lastAnswerCorrect, answered, currentMode]);

  // End game and compute results
  const handleGameEnd = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    const answered = Object.values(perTopic).reduce((a, b) => a + b.total, 0);
    const correct = Object.values(perTopic).reduce((a, b) => a + b.correct, 0);

    // Update stats
    setStats((prev) => {
      const updated = { ...prev };
      updated.totalQuizzes += 1;
      if (score > updated.highScore) updated.highScore = score;
      if (bestStreak > updated.bestStreak) updated.bestStreak = bestStreak;

      // Track weak topics
      const entries = Object.entries(perTopic)
        .filter(([, v]) => v.total > 0)
        .map(([topic, v]) => ({
          topic,
          acc: v.correct / v.total,
          correct: v.correct,
          total: v.total
        }));
      
      if (entries.length > 0) {
        entries.sort((a, b) => a.acc - b.acc);
        const weakest = entries[0];
        if (weakest) {
          updated.weakTopicHistory[weakest.topic] = (updated.weakTopicHistory[weakest.topic] || 0) + 1;
        }
      }

      return updated;
    });

    if (score === 100) {
      confettiBurst();
    }

    setScreen('results');
  }, [perTopic, score, bestStreak]);

  // Use hint
  const handleUseHint = useCallback(() => {
    if (answered || hintUsed) return;
    
    const q = questions[currentIndex];
    const choices = [0, 1, 2, 3].filter((i) => i !== q.correct);
    const eliminatedIndex = choices[Math.floor(Math.random() * choices.length)];
    
    setEliminatedOption(eliminatedIndex);
    setHintUsed(true);
    setScore((prev) => Math.max(0, prev - 5));
  }, [questions, currentIndex, answered, hintUsed]);

  // Toggle bookmark
  const handleBookmark = useCallback(() => {
    const q = questions[currentIndex];
    setBookmarked((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(q.id)) {
        newSet.delete(q.id);
      } else {
        newSet.add(q.id);
      }
      return newSet;
    });
  }, [questions, currentIndex]);

  // Exit to modes
  const handleExitToModes = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setScreen('modes');
  }, []);

  // Retry current mode
  const handleRetry = useCallback(() => {
    startGame(currentMode);
  }, [currentMode, startGame]);

  // Practice weak topics
  const handlePracticeWeak = useCallback(() => {
    const weakestTopic = Object.entries(stats.weakTopicHistory)
      .sort((a, b) => b[1] - a[1])[0]?.[0];
    
    if (weakestTopic) {
      startGame('practice', weakestTopic);
    } else {
      startGame('practice');
    }
  }, [stats, startGame]);

  // Share score
  const handleShareScore = useCallback(() => {
    const text = `I scored ${score} in CodeSharp (${MODE_CONFIG[currentMode].title}). Can you beat me?`;
    if (navigator.share) {
      navigator.share({ title: 'CodeSharp', text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        alert('Score text copied to clipboard.');
      });
    }
  }, [score, currentMode]);

  // Sync stats to localStorage when they change
  useEffect(() => {
    saveStats();
  }, [stats, saveStats]);

  const currentQuestion = questions[currentIndex];

  return (
    <div className="app">
      <Header
        stats={stats}
        isDarkMode={isDarkMode}
        soundOn={soundOn}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onToggleSound={() => setSoundOn(!soundOn)}
        showApiKeyPrompt={showApiKeyPrompt}
        onApiKeyPromptDone={() => setShowApiKeyPrompt(false)}
      />

      {screen === 'modes' && (
        <ModeSelector onSelectMode={startGame} />
      )}

      {screen === 'quiz' && currentQuestion && (
        <QuizGame
          question={currentQuestion}
          questionIndex={currentIndex}
          totalQuestions={questions.length}
          score={score}
          streak={streak}
          bestStreak={bestStreak}
          answered={answered}
          selectedOption={selectedOption}
          eliminatedOption={eliminatedOption}
          hintUsed={hintUsed}
          remaining={remaining}
          isBookmarked={bookmarked.has(currentQuestion.id)}
          mode={currentMode}
          onSelectAnswer={handleAnswerSubmit}
          onNextQuestion={handleNextQuestion}
          onUseHint={handleUseHint}
          onBookmark={handleBookmark}
          onExit={handleExitToModes}
          onPromptApiKey={() => setShowApiKeyPrompt(true)}
        />
      )}

      {screen === 'results' && (
        <ResultsScreen
          score={score}
          perTopic={perTopic}
          totalQuestions={questions.length}
          bestStreak={bestStreak}
          onRetry={handleRetry}
          onPracticeWeak={handlePracticeWeak}
          onShareScore={handleShareScore}
        />
      )}
    </div>
  );
}

export default App;
