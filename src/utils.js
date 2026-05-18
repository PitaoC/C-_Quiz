export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample(arr, n) {
  return shuffle(arr).slice(0, n);
}

export function formatCppSnippet(code) {
  const source = code
    .replace(/\r\n/g, "\n")
    .trim()
    .replace(/\s*\{\s*/g, " {\n")
    .replace(/\s*\}\s*/g, "\n}\n");

  const splitStatements = (line) => {
    const parts = [];
    let current = "";
    let parenDepth = 0;
    let inString = false;
    let inChar = false;
    let escaped = false;

    for (const ch of line) {
      current += ch;

      if (escaped) {
        escaped = false;
        continue;
      }

      if (ch === "\\") {
        escaped = true;
        continue;
      }

      if (inString) {
        if (ch === '"') inString = false;
        continue;
      }

      if (inChar) {
        if (ch === "'") inChar = false;
        continue;
      }

      if (ch === '"') {
        inString = true;
        continue;
      }

      if (ch === "'") {
        inChar = true;
        continue;
      }

      if (ch === "(") parenDepth += 1;
      if (ch === ")") parenDepth = Math.max(0, parenDepth - 1);

      if (ch === ";" && parenDepth === 0) {
        parts.push(current.trim());
        current = "";
      }
    }

    if (current.trim()) parts.push(current.trim());
    return parts;
  };

  const lines = source.split("\n");
  let indentLevel = 0;
  const formatted = [];

  for (let line of lines) {
    line = line.trim();
    if (!line) {
      formatted.push("");
      continue;
    }

    const segments = splitStatements(line)
      .flatMap((segment) => segment.split(/\n+/).map((part) => part.trim()).filter(Boolean));

    for (let segment of segments) {
      segment = segment
        .replace(/\b(if|for|while|switch|catch)\(/g, "$1 (")
        .replace(/\)\{/g, ") {")
        .replace(/\}\s*else/g, "} else")
        .replace(/,\s*/g, ", ")
        .replace(/\s+\{/g, " {")
        .replace(/\{\s+/g, "{");

      if (segment.startsWith("}")) {
        indentLevel = Math.max(0, indentLevel - 1);
      }

      formatted.push(`${"  ".repeat(indentLevel)}${segment}`);

      const opens = (segment.match(/\{/g) || []).length;
      const closes = (segment.match(/\}/g) || []).length;
      indentLevel = Math.max(0, indentLevel + opens - closes);
    }
  }

  return formatted.join("\n");
}

export function normalizeQuestionBank(questions) {
  return questions.map((question) => ({
    ...question,
    code: formatCppSnippet(question.code)
  }));
}

export function buildAdversarialOptions(q) {
  const correctText = q.options[q.correct];
  const taxonomy = [
    "Compile Error",
    "Runtime Error",
    "Logical Error",
    "Undefined Behavior",
    "No Output",
    "Infinite Loop",
    "No Error"
  ];

  const existingWrong = q.options.filter((_, idx) => idx !== q.correct);
  const pool = [];
  const add = (opt) => {
    if (!opt || opt === correctText || pool.includes(opt)) return;
    pool.push(opt);
  };

  existingWrong.forEach(add);

  if (q.type === "output" || q.type === "logic") {
    const num = Number(correctText);
    if (!Number.isNaN(num) && /^-?\d+(\.\d+)?$/.test(String(correctText).trim())) {
      add(String(num + 1));
      add(String(num - 1));
    }
    add("Compile Error");
    add("Runtime Error");
    add("Undefined Behavior");
    add("No Output");
  }

  if (q.type === "error") {
    taxonomy.forEach(add);
  }

  if (q.type === "bug") {
    add("No bug, code runs fine");
    add("Logical Error");
    add("Compile Error");
    add("Undefined Behavior");
  }

  if (q.type === "fill") {
    add("Compile Error");
    add("Runtime Error");
    add("Logical Error");
  }

  const diagnosticFallback = taxonomy.filter((t) => t !== correctText);
  for (const d of diagnosticFallback) {
    if (pool.length >= 3) break;
    add(d);
  }

  const distractors = pool.slice(0, 3);
  while (distractors.length < 3) {
    const fallback = diagnosticFallback.find((d) => !distractors.includes(d));
    if (!fallback) break;
    distractors.push(fallback);
  }

  return [correctText, ...distractors.slice(0, 3)];
}

export function buildTutorResponse(q) {
  const correctAnswer = q.options[q.correct];
  const code = q.code.toLowerCase();

  const buildAnalogy = () => {
    if (/class a/.test(code) && /class b/.test(code) && /virtual/.test(code) && /a\s+a\s*=\s*b/.test(code)) {
      return "Imagine a dog in a box labeled Animal. Even if the dog is still inside, the label on the box controls what you get when you ask it questions. That is why the parent version shows up here.";
    }
    if (/\bfor\s*\(/.test(code) || /\bwhile\s*\(/.test(code) || /\bdo\s*\{/.test(code)) {
      return "Think of this like a factory line. Each pass through the loop is one worker doing the same job again until the stopping rule says to quit.";
    }
    if (/\bif\s*\(/.test(code) || /\bswitch\s*\(/.test(code)) {
      return "Think of it like choosing a hallway at school. The condition decides which door opens, and the other doors stay closed.";
    }
    if (/\bint\s*\*/.test(code) || /\*\s*[a-z_][a-z0-9_]*/.test(code) || /&\s*[a-z_][a-z0-9_]*/.test(code)) {
      return "Think of a pointer like a sticky note with an address on it. The note itself is not the house, but it tells you exactly where the house is.";
    }
    if (/\bvector\s*</.test(code) || /\bmap\s*</.test(code)) {
      return "Think of the STL container like a backpack. A vector stores items in a row, and a map stores labels with matching values so you can find them fast.";
    }
    if (/\btemplate\s*</.test(code)) {
      return "Think of a template like a cookie cutter. You use one shape to make the same kind of code for different data types.";
    }
    if (/\bnew\b/.test(code) || /\bdelete\b/.test(code)) {
      return "Think of heap memory like borrowing a room. If you take it, you also need to clean it up and return it when you are done.";
    }
    if (/\bclass\b/.test(code)) {
      return "Think of a class like a blueprint for building objects, the same way a house blueprint tells builders what to make.";
    }
    if (/\bcout\s*<</.test(code)) {
      return "Think of cout like a screen or speaker. The program puts its final message there so you can see the result.";
    }
    return "Think of the code like a set of instructions in a recipe. You follow each step in order to see what happens at the end.";
  };

  const explainLine = (line) => {
    const trimmed = line.trim();
    if (!trimmed) return null;
    if (/^#include\s*</.test(trimmed)) return "This line adds the library the program needs, like bringing a tool into the room before you start working.";
    if (/^using namespace std;?/.test(trimmed)) return "This lets us write cout instead of std::cout, which makes the code shorter.";
    if (/^int main\s*\(\s*\)\s*\{?/.test(trimmed)) return "This is where the program starts running.";
    if (/^return 0;?$/.test(trimmed)) return "This tells the program everything finished successfully.";
    if (/\bclass\s+A\b/.test(trimmed)) return "This defines the base class, which is the original blueprint.";
    if (/\bclass\s+B\s*:\s*public\s+A/.test(trimmed)) return "This creates a child class that inherits from A.";
    if (/virtual\s+void\s+f\s*\(/.test(trimmed)) return "virtual means the child class is allowed to replace this function.";
    if (/void\s+f\s*\(\s*\)\s*\{\s*cout\s*<<\s*"A"/.test(trimmed)) return "This version of the function prints A.";
    if (/void\s+f\s*\(\s*\)\s*\{\s*cout\s*<<\s*"B"/.test(trimmed)) return "This version of the function prints B.";
    if (/\bB\s+b\s*;?/.test(trimmed)) return "This creates a real object of type B.";
    if (/\bA\s+a\s*=\s*b\s*;?/.test(trimmed)) return "This copies the B object into an A variable. If B is sliced into A, the B-specific part is lost.";
    if (/\bA\s*\*\s*a\s*=\s*&b\s*;?/.test(trimmed)) return "This keeps a pointer to the real B object, so the child behavior can still work.";
    if (/\ba\.f\s*\(\s*\)\s*;?/.test(trimmed) || /\ba->f\s*\(\s*\)\s*;?/.test(trimmed)) return "This calls the function, and the result depends on whether slicing happened or a pointer/reference is being used.";
    if (/\bfor\s*\(/.test(trimmed)) return "This starts a loop that repeats until the condition becomes false.";
    if (/\bwhile\s*\(/.test(trimmed)) return "This keeps repeating while the condition stays true.";
    if (/\bdo\s*\{/.test(trimmed)) return "This loop runs once before checking the condition.";
    if (/\bif\s*\(/.test(trimmed)) return "This checks a condition and chooses a path.";
    if (/\bswitch\s*\(/.test(trimmed)) return "This picks one case based on the value inside the parentheses.";
    if (/\bcout\s*<</.test(trimmed)) return "This prints a value to the screen.";
    if (/\breturn\b/.test(trimmed)) return "This sends a result back to the caller.";
    if (/\bnew\b/.test(trimmed)) return "This creates memory on the heap.";
    if (/\bdelete\b/.test(trimmed)) return "This frees heap memory so it does not leak.";
    if (/\btemplate\s*</.test(trimmed)) return "This makes the code work like a recipe for different types.";
    if (/\bvector\s*</.test(trimmed)) return "This creates a dynamic array that can grow.";
    if (/\bmap\s*</.test(trimmed)) return "This creates key-value storage.";
    if (/\bvirtual\b/.test(trimmed)) return "This lets C++ choose the right version of the function at runtime.";
    if (/\bclass\b/.test(trimmed)) return "This defines a type used to build objects.";
    if (/\bint\s*\*/.test(trimmed) || /\*\s*[a-z_][a-z0-9_]*/.test(trimmed)) return "This uses a pointer, which stores an address instead of the value itself.";
    if (/&\s*[a-z_][a-z0-9_]*/.test(trimmed)) return "This uses an address or a reference, depending on the line.";
    if (/\+=|-=|\*=|\/=|%=/.test(trimmed)) return "This changes a variable and updates its value in one step.";
    if (/=/.test(trimmed)) return "This assigns a value or copies one object into another.";
    return `This line helps the program move one step closer to its result: ${trimmed}`;
  };

  const buildLineByLine = () => {
    const lines = q.code.split("\n").map((line) => line.trim()).filter(Boolean);
    const details = [];

    lines.forEach((line, index) => {
      const explanation = explainLine(line);
      if (explanation) {
        details.push(`${index + 1}. ${line}\n   ${explanation}`);
      }
    });

    return details.length ? details.join("\n") : "1. This code is short, so just follow the main idea step by step.";
  };

  const buildSummary = () => {
    const answer = correctAnswer;
    if (q.type === "bug") {
      return `Summary: the code looks close, but the problem is ${answer.toLowerCase()}.`;
    }
    if (q.type === "logic") {
      return `Summary: after tracing the steps, the final value is ${answer}.`;
    }
    if (q.type === "fill") {
      return `Summary: ${answer} is the missing piece because it makes the code work correctly.`;
    }
    if (q.type === "error") {
      return `Summary: the right answer is ${answer} because that is the real kind of failure here.`;
    }
    return `Summary: the code leads to ${answer} once you follow every line carefully.`;
  };

  return {
    howItWorks: `The Real World Analogy First\n${buildAnalogy()}`,
    logic: `Line by Line Explanation\n${buildLineByLine()}`,
    problem: `The Problem\n${buildSummary()}`,
    answer: `Why the answer is correct\n${q.explanation}`
  };
}

export function escapeHtml(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function letterOf(i) {
  return ["A", "B", "C", "D"][i] || "-";
}

export function gradeFor(percent) {
  if (percent >= 90) return "Elite Developer 🏆";
  if (percent >= 75) return "Sharp Coder ⚡";
  if (percent >= 60) return "Solid Developer 💻";
  if (percent >= 40) return "Keep Practicing 📚";
  return "Back to Basics 🐣";
}

export function playTone(success) {
  try {
    const ctx = window.__audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    window.__audioCtx = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = success ? "sine" : "square";
    osc.frequency.value = success ? 880 : 180;
    gain.gain.value = 0.001;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.stop(ctx.currentTime + 0.2);
  } catch (e) {
    // Audio context not available
  }
}

export function confettiBurst() {
  for (let i = 0; i < 120; i++) {
    const bit = document.createElement("div");
    bit.style.position = "fixed";
    bit.style.left = `${Math.random() * 100}vw`;
    bit.style.top = "-10px";
    bit.style.width = "8px";
    bit.style.height = "12px";
    bit.style.background = Math.random() > 0.5 ? "#00e5ff" : "#39ff88";
    bit.style.transform = `rotate(${Math.random() * 360}deg)`;
    bit.style.zIndex = "9999";
    bit.style.opacity = "0.9";
    bit.style.transition = `transform ${1.6 + Math.random() * 1.4}s linear, top ${1.6 + Math.random() * 1.4}s linear, opacity 2.4s ease`;
    document.body.appendChild(bit);
    requestAnimationFrame(() => {
      bit.style.top = "105vh";
      bit.style.transform = `translateX(${(Math.random() - 0.5) * 220}px) rotate(${Math.random() * 720}deg)`;
      bit.style.opacity = "0";
    });
    setTimeout(() => bit.remove(), 2800);
  }
}
