// Story campaign save (2.1). Lives under its OWN key, completely separate from the regular modes' save:
// the campaign has its own hero, its own class progress (every class starts at level 1) and its own world state.
// The regular save ('pixelLegendsSave_v1') is never read or written from here.
window.PL = window.PL || {};

PL.StorySave = (function () {
  const KEY = 'pixelLegendsStory_v1';
  const VERSION = 1;
  let data = null;

  function defaultProfile() {
    return {
      level: 1, xp: 0,
      points: { str: 0, vit: 0, def: 0, spd: 0, crit: 0 },
      unspentStatPoints: 0, unspentSkillPoints: 0,
      skills: [],
      stats: { kills: 0, deaths: 0, damageDealt: 0, damageTaken: 0 }
    };
  }

  function fresh(name, classId) {
    const classes = {};
    for (const id of PL.CLASS_LIST) classes[id] = defaultProfile();
    return {
      version: VERSION,
      hero: { name: name || 'Путник', classId },
      classes,
      chapter: 0,                         // index into PL.StoryData.CHAPTERS
      location: { id: 'road', x: 140 },   // where the hero stands
      checkpoint: { id: 'road', x: 140 }, // where the hero comes back after a defeat
      regions: ['road'],                  // regions open on the world map
      quests: {},                         // id -> { state: 'active'|'done', progress: { ... } }
      items: { keepsakes: [], quest: {} },// keepsake ids; quest item id -> count
      flags: {},                          // one-off story flags (scenes seen, encounters cleared, ...)
      decisions: {},                      // diaryTo, spareVale, understandVale, riftChoice
      secrets: { diaryPages: [], caches: [], rikAsked: [] },
      endings: [],                        // ending ids already seen
      playTime: 0
    };
  }

  function exists() {
    try { return !!localStorage.getItem(KEY); } catch (e) { return false; }
  }

  function load() {
    if (data) return data;
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) return null;
    try { data = JSON.parse(raw); } catch (e) {
      try { if (!localStorage.getItem(KEY + '_corrupt')) localStorage.setItem(KEY + '_corrupt', raw); } catch (e2) { /* ignore */ }
      data = null;
      return null;
    }
    // fill anything a newer version added, and any class added later
    const def = fresh(data.hero && data.hero.name, data.hero && data.hero.classId);
    data = PL.U.mergeDefaults(data, def);
    for (const id of PL.CLASS_LIST) data.classes[id] = PL.U.mergeDefaults(data.classes[id] || {}, defaultProfile());
    if (!PL.CLASSES[data.hero.classId]) data.hero.classId = PL.CLASS_LIST[0];
    return data;
  }

  function persist() {
    if (!data) return;
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
  }

  function startNew(name, classId) {
    const old = data || load();
    data = fresh((name || '').trim().slice(0, 16) || 'Путник', classId);
    if (old && Array.isArray(old.endings)) data.endings = old.endings.slice(); // endings already seen stay open
    persist();
    return data;
  }

  function erase() {
    data = null;
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  }

  return {
    KEY, exists, load, persist, startNew, erase,
    get data() { return data || load(); },
    getClassProfile(id) { const d = load(); return d ? d.classes[id] : null; },
    setClassProfile(id, profile) { const d = load(); if (d) { d.classes[id] = profile; persist(); } }
  };
})();

// Where class progress comes from. Regular modes use the main save; while the campaign is running its own
// profiles are used, so the campaign can never change regular-mode levels (and vice versa).
PL.Profiles = {
  story: false,
  get(id) { return this.story ? PL.StorySave.getClassProfile(id) : PL.Save.getClassProfile(id); },
  set(id, p) { if (this.story) PL.StorySave.setClassProfile(id, p); else PL.Save.setClassProfile(id, p); }
};
