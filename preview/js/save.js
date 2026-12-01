// LocalStorage persistence: per-class progress (level/xp/stats/skills) + global stats & mode progress.
window.PL = window.PL || {};

PL.Save = (function () {
  const KEY = 'pixelLegendsSave_v1'; // the key stays the same across versions so old progress is found
  const VERSION = 2;                  // 2 = Pixel Legends 2.0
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

  function defaultData() {
    const classes = {};
    for (const id of PL.CLASS_LIST) classes[id] = defaultProfile();
    return {
      version: VERSION,
      lastClass: null,
      classes,
      global: {
        modeProgress: {
          survivalBestWave: 0,
          tournamentBestRound: 0,
          bossRushBestCleared: 0,
          duelsWon: 0,
          singleBattlesWon: 0,
          bossesDefeated: []
        },
        totals: { kills: 0, bossKills: 0, deaths: 0, runs: 0 }
      }
    };
  }

  function backup(suffix, raw) {
    try { if (raw && !localStorage.getItem(KEY + suffix)) localStorage.setItem(KEY + suffix, raw); } catch (e) { /* ignore */ }
  }

  // Skill nodes that no longer exist in a class tree are dropped and their points refunded.
  function sanitizeSkills(id, prof) {
    const tree = (PL.CLASSES[id] && PL.CLASSES[id].skillTree) || [];
    const seen = new Set();
    const kept = [];
    for (const nodeId of prof.skills || []) {
      const node = tree.find(n => n.id === nodeId);
      if (node && !seen.has(nodeId)) { kept.push(nodeId); seen.add(nodeId); }
      else if (!node) prof.unspentSkillPoints += 1;
    }
    prof.skills = kept;
  }

  function load() {
    if (data) return data;
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    try {
      data = raw ? JSON.parse(raw) : defaultData();
    } catch (e) {
      backup('_corrupt', raw);      // never silently overwrite an unreadable save
      data = defaultData();
    }
    const oldVersion = data.version || 1;
    if (raw && oldVersion < VERSION) backup('_backup_v' + oldVersion, raw); // keep a copy of the pre-2.0 save
    data = PL.U.mergeDefaults(data, defaultData());
    for (const id of PL.CLASS_LIST) {
      data.classes[id] = PL.U.mergeDefaults(data.classes[id] || {}, defaultProfile());
      sanitizeSkills(id, data.classes[id]);
    }
    if (oldVersion < VERSION) { data.version = VERSION; persist(); }
    return data;
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
  }

  function getClassProfile(classId) { load(); return data.classes[classId]; }
  function setClassProfile(classId, profile) { load(); data.classes[classId] = profile; persist(); }
  function touchClassProfile(classId) { load(); persist(); }
  function getGlobal() { load(); return data.global; }
  function setGlobal(partial) { load(); Object.assign(data.global, partial); persist(); }
  function setLastClass(classId) { load(); data.lastClass = classId; persist(); }
  function getLastClass() { load(); return data.lastClass; }

  function wipe() {
    data = defaultData();
    persist();
  }

  return { load, persist, getClassProfile, setClassProfile, touchClassProfile, getGlobal, setGlobal, setLastClass, getLastClass, wipe, KEY };
})();
