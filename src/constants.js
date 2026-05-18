export const MODE_CONFIG = {
  quiz: {
    key: "quiz",
    title: "Quiz Mode",
    description: "100 questions, 30s each, full score and grade.",
    timer: 30,
    total: 100,
    suddenDeath: false,
    practiceFeedback: true
  },
  sudden: {
    key: "sudden",
    title: "Sudden Death",
    description: "No timer. One wrong answer ends the run.",
    timer: null,
    total: 100,
    suddenDeath: true,
    practiceFeedback: true
  },
  speed: {
    key: "speed",
    title: "Speed Round",
    description: "25 random questions, 15s each.",
    timer: 15,
    total: 25,
    suddenDeath: false,
    practiceFeedback: true
  },
  practice: {
    key: "practice",
    title: "Practice Mode",
    description: "No timer, explanation after each answer.",
    timer: null,
    total: 100,
    suddenDeath: false,
    practiceFeedback: true
  }
};

export const TOPIC_LABELS = {
  "data types and casting": "Data Types & Casting",
  "operators and precedence": "Operators & Precedence",
  "conditionals and switch": "Conditionals & Switch",
  "loops": "Loops",
  "functions and recursion": "Functions & Recursion",
  "arrays and strings": "Arrays & Strings",
  "pointers and references": "Pointers & References",
  "memory management": "Memory Management",
  "oop": "OOP",
  "stl": "STL",
  "undefined behavior": "Undefined Behavior",
  "templates and overloading": "Templates & Overloading"
};

export const topicTarget = {
  "data types and casting": 5,
  "operators and precedence": 8,
  "conditionals and switch": 7,
  "loops": 10,
  "functions and recursion": 10,
  "arrays and strings": 10,
  "pointers and references": 12,
  "memory management": 8,
  "oop": 10,
  "stl": 8,
  "undefined behavior": 7,
  "templates and overloading": 5
};
