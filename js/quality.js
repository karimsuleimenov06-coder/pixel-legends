// Graphics quality: the player picks «авто / высокая / низкая» in the menu. In auto mode the game starts on
// high and drops to low for the rest of the session if gameplay frames stay slow (weak phones).
// The choice is stored separately from the game save so it never touches progress.
window.PL = window.PL || {};

PL.Quality = (function () {
  const KEY = 'pixelLegendsSettings';
  const LABELS = { auto: 'авто', high: 'высокая', low: 'низкая' };
  let mode = 'auto';      // what the player chose
  let level = 'high';     // what is actually used right now
  let autoDropped = false;
  const listeners = [];

  // Frame-time monitor (only while a fight is running).
  let acc = 0, n = 0, slowWindows = 0;

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (s.graphics && LABELS[s.graphics]) mode = s.graphics;
    } catch (e) { /* storage unavailable: keep defaults */ }
    apply();
  }
  function save() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '{}');
      s.graphics = mode;
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) { /* ignore */ }
  }
  function apply() {
    const next = mode === 'auto' ? (autoDropped ? 'low' : 'high') : mode;
    if (next !== level) { level = next; listeners.forEach(f => f(level)); }
  }

  function cycle() {
    mode = mode === 'auto' ? 'high' : mode === 'high' ? 'low' : 'auto';
    if (mode !== 'auto') autoDropped = false;
    save(); apply();
    return mode;
  }

  // Called once per rendered frame with the real frame duration (ms) while gameplay is on screen.
  function sample(ms, inGame) {
    if (mode !== 'auto' || autoDropped || !inGame || document.hidden) { acc = 0; n = 0; return; }
    if (ms > 250) return; // tab switch / hitch, not a performance signal
    acc += ms; n++;
    if (acc >= 2000) {
      const avg = acc / n;
      slowWindows = avg > 24 ? slowWindows + 1 : 0; // under ~42 FPS on average
      acc = 0; n = 0;
      if (slowWindows >= 2) { autoDropped = true; apply(); }
    }
  }

  return {
    load, cycle, sample,
    get mode() { return mode; },
    get level() { return level; },
    get low() { return level === 'low'; },
    label() { return LABELS[mode] + (mode === 'auto' && autoDropped ? ' (низкая)' : ''); },
    onChange(f) { listeners.push(f); }
  };
})();
