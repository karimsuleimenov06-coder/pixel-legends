// Story dialogue box (2.1): portrait, speaker name, typewriter text and answer choices.
// Advance with a click/tap, Space, Enter, W or ↑; choices with a click/tap or the number keys 1-4.
// While a dialogue is open the game simulation is paused (rendering continues behind the box).
window.PL = window.PL || {};

PL.Dialogue = (function () {
  const el = (id) => document.getElementById(id);
  const CPS = 55; // characters per second
  let open = false, typing = false, full = '', shown = 0, typeTimer = null;
  let advanceResolve = null, choiceResolve = null, pausedByUs = false;

  function speaker(who) {
    const d = PL.StorySave.data;
    if (who === 'hero') return { name: (d && d.hero.name) || 'Путник', sprite: d ? d.hero.classId : 'warrior' };
    if (who === 'narrator' || !who) return null;
    const n = PL.StoryData.NPCS[who];
    return n ? { name: n.name, sprite: n.sprite } : { name: who, sprite: null };
  }

  function portrait(spriteId) {
    const full = PL.CharSprites.portrait(spriteId);
    const c = document.createElement('canvas');
    const s = Math.min(full.width, 26);
    c.width = 26; c.height = 26; c.className = 'sprite';
    c.getContext('2d').drawImage(full, Math.round(full.width / 2 - s / 2), 0, s, 26, Math.round((26 - s) / 2), 0, s, 26);
    return c;
  }

  function fill(text) {
    const d = PL.StorySave.data;
    return String(text).replace(/\{hero\}/g, (d && d.hero.name) || 'Путник');
  }

  function typeLine(text) {
    full = text; shown = 0; typing = true;
    const t = el('dlg-text');
    t.textContent = '';
    clearInterval(typeTimer);
    typeTimer = setInterval(() => {
      shown = Math.min(full.length, shown + 2);
      t.textContent = full.slice(0, shown);
      if (shown >= full.length) { typing = false; clearInterval(typeTimer); el('dlg-hint').classList.remove('hidden'); }
    }, 2000 / CPS);
  }
  function finishTyping() {
    clearInterval(typeTimer); typing = false;
    el('dlg-text').textContent = full; shown = full.length;
    el('dlg-hint').classList.remove('hidden');
  }

  function advance() {
    if (!open || choiceResolve) return;
    if (typing) { finishTyping(); return; }
    if (advanceResolve) { const r = advanceResolve; advanceResolve = null; PL.Audio.sfx.uiClick(); r(); }
  }

  function showLine(line) {
    const sp = speaker(line.who);
    const box = el('dialogue');
    box.classList.toggle('narrator', !sp);
    const p = el('dlg-portrait');
    p.innerHTML = '';
    if (sp && sp.sprite) p.appendChild(portrait(sp.sprite));
    p.classList.toggle('hidden', !sp || !sp.sprite);
    el('dlg-name').textContent = sp ? sp.name : '';
    el('dlg-name').classList.toggle('hidden', !sp);
    el('dlg-choices').innerHTML = '';
    el('dlg-hint').classList.add('hidden');
    typeLine(fill(line.text));
  }

  function waitAdvance() { return new Promise(res => { advanceResolve = res; }); }

  function askChoice(choices) {
    finishTyping();
    el('dlg-hint').classList.add('hidden');
    const box = el('dlg-choices');
    box.innerHTML = '';
    return new Promise(res => {
      choiceResolve = res;
      choices.forEach((c, i) => {
        const b = document.createElement('button');
        b.className = 'btn dlg-choice';
        b.textContent = `${i + 1}. ${fill(c.text)}`;
        b.addEventListener('click', (e) => { e.stopPropagation(); pick(i); });
        box.appendChild(b);
      });
    });
  }
  function pick(i) {
    if (!choiceResolve) return;
    const r = choiceResolve; choiceResolve = null;
    el('dlg-choices').innerHTML = '';
    PL.Audio.sfx.uiClick();
    r(i);
  }

  async function run(lines) {
    for (const line of lines) {
      if (!line) continue;
      if (line.cond && !line.cond()) continue;
      if (line.effect) line.effect();
      if (line.text == null) { if (line.next) await run(typeof line.next === 'function' ? line.next() : line.next); continue; }
      showLine(line);
      if (line.choices) {
        // repeat: the question comes back after each answer (a talk menu) until a choice with end: true;
        // once: that answer disappears after it was picked
        const used = new Set();
        for (let round = 0; ; round++) {
          const choices = line.choices.filter(c => (!c.cond || c.cond()) && !(c.once && used.has(c)));
          if (!choices.length) break;
          if (round > 0) showLine(line.again ? Object.assign({}, line, { text: line.again }) : line);
          const i = await askChoice(choices);
          const c = choices[i];
          used.add(c);
          if (c.effect) c.effect();
          if (c.next) await run(typeof c.next === 'function' ? c.next() : c.next);
          if (!line.repeat || c.end) break;
        }
      } else {
        await waitAdvance();
      }
    }
  }

  // Plays a list of lines; resolves when the conversation ends.
  async function play(lines) {
    if (open) return;
    open = true;
    el('dialogue').classList.remove('hidden');
    document.body.classList.add('in-dialogue');
    pausedByUs = PL.Game.running && !PL.Game.frozen;
    if (pausedByUs) PL.Game.freeze(true); // the world holds still, the music keeps playing
    try { await run(lines); } finally {
      clearInterval(typeTimer);
      open = false; advanceResolve = null; choiceResolve = null;
      el('dialogue').classList.add('hidden');
      document.body.classList.remove('in-dialogue');
      if (pausedByUs) PL.Game.freeze(false);
      PL.Input.frameReset();
    }
  }

  function init() {
    const box = el('dialogue');
    box.addEventListener('click', advance);
    window.addEventListener('keydown', (e) => {
      if (!open) return;
      const k = e.key.toLowerCase();
      if (choiceResolve) {
        const n = parseInt(k, 10);
        const count = el('dlg-choices').children.length;
        if (n >= 1 && n <= count) { e.preventDefault(); pick(n - 1); }
        e.stopPropagation();
        return;
      }
      if (k === ' ' || k === 'enter' || k === 'w' || k === 'arrowup' || k === 'ц') { e.preventDefault(); advance(); }
      e.stopPropagation();
    }, true);
  }

  return { init, play, get open() { return open; } };
})();
