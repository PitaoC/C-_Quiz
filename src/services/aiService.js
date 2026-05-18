const GROQ_API = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile'; // free tier, 14,400 req/day

// Built-in key from .env.local (never committed to git)
const ENV_KEY = import.meta.env.VITE_GROQ_KEY || '';

export function getStoredApiKey() {
  return localStorage.getItem('codesharp_groq_key') || ENV_KEY;
}

export function setStoredApiKey(key) {
  if (key.trim()) {
    localStorage.setItem('codesharp_groq_key', key.trim());
  } else {
    localStorage.removeItem('codesharp_groq_key');
  }
}

export async function getAIExplanation(question, selectedOption, apiKey) {
  if (!apiKey) throw new Error('NO_KEY');

  const letters = ['A', 'B', 'C', 'D'];
  const correctLetter = letters[question.correct];
  const correctText = question.options[question.correct];
  const wasCorrect = selectedOption === question.correct;
  const userLetter = selectedOption >= 0 ? letters[selectedOption] : null;
  const userText = selectedOption >= 0 ? question.options[selectedOption] : null;

  const optionLines = question.options
    .map((opt, i) => `${letters[i]}) ${opt}`)
    .join('\n');

  const studentLine = userLetter
    ? `${userLetter}) ${userText} — ${wasCorrect ? 'Correct ✓' : 'Incorrect ✗'}`
    : 'Time ran out (no answer given)';

  const codeBlock = question.code && question.code.trim()
    ? `\n\nCode:\n\`\`\`cpp\n${question.code}\n\`\`\``
    : '';

  const prompt = `You are an expert C++ programming tutor. A student just answered a quiz question.

Question: ${question.question}${codeBlock}

Options:
${optionLines}

Correct Answer: ${correctLetter}) ${correctText}
Student answered: ${studentLine}

Provide a clear, educational explanation in three parts:
1. **Step-by-step trace** — walk through the code or concept line by line
2. **Why ${correctLetter} is correct** — direct reasoning with the C++ rule involved
3. **Remember this** — one practical tip or memory aid for this concept

Keep it 150-200 words. Use simple language. Format with **bold** for key terms and \`code\` for snippets.`;

  const response = await fetch(GROQ_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 600,
      temperature: 0.25
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = err?.error?.message || `HTTP ${response.status}`;
    if (response.status === 401) throw new Error('Invalid API key. Check your Groq key.');
    if (response.status === 429) throw new Error('Rate limit hit. Wait a moment and retry.');
    throw new Error(`[${response.status}] ${msg}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Groq returned an empty response.');
  return text.trim();
}
