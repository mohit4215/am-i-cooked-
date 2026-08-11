/* ===========================
   Am I Cooked? 🔥 - script.js
   =========================== */

// ── State ──────────────────────────────────────────────────────────────────
const state = {
  currentScore: 0,
  isLoading: false,
};

// ── DOM refs ───────────────────────────────────────────────────────────────
const situationInput = document.getElementById('situationInput');
const apiKeyInput    = document.getElementById('apiKeyInput');
const cookBtn        = document.getElementById('cookBtn');
const charCount      = document.getElementById('charCount');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingText    = document.getElementById('loadingText');
const resultsSection = document.getElementById('resultsSection');
const statusBadge    = document.getElementById('statusBadge');
const statusText     = document.getElementById('statusText');
const panFace        = document.getElementById('panFace');
const faceMouth      = document.getElementById('faceMouth');
const fireContainer  = document.getElementById('fireContainer');
const sweatDrops     = document.getElementById('sweatDrops');
const scoreNumber    = document.getElementById('scoreNumber');
const arcProgress    = document.getElementById('arcProgress');
const verdictBadge   = document.getElementById('verdictBadge');
const verdictEmoji   = document.getElementById('verdictEmoji');
const verdictText    = document.getElementById('verdictText');
const funnyText      = document.getElementById('funnyText');
const adviceText     = document.getElementById('adviceText');
const outlookText    = document.getElementById('outlookText');
const toast          = document.getElementById('toast');

// ── Loading messages ────────────────────────────────────────────────────────
const loadingMessages = [
  'Heating up the AI... 🔥',
  'Consulting the roast masters... 👨‍🍳',
  'Calculating your downfall... 💀',
  'Checking the damage... 🧐',
  'The AI is judging you... 😤',
  'Measuring the heat levels... 🌡️',
  'Preparing your verdict... ⚖️',
  'Sizzling your situation... 🥓',
];

// ── Score config ────────────────────────────────────────────────────────────
const scoreConfig = [
  { max: 25,  label: "You're Fine 😎",        emoji: '😎', status: 'Chill, you got this!',            fireClass: 'fire-low',    statusClass: 'status-safe',   themeClass: 'theme-safe',   heatLevel: 0, mouth: '😄' },
  { max: 50,  label: 'Getting Toasty 🌶️',     emoji: '🌶️', status: 'A lil warm in here...',          fireClass: 'fire-medium', statusClass: 'status-warm',   themeClass: 'theme-warm',   heatLevel: 1, mouth: '😬' },
  { max: 75,  label: 'Hot Mess Express 🥵',   emoji: '🥵', status: 'Bro you cooked fr...',           fireClass: 'fire-high',   statusClass: 'status-hot',    themeClass: 'theme-hot',    heatLevel: 2, mouth: '😰' },
  { max: 101, label: 'Absolutely Cooked 💀',  emoji: '💀', status: 'It\'s over. You\'re done. GG.',  fireClass: 'fire-max',    statusClass: 'status-cooked', themeClass: 'theme-cooked', heatLevel: 3, mouth: '😱' },
];

// ── Character count ─────────────────────────────────────────────────────────
situationInput.addEventListener('input', () => {
  charCount.textContent = situationInput.value.length;
});

