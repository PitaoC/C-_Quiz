# CodeSharp - React Version

A modern React + Vite conversion of the CodeSharp C++ Developer Quiz platform. This fully-featured quiz application includes 100 carefully curated C++ questions across 12 topics, with 4 game modes and intelligent practice feedback.

## Project Structure

```
src/
├── main.jsx                 # Entry point
├── App.jsx                  # Main app component with game state management
├── App.css                  # App-level styles
├── index.css               # Global styles (dark/light theme, animations)
├── constants.js            # Game configuration (MODE_CONFIG, TOPIC_LABELS, etc.)
├── questions.js            # All 100 C++ quiz questions
├── utils.js                # Utility functions (shuffle, formatCode, tutor logic, etc.)
└── components/
    ├── Header.jsx          # Header with stats and theme/sound toggles
    ├── ModeSelector.jsx    # Game mode selection screen
    ├── QuizGame.jsx        # Main quiz gameplay component
    ├── PracticeExplanation.jsx  # Detailed practice mode feedback
    └── ResultsScreen.jsx   # Results and score breakdown

package.json                # Project dependencies
vite.config.js             # Vite configuration
index.html                 # HTML entry point
```

## Getting Started

### Prerequisites
- Node.js 16.0 or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
cd C-_Quiz
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will open at `http://localhost:5173` (or another port if 5173 is in use).

### Building for Production

```bash
npm run build
npm run preview
```

## Features

### Game Modes
- **Quiz Mode**: 100 questions, 30s per question, full score and grade
- **Sudden Death**: No timer, one wrong answer ends the run
- **Speed Round**: 25 random questions, 15s each
- **Practice Mode**: No timer, comprehensive explanations after each answer

### Smart Features
- **Adversarial Distractor Generation**: Wrong answers are hardened failure-mode distractors, not random
- **Tutor Feedback System**: Practice mode includes real-world analogies, line-by-line code breakdown, and concept explanations
- **Code Formatting**: All C++ snippets normalized for consistency (proper indentation, spacing, brace placement)
- **Keyboard Shortcuts**: A/B/C/D to answer, Space to next question
- **Streak Tracking**: Bonus points for 5-question and 10-question streaks
- **Topic Analytics**: Track performance by topic, identify weak areas
- **Dark/Light Theme**: Toggle between dark and light modes
- **Sound Toggle**: Optional audio feedback

### Data Persistence
- High scores stored in localStorage
- Quiz statistics and weak topic history persisted
- Bookmarked questions tracked per session

## Code Architecture

### State Management
The App component manages all game state using React hooks:
- `screen`: Current screen (modes, quiz, results)
- `currentMode`: Selected game mode
- `questions`: Array of questions for current game
- `score`, `streak`, `bestStreak`: Game metrics
- `perTopic`: Performance tracking per C++ topic
- `stats`: Persistent localStorage stats

### Key Functions
- `prepareQuestions()`: Samples, shuffles, and hardens questions
- `handleAnswerSubmit()`: Processes answer, updates score/streak
- `handleGameEnd()`: Computes results and persists stats
- `playTone()`: Audio feedback (success/failure)
- `confettiBurst()`: Celebration animation for perfect scores

## Question Bank

100 questions across 12 C++ topics:
- Data Types & Casting (5 questions)
- Operators & Precedence (8 questions)
- Conditionals & Switch (7 questions)
- Loops (10 questions)
- Functions & Recursion (10 questions)
- Arrays & Strings (10 questions)
- Pointers & References (12 questions)
- Memory Management (8 questions)
- OOP (10 questions)
- STL (8 questions)
- Undefined Behavior (7 questions)
- Templates & Overloading (5 questions)

## Customization

### Adding Questions
1. Edit [src/questions.js](src/questions.js)
2. Follow the existing structure: `id`, `type`, `difficulty`, `topic`, `question`, `code`, `options`, `correct`, `explanation`, `concept`
3. Run `npm run dev` to see changes

### Adjusting Game Settings
- Modify timer durations in [src/constants.js](src/constants.js) under `MODE_CONFIG`
- Change scoring rules in `handleAnswerSubmit()` in [src/App.jsx](src/App.jsx)
- Customize theme colors in [src/index.css](src/index.css)

## Performance Notes

- Code normalization happens at startup (minimal impact)
- Adversarial option generation runs per question (lightweight)
- All state is in-memory; localStorage used only for persistence
- No external API calls; fully offline-capable

## Browser Support

Modern browsers with ES6+ support:
- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT - Feel free to use and modify as needed!
