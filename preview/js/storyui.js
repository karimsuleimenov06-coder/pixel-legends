// Story campaign screens (2.1): campaign menu, hero name, class pick (reuses the class cards), journal, world map,
// story pause additions, defeat screen, the quest tracker on the HUD and the touch «Говорить» button.
window.PL = window.PL || {};

PL.StoryUI = (function () {
  const el = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let picking = false, pendingName = 'Путник';
  let panel = null, panelFromPause = false; // 'journal' | 'map'
  let journalTab = 'quests', mapSel = null;
  let talkLabel = null, trackerText = null;

  const D = () => PL.StorySave.data;
  const fill = (t) => String(t).replace(/\{hero\}/g, (D() && D().hero.name) || 'Путник');

  // ---------------- campaign menu ----------------
  function renderMenu() {
    const has = PL.StorySave.exists() && !!PL.StorySave.load();
    el('btn-story-continue').disabled = !has;
    const info = el('story-save-info');
    if (has) {
      const d = D(), prof = d.classes[d.hero.classId];
      info.innerHTML = `<b>${esc(d.hero.name)}</b> — ${PL.CLASSES[d.hero.classId].name}, ур. ${prof.level}<br>${PL.StoryData.CHAPTERS[d.chapter]}`;
    } else info.textContent = 'Тебя ждёт Порубежье — земля за туманом. Одна история, один герой, шесть концовок.';
    const seen = has ? D().endings.length : 0;
    el('story-endings-count').textContent = `Концовки: ${seen}/${PL.StoryData.ENDINGS.length}`;
  }

  function newStory() {
    if (PL.StorySave.exists() && PL.StorySave.load()) {
      const d = D();
      PL.UI.openConfirm({
        title: 'Начать новую историю?',
        html: `Текущая история <b>${esc(d.hero.name)}</b> (${PL.StoryData.CHAPTERS[d.chapter]}) будет удалена: задания, предметы и уровни кампании.<br><br>Открытые концовки сохранятся. Обычные режимы это не затронет.`,
        okLabel: 'Начать заново', cancelLabel: 'Отмена',
        onConfirm: askName
      });
    } else askName();
  }

  function askName() {
    const input = el('story-name-input');
    input.value = '';
    PL.UI.showScreen('story-name');
    if (!PL.Input.isTouchDevice()) setTimeout(() => input.focus(), 50);
  }

  function nameNext() {
    pendingName = el('story-name-input').value.trim().slice(0, 16) || 'Путник';
    el('story-name-input').blur();
    picking = true;
    el('screen-class').classList.add('story-pick');
    el('screen-class').querySelector('.screen-title').textContent = 'Выбери класс героя';
    el('btn-confirm-class').textContent = 'Начать историю';
    PL.UI.showScreen('class');
  }

  function leavePick() {
    if (!picking) return false;
    picking = false;
    el('screen-class').classList.remove('story-pick');
    el('screen-class').querySelector('.screen-title').textContent = 'Выбери класс';
    el('btn-confirm-class').textContent = 'Далее';
    return true;
  }

  function beginNew(classId) {
    leavePick();
    PL.StorySave.startNew(pendingName, classId || PL.CLASS_LIST[0]);
    start();
  }

  function start() {
    const d = PL.StorySave.load();
    if (!d) return;
    PL.Audio.unlock();
    if (PL.Input.isTouchDevice()) PL.UI.enterFullscreen();
    PL.Profiles.story = true;
    PL.Game.startRun(d.hero.classId, new PL.StoryMode());
  }

  // ---------------- in-game: HUD bits ----------------
  function onStoryStart() {
    document.body.classList.add('story');
    el('quest-tracker').classList.remove('hidden');
    trackerText = null; talkLabel = '__';
    setTalk(null);
    updateTracker();
  }
  function onStoryEnd() {
    document.body.classList.remove('story');
    el('quest-tracker').classList.add('hidden');
    setTalk(null);
    closePanel(true);
  }
  function updateTracker() {
    const t = PL.Quests.trackerText();
    if (t === trackerText) return;
    trackerText = t;
    el('quest-tracker').textContent = t ? '◆ ' + t : '';
    el('quest-tracker').classList.toggle('empty', !t);
  }
  function setTalk(label) {
    if (label === talkLabel) return;
    talkLabel = label;
    const b = document.querySelector('.tbtn[data-btn="talk"]');
    if (!b) return;
    b.classList.toggle('hidden', !label || !PL.Input.isTouchDevice());
    if (label) b.querySelector('.tlabel').textContent = label;
  }

  // ---------------- pause / panels ----------------
  function openPause() {
    PL.Game.pause();
    PL.UI.showScreen('pause');
  }
  function openPanel(name, fromPause) {
    if (!PL.Game.story) return;
    panel = name; panelFromPause = !!fromPause;
    if (!PL.Game.paused) PL.Game.pause();
    if (name === 'journal') renderJournal(); else renderMap();
    PL.UI.showScreen(name);
  }
  function openJournal(fromPause) { openPanel('journal', fromPause); }
  function openMap(fromPause) { mapSel = null; openPanel('map', fromPause); }
  function closePanel(silent) {
    if (!panel) return;
    const back = panelFromPause;
    panel = null;
    if (silent) return;
    PL.Input.frameReset(); // the key that closed the panel must not reopen it next frame
    if (back) PL.UI.showScreen('pause');
    else { PL.UI.showScreen(null); PL.UI.showHud(true); PL.Game.resume(); }
  }

  // ---------------- journal ----------------
  function questBlock(id) {
    const q = PL.StoryData.QUESTS[id], st = D().quests[id];
    const done = st.state === 'done';
    let objs = '';
    if (!done) {
      for (const o of q.objectives) {
        const v = PL.Quests.objectiveValue(id, o), ok = PL.Quests.objectiveDone(id, o);
        objs += `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '•'} ${esc(o.text)}${(o.count || 1) > 1 ? ` (${v}/${o.count})` : ''}</li>`;
      }
      if (q.turnIn && PL.Quests.readyToTurnIn(id)) objs += `<li class="turnin">➜ Вернуться к ${esc(PL.StoryData.NPCS[q.turnIn].nameDat)}</li>`;
      if (q.chapter != null && q.chapter >= PL.StoryData.PLAYABLE_CHAPTERS) objs += `<li class="soon">Эта глава появится в следующей части истории.</li>`;
    }
    return `<div class="jq ${done ? 'done' : ''} ${q.type}"><div class="jq-title">${done ? '✓ ' : ''}${esc(q.title)}</div>` +
      (done ? '' : `<div class="jq-desc">${esc(fill(q.desc))}</div><ul class="jq-obj">${objs}</ul>`) + '</div>';
  }

  function renderJournal() {
    const d = D(), body = el('journal-body');
    document.querySelectorAll('[data-jtab]').forEach(b => b.classList.toggle('active', b.dataset.jtab === journalTab));
    const prof = d.classes[d.hero.classId];
    let html = `<div class="j-head"><b>${esc(d.hero.name)}</b> — ${PL.CLASSES[d.hero.classId].name}, ур. ${prof.level} · ${PL.StoryData.CHAPTERS[d.chapter]}</div>`;
    if (journalTab === 'quests') {
      const ids = PL.StoryData.QUEST_ORDER.filter(id => d.quests[id]);
      const group = (type, title) => {
        const list = ids.filter(id => PL.StoryData.QUESTS[id].type === type);
        list.sort((a, b) => (d.quests[a].state === 'done') - (d.quests[b].state === 'done'));
        return `<div class="j-sec">${title}</div>` + (list.length ? list.map(questBlock).join('') : '<div class="j-empty">Пока нет.</div>');
      };
      html += group('main', 'Основные задания') + group('side', 'Побочные задания');
    } else if (journalTab === 'keepsakes') {
      html += `<div class="j-sec">Памятные предметы: ${d.items.keepsakes.length}/${PL.StoryData.KEEPSAKE_ORDER.length}</div><div class="j-hint">Действуют только в сюжетной кампании.</div><div class="ks-grid">`;
      for (const id of PL.StoryData.KEEPSAKE_ORDER) {
        const k = PL.StoryData.KEEPSAKES[id];
        if (d.items.keepsakes.includes(id)) html += `<div class="ks have"><div class="ks-name">${esc(k.name)}</div><div class="ks-desc">${esc(k.desc)}</div><div class="ks-from">${esc(k.from)}</div><div class="ks-bonus">${esc(k.bonusText)}</div></div>`;
        else html += `<div class="ks"><div class="ks-name">???</div><div class="ks-desc">Ещё не найден.</div></div>`;
      }
      html += '</div>';
      const pages = d.secrets.diaryPages || [];
      if (pages.length) {
        html += `<div class="j-sec">Страницы дневника Вэйла: ${pages.length}/${PL.StoryData.DIARY_TOTAL}</div>`;
        for (const pid of pages) { const pg = PL.StoryData.DIARY[pid]; if (pg) html += `<div class="jq"><div class="jq-title">${esc(pg.title)}</div><div class="jq-desc">${pg.text.map(esc).join('<br>')}</div></div>`; }
      }
    } else {
      const E = PL.StoryData.ENDINGS;
      html += `<div class="j-sec">Концовки: ${d.endings.length}/${E.length}</div>`;
      for (const e of E) {
        const seen = d.endings.includes(e.id);
        html += `<div class="end-row ${seen ? 'seen' : ''}">${seen ? '★ ' + esc(e.name) : e.secret ? '??? — секретная концовка' : '☆ ' + esc(e.name) + ' — не открыта'}</div>`;
      }
    }
    body.innerHTML = html;
    body.scrollTop = 0;
  }

  // ---------------- world map ----------------
  function regionState(r) {
    const d = D(), S = PL.Game.story;
    if (r.chapter >= PL.StoryData.PLAYABLE_CHAPTERS) return d.regions.includes(r.id) ? 'soon-open' : 'soon';
    if (!d.regions.includes(r.id)) return 'locked';
    const L = S && PL.StoryData.LOCATIONS[S.locId];
    if (L && L.region === r.id) return 'current';
    return 'open';
  }

  function renderMap() {
    const body = el('map-body');
    const R = PL.StoryData.REGIONS;
    let svg = '<svg class="map-path" viewBox="0 0 100 100" preserveAspectRatio="none">';
    const at = (id) => R.find(r => r.id === id);
    for (const [a, b] of PL.StoryData.ROADS) { const p = at(a), q = at(b); svg += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" />`; }
    svg += '</svg>';
    let nodes = '';
    for (const r of R) {
      const st = regionState(r);
      const label = st === 'locked' ? '???' : r.name;
      nodes += `<button class="map-node ${st} ${mapSel === r.id ? 'sel' : ''}" data-region="${r.id}" style="left:${r.x}%;top:${r.y}%"><span class="dot"></span><span class="lbl">${esc(label)}</span></button>`;
    }
    body.innerHTML = svg + nodes;
    body.querySelectorAll('.map-node').forEach(b => b.addEventListener('click', () => { mapSel = b.dataset.region; PL.Audio.sfx.uiClick(); renderMap(); }));
    renderMapInfo();
  }

  function renderMapInfo() {
    const info = el('map-info');
    if (!mapSel) { info.innerHTML = '<span class="muted">Выбери место на карте.</span>'; return; }
    const r = PL.StoryData.REGIONS.find(x => x.id === mapSel), st = regionState(r), S = PL.Game.story;
    let html = `<b>${esc(st === 'locked' ? '???' : r.name)}</b> — `;
    let can = false;
    if (st === 'current') html += 'ты здесь.';
    else if (st === 'locked') html += 'это место пока не открыто.';
    else if (st === 'soon' || st === 'soon-open') html += `${esc(PL.StoryData.CHAPTERS[r.chapter])}. Скоро: эта глава появится в следующей части истории.`;
    else if (!r.hub) html += esc(r.note || 'Туда уже не вернуться.');
    else if (S && S.encounter) html += 'нельзя уйти посреди боя.';
    else { html += 'можно отправиться туда.'; can = true; }
    if (can) html += ` <button class="btn btn-primary btn-small" id="map-travel">Отправиться</button>`;
    info.innerHTML = html;
    const t = el('map-travel');
    if (t) t.addEventListener('click', () => travel(r));
  }

  function travel(r) {
    const S = PL.Game.story;
    if (!S || S.busy || S.encounter) return;
    PL.Audio.sfx.uiClick();
    panel = null;
    PL.UI.showScreen(null); PL.UI.showHud(true); PL.Game.resume();
    S.run(() => S.goTo(r.hub.loc, r.hub.x));
  }

  // ---------------- ending card ----------------
  function showEnding(E, isNew) {
    const d = D();
    PL.Game.pause();
    PL.UI.showHud(false);
    el('level-up-toast').classList.add('hidden'); // no quest toast over the ending card
    clearTimeout(PL.UI.showToast._timer);
    el('ending-kicker').textContent = E.secret ? 'Секретная концовка' : 'Концовка';
    el('ending-title').textContent = E.name;
    el('ending-new').classList.toggle('hidden', !isNew);
    el('ending-count').textContent = `Открыто концовок: ${d.endings.length}/${PL.StoryData.ENDINGS.length}`;
    el('ending-hint').textContent = d.endings.length < PL.StoryData.ENDINGS.length
      ? 'Сохранение осталось у Разлома: через «Продолжить» можно выбрать другой путь. Некоторые пути открываются только тем, кто сделал всё по-особенному.'
      : 'Все концовки открыты. Спасибо, что прошли эту историю до конца!';
    PL.UI.showScreen('ending');
    PL.Audio.sfx.levelUp();
  }
  function endingToMenu() {
    PL.Game.stop();
    PL.UI.showHud(false);
    renderMenu();
    PL.UI.showScreen('story');
  }

  // ---------------- defeat ----------------
  function showDefeat() {
    PL.UI.showHud(false);
    PL.UI.showScreen('story-defeat');
  }
  function respawn() {
    const S = PL.Game.story;
    if (!S) return;
    PL.UI.showScreen(null);
    PL.UI.showHud(true);
    S.respawn();
    PL.Game.resume();
  }

  // ---------------- actions & keys ----------------
  function handle(action) {
    switch (action) {
      case 'go-story': leavePick(); renderMenu(); PL.UI.showScreen('story'); return true;
      case 'story-new': newStory(); return true;
      case 'story-continue': if (PL.StorySave.exists()) start(); return true;
      case 'story-name-next': nameNext(); return true;
      case 'story-journal': openJournal(true); return true;
      case 'story-map': openMap(true); return true;
      case 'story-skilltree': PL.UI.renderSkillTree(); PL.UI.showScreen('skilltree'); return true;
      case 'story-close-panel': closePanel(false); return true;
      case 'story-respawn': respawn(); return true;
      case 'story-ending-menu': endingToMenu(); return true;
    }
    return false;
  }

  function init() {
    document.querySelectorAll('[data-jtab]').forEach(b => b.addEventListener('click', () => { journalTab = b.dataset.jtab; PL.Audio.sfx.uiClick(); renderJournal(); }));
    el('story-name-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); nameNext(); } });
    PL.Quests.onChange(updateTracker);
    // keys while a story panel or the story pause screen is open (the game loop is paused then)
    window.addEventListener('keydown', (e) => {
      if (!PL.Game.story || PL.Dialogue.open) return;
      const k = e.key.toLowerCase();
      if (panel) {
        if ((panel === 'journal' && (k === 'i' || k === 'ш')) || (panel === 'map' && (k === 'm' || k === 'ь')) || k === 'escape') { e.preventDefault(); closePanel(false); }
        return;
      }
      if (PL.Game.paused && !el('screen-pause').classList.contains('hidden') && (k === 'escape' || k === 'p' || k === 'з')) {
        e.preventDefault();
        PL.Input.frameReset(); PL.UI.showScreen(null); PL.UI.showHud(true); PL.Game.story.refreshPlayer(); PL.Game.resume();
      }
    });
  }

  return {
    init, handle, renderMenu, leavePick, beginNew, get picking() { return picking; },
    onStoryStart, onStoryEnd, setTalk, updateTracker, openPause, openJournal, openMap, showDefeat, showEnding
  };
})();