// ── Pupil follow mouse ──────────────────────────────────────────────────────
document.addEventListener('mousemove', (e) => {
  document.querySelectorAll('.eye').forEach(eye => {
    const rect   = eye.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const angle  = Math.atan2(e.clientY - cy, e.clientX - cx);
    const dist   = Math.min(4, Math.hypot(e.clientX - cx, e.clientY - cy) / 20);
    const pupil  = eye.querySelector('.pupil');
    pupil.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px)`;
  });
});

// ── Helper: fill example ────────────────────────────────────────────────────
function fillExample(btn) {
  situationInput.value = btn.textContent.replace(/\s*[^\w\s,!?'.…👻📚😬📧]/g, '').trim();
  // keep the emoji too — just copy full text
  situationInput.value = btn.textContent.trim();
  charCount.textContent = situationInput.value.length;
  situationInput.focus();
}

// ── Helper: toggle API key visibility ──────────────────────────────────────
function toggleApiKey() {
  apiKeyInput.type = apiKeyInput.type === 'password' ? 'text' : 'password';
}

// ── Helper: show toast ──────────────────────────────────────────────────────
function showToast(msg, duration = 3000) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

// ── Helper: loading cycling text ───────────────────────────────────────────
let loadingInterval;
function startLoadingCycle() {
  let i = 0;
  loadingText.textContent = loadingMessages[0];
  loadingInterval = setInterval(() => {
    i = (i + 1) % loadingMessages.length;
    loadingText.textContent = loadingMessages[i];
  }, 1800);
}
function stopLoadingCycle() { clearInterval(loadingInterval); }

// ── Apply score visuals ─────────────────────────────────────────────────────
function applyScoreVisuals(score) {
  const cfg = scoreConfig.find(c => score < c.max) || scoreConfig[scoreConfig.length - 1];

  // Fire intensity
  fireContainer.className = 'fire-container ' + cfg.fireClass;

  // Pan face
  faceMouth.textContent = cfg.mouth;

  // Sweat drops for hot situations
  sweatDrops.style.opacity = score >= 60 ? '1' : '0';

  // Status badge
  statusText.textContent = cfg.status;
  statusBadge.className = 'status-badge ' + cfg.statusClass;

  // Verdict
  verdictEmoji.textContent = cfg.emoji;
  verdictText.textContent  = cfg.label;

  // Heat level indicators
  document.querySelectorAll('.heat-item').forEach(el => {
    el.classList.toggle('active', parseInt(el.dataset.level) === cfg.heatLevel);
  });

  // Body theme
  document.body.className = cfg.themeClass;

  // Screen shake for max cook
  if (score >= 80) {
    document.body.classList.add('screen-shake');
    setTimeout(() => document.body.classList.remove('screen-shake'), 500);
  }
}

// ── Animated score count-up ────────────────────────────────────────────────
function animateScore(target, duration = 1800) {
  const arcLength = 266; // full arc stroke-dasharray
  const start = performance.now();
  const from  = state.currentScore;

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(from + (target - from) * eased);

    scoreNumber.textContent = current;
    // Arc: dashoffset from arcLength (empty) down to arcLength*(1 - pct)
    const pct = current / 100;
    arcProgress.style.strokeDashoffset = arcLength * (1 - pct);

    // Pulse every 10 points
    if (current % 10 === 0 && current !== from) {
      scoreNumber.classList.add('score-pulse');
      setTimeout(() => scoreNumber.classList.remove('score-pulse'), 300);
    }

    applyScoreVisuals(current);

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      state.currentScore = target;
    }
  }
  requestAnimationFrame(step);
}

// ── Gemini API call ─────────────────────────────────────────────────────────
async function callGeminiAPI(situation, apiKey) {
  const prompt = `You are a brutally funny AI judge called "The Roast Master". 
A user has described their situation and wants to know how "cooked" they are (i.e., how bad their situation is).

Situation: "${situation}"

Respond ONLY with a valid JSON object (no markdown, no code blocks) with exactly these fields:
{
  "score": <integer 0-100, where 0 = totally fine, 100 = absolutely cooked/done for>,
  "roast": "<a 1-2 sentence funny roast/commentary about their situation in a Gen-Z humor style>",
  "advice": "<2-3 sentences of practical advice to survive or fix the situation>",
  "outlook": "<1 sentence dramatic prediction about what happens next>"
}

Be creative, funny, and don't hold back on the roast. Use emoji sparingly for effect.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.9, maxOutputTokens: 512 },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = err?.error?.message || `HTTP ${response.status}`;
    throw new Error(msg);
  }

  const data = await response.json();
  const raw  = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

  // Strip markdown code fences if present
  const cleaned = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

// ── Main cook function ──────────────────────────────────────────────────────
async function cookMe() {
  const situation = situationInput.value.trim();
  const apiKey    = apiKeyInput.value.trim();

  if (!situation) {
    showToast('⚠️ Tell me what happened first!');
    situationInput.focus();
    return;
  }
  if (!apiKey) {
    showToast('🔑 Paste your Gemini API key to continue!');
    apiKeyInput.focus();
    return;
  }
  if (state.isLoading) return;

  // Start loading state
  state.isLoading = true;
  cookBtn.disabled = true;
  loadingOverlay.classList.remove('hidden');
  resultsSection.classList.add('hidden');
  startLoadingCycle();

  try {
    const result = await callGeminiAPI(situation, apiKey);

    stopLoadingCycle();
    loadingOverlay.classList.add('hidden');

    // Populate breakdown text
    funnyText.textContent   = result.roast   || 'The AI had no words. Truly cooked.';
    adviceText.textContent  = result.advice  || 'Run. Just run.';
    outlookText.textContent = result.outlook || 'The future is uncertain. Mostly bad.';

    // Show results
    resultsSection.classList.remove('hidden');

    // Animate score
    const score = Math.max(0, Math.min(100, Math.round(result.score)));
    state.currentScore = 0;
    scoreNumber.textContent = '0';
    arcProgress.style.strokeDashoffset = '266';

    // Slight delay for drama
    setTimeout(() => animateScore(score, 2000), 300);

    // Scroll results into view
    setTimeout(() => resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);

  } catch (err) {
    stopLoadingCycle();
    loadingOverlay.classList.add('hidden');
    console.error(err);

    let userMsg = '❌ Something went wrong. ';
    if (err.message.includes('API_KEY_INVALID') || err.message.includes('API key')) {
      userMsg += 'Your API key looks wrong — double-check it!';
    } else if (err.message.includes('quota') || err.message.includes('RESOURCE_EXHAUSTED')) {
      userMsg += 'You\'ve hit your API quota. Try again later.';
    } else if (err.message.includes('SyntaxError') || err.message.includes('JSON')) {
      userMsg += 'AI returned weird data. Try again!';
    } else {
      userMsg += err.message;
    }
    showToast(userMsg, 5000);
  } finally {
    state.isLoading = false;
    cookBtn.disabled = false;
  }
}

// ── Reset app ───────────────────────────────────────────────────────────────
function resetApp() {
  resultsSection.classList.add('hidden');
  situationInput.value = '';
  charCount.textContent = '0';
  state.currentScore = 0;
  scoreNumber.textContent = '0';
  arcProgress.style.strokeDashoffset = '266';
  statusText.textContent = 'Waiting for your situation...';
  statusBadge.className  = 'status-badge';
  faceMouth.textContent  = '😊';
  sweatDrops.style.opacity = '0';
  fireContainer.className = 'fire-container';
  document.body.className = '';
  document.querySelectorAll('.heat-item').forEach(el => el.classList.remove('active'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => situationInput.focus(), 600);
}

// ── Share result ────────────────────────────────────────────────────────────
async function shareResult() {
  const score     = scoreNumber.textContent;
  const situation = situationInput.value.trim();
  const cfg       = scoreConfig.find(c => parseInt(score) < c.max) || scoreConfig[scoreConfig.length - 1];
  const shareText = `🔥 Am I Cooked? 🔥\n\nMy situation: "${situation}"\n\nCooked Score: ${score}% — ${cfg.label}\n\nCheck yours at: ${window.location.href}`;

  try {
    if (navigator.share) {
      await navigator.share({ title: 'Am I Cooked? 🔥', text: shareText });
    } else {
      await navigator.clipboard.writeText(shareText);
      showToast('📋 Copied to clipboard! Share your shame 😂');
    }
  } catch {
    showToast('📋 Could not share — try copying manually!');
  }
}

// ── Enter key support ───────────────────────────────────────────────────────
situationInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) cookMe();
});

// ── Pan wiggle on hover ─────────────────────────────────────────────────────
document.querySelector('.pan-body').addEventListener('mouseenter', () => {
  document.querySelector('.pan-body').style.animationPlayState = 'paused';
  document.querySelector('.pan-body').style.transform = 'scale(1.05) rotate(-5deg)';
});
document.querySelector('.pan-body').addEventListener('mouseleave', () => {
  document.querySelector('.pan-body').style.transform = '';
  setTimeout(() => {
    document.querySelector('.pan-body').style.animationPlayState = 'running';
  }, 300);
});
