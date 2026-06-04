// ════════════════════════════════════════════════════════════════
//  CURRICULUM
//  ----------------------------------------------------------------
//  All course content lives here. To add a new lesson:
//    1. Find the right module (or create one)
//    2. Append a lesson object to its `lessons` array
//    3. git commit + git push + firebase deploy
//
//  See LESSON_PROMPT.md for the prompt that turns PowerPoint
//  content into ready-to-paste lesson objects.
// ════════════════════════════════════════════════════════════════

// ── Course identity (shown on the home screen) ──────────────────────
const COURSE = {
  title:    "Learn [Course Name]",
  subtitle: "One-line description of what this course covers."
};

// ── Helpers (used inside lesson `content` strings) ──────────────────
function esc(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// Static code block with a Copy button
function cb(code, lang = 'bash', label) {
  const e = esc(code);
  const attr = code.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
  return `<div class="code-block">
    <div class="code-block-header">
      <span>${label || lang}</span>
      <button class="copy-btn" data-code="${attr}" title="Copy to clipboard">Copy</button>
    </div>
    <pre><code class="language-${lang}">${e}</code></pre>
  </div>`;
}

// ── Curriculum ──────────────────────────────────────────────────────
const curriculum = [

  // ═════════════════════════════════════════════════════════════════
  // MODULE 1
  // ═════════════════════════════════════════════════════════════════
  {
    id: 'm1',
    title: 'Module 1: Foundations',
    icon: '🚀',
    description: 'Replace this with what the module covers in one sentence.',
    lessons: [

      // ─── Lesson 1.1 (a complete worked example showing every feature) ───
      {
        id: 'm1-l1',
        title: 'Welcome',
        content: `
          <h2>What this course is</h2>
          <p>Replace this lesson with your own content. This sample shows every formatting element you can use.</p>

          <h2>Paragraphs and lists</h2>
          <p>Regular paragraphs go in <code>&lt;p&gt;</code> tags. Inline code uses <code>&lt;code&gt;</code>.</p>
          <ul>
            <li>Bullet item one</li>
            <li>Bullet item two with <strong>bold</strong> and <em>italic</em></li>
            <li>Bullet item three with a <a href="https://example.com">link</a></li>
          </ul>

          <h2>Code blocks</h2>
          <p>Use the <code>cb()</code> helper to render a syntax-highlighted code block with a Copy button:</p>
          ${cb(`# Example bash command
echo "Hello, World!"
ls -la`, 'bash')}

          ${cb(`# Example Python
def greet(name):
    return f"Hello, {name}!"

print(greet("World"))`, 'python')}

          <h2>Tables</h2>
          <table>
            <tr><th>Concept</th><th>Description</th></tr>
            <tr><td>Variable</td><td>A named container for a value</td></tr>
            <tr><td>Function</td><td>A reusable block of code</td></tr>
          </table>

          <h2>Callouts</h2>
          <div class="tip"><strong>💡 Tip</strong> Use the tip callout to highlight helpful advice or shortcuts.</div>
          <div class="note"><strong>📝 Note</strong> Use the note callout for additional context that's good to know.</div>
          <div class="warn"><strong>⚠️ Warning</strong> Use the warn callout to flag things that could break or cause problems.</div>
          <div class="info"><strong>ℹ️ Info</strong> Use the info callout for FYI-style content.</div>

          <h2>Wrap up with key points</h2>
          <p>End every lesson with a key-points summary so learners can quickly scan what they should remember.</p>

          <div class="key-points">
            <h4>Key Points</h4>
            <ul>
              <li>This template uses <code>cb()</code> for code blocks with copy buttons</li>
              <li>Callout classes: <code>.tip</code>, <code>.note</code>, <code>.warn</code>, <code>.info</code></li>
              <li>End lessons with a <code>.key-points</code> block</li>
              <li>Lessons live in the <code>lessons</code> array inside each module</li>
            </ul>
          </div>`
      },

      // ─── Lesson 1.2 (minimal example) ───
      {
        id: 'm1-l2',
        title: 'Lesson Two',
        content: `
          <h2>Lesson heading</h2>
          <p>Replace this content with your own. Keep lessons focused on one topic. Aim for 4-8 sections per lesson.</p>

          <h2>Another section</h2>
          <p>Use the LESSON_PROMPT.md to feed PowerPoint content to Claude and get back lesson objects in this exact format.</p>

          <div class="key-points">
            <h4>Key Points</h4>
            <ul>
              <li>One lesson = one focused topic</li>
              <li>Always end with key points</li>
            </ul>
          </div>`
      }

    ]
  },

  // ═════════════════════════════════════════════════════════════════
  // MODULE 2 — add as many modules as you need
  // ═════════════════════════════════════════════════════════════════
  // {
  //   id: 'm2',
  //   title: 'Module 2: Next Topic',
  //   icon: '📚',
  //   description: 'What this module covers.',
  //   lessons: [
  //     { id: 'm2-l1', title: '...', content: `...` }
  //   ]
  // },

];
