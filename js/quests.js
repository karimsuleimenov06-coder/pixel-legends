// Story quests (2.1): main and side quests with objectives, rewards and keepsakes.
// Definitions live in PL.StoryData.QUESTS; progress lives in the story save.
// Objective kinds: talk (an NPC), flag (a story event: encounter cleared, boss beaten, place reached),
// item (collect N quest items), cache (find hidden caches), deliver (bring an item back to an NPC).
window.PL = window.PL || {};

PL.Quests = (function () {
  const D = () => PL.StorySave.data;
  const def = (id) => PL.StoryData.QUESTS[id];

  function state(id) { const d = D(); return d && d.quests[id]; }
  function isActive(id) { const s = state(id); return !!s && s.state === 'active'; }
  function isDone(id) { const s = state(id); return !!s && s.state === 'done'; }
  function known(id) { return !!state(id); }

  function start(id) {
    const d = D();
    if (!d || d.quests[id]) return false;
    d.quests[id] = { state: 'active', progress: {} };
    PL.StorySave.persist();
    const q = def(id);
    PL.UI.showToast((q.type === 'main' ? 'Основное задание: ' : 'Задание: ') + q.title);
    PL.Audio.sfx.pickup();
    refresh();
    return true;
  }

  function objectiveValue(id, o) {
    const d = D(), p = (state(id) || {}).progress || {};
    switch (o.kind) {
      case 'talk': case 'flag': return p[o.id] ? 1 : (o.kind === 'flag' && d.flags[o.target] ? 1 : 0);
      case 'item': return Math.min(o.count, d.items.quest[o.target] || 0);
      case 'cache': return Math.min(o.count, d.secrets.caches.length);
      case 'deliver': return p[o.id] ? 1 : 0;
      default: return 0;
    }
  }
  function objectiveDone(id, o) { return objectiveValue(id, o) >= (o.count || 1); }

  // Objectives are done in order: the first unfinished one is the current goal.
  function current(id) {
    const q = def(id);
    return q.objectives.find(o => !objectiveDone(id, o)) || null;
  }
  function readyToTurnIn(id) {
    if (!isActive(id)) return false;
    const q = def(id);
    return q.objectives.every(o => objectiveDone(id, o) || (o.kind === 'deliver' && o === q.objectives[q.objectives.length - 1] && q.objectives.slice(0, -1).every(x => objectiveDone(id, x))));
  }

  function mark(id, objectiveId) {
    const s = state(id);
    if (!s || s.state !== 'active') return;
    s.progress[objectiveId] = 1;
    PL.StorySave.persist();
    checkAuto(id);
    refresh();
  }

  // Story events from the world: talking, flags, picking up quest items, finding caches.
  function notify(ev) {
    const d = D();
    if (!d) return;
    for (const id in d.quests) {
      if (d.quests[id].state !== 'active') continue;
      const q = def(id);
      for (const o of q.objectives) {
        if (ev.kind === 'talk' && o.kind === 'talk' && o.target === ev.target && !objectiveDone(id, o)) d.quests[id].progress[o.id] = 1;
      }
      checkAuto(id);
    }
    PL.StorySave.persist();
    refresh();
  }

  // Quests without a giver to return to finish as soon as all objectives are done.
  function checkAuto(id) {
    const q = def(id);
    if (!isActive(id) || q.turnIn) return;
    if (q.objectives.every(o => objectiveDone(id, o))) complete(id);
  }

  function complete(id) {
    const d = D(), q = def(id);
    if (!d || isDone(id)) return;
    if (!d.quests[id]) d.quests[id] = { state: 'active', progress: {} };
    d.quests[id].state = 'done';
    for (const o of q.objectives) if (o.kind === 'item' && o.consume) d.items.quest[o.target] = Math.max(0, (d.items.quest[o.target] || 0) - o.count);
    grant(q.rewards || {}, q.title);
    PL.StorySave.persist();
    if (q.onComplete) q.onComplete();
    refresh();
  }

  function grant(r, title) {
    const d = D(), cls = d.hero.classId, prof = d.classes[cls];
    const parts = [];
    if (r.xp) {
      const xp = Math.round(r.xp * PL.StoryBonuses.xpMult());
      const res = PL.Progression.applyXP(prof, xp);
      parts.push(`+${xp} опыта`);
      if (res.leveledUp) PL.UI.showLevelUp(res.newLevel);
    }
    if (r.statPoints) { prof.unspentStatPoints += r.statPoints; parts.push(`+${r.statPoints} очк. характеристик`); }
    if (r.skillPoints) { prof.unspentSkillPoints += r.skillPoints; parts.push(`+${r.skillPoints} очк. навыков`); }
    if (r.keepsake) giveKeepsake(r.keepsake, true);
    PL.StorySave.persist();
    PL.UI.showToast(`Задание выполнено: ${title}` + (parts.length ? ` (${parts.join(', ')})` : ''));
    PL.Audio.sfx.levelUp();
    if (PL.Game.story) PL.Game.story.refreshPlayer();
  }

  function giveKeepsake(kid, quiet) {
    const d = D();
    if (d.items.keepsakes.includes(kid)) return;
    d.items.keepsakes.push(kid);
    const k = PL.StoryData.KEEPSAKES[kid];
    if (k && k.skillPoint) d.classes[d.hero.classId].unspentSkillPoints += 1; // a one-off point, given once
    PL.StorySave.persist();
    setTimeout(() => PL.UI.showToast('Памятный предмет: ' + (k ? k.name : kid)), quiet ? 1600 : 0);
  }

  function addItem(itemId, n) {
    const d = D();
    d.items.quest[itemId] = (d.items.quest[itemId] || 0) + (n || 1);
    PL.StorySave.persist();
    for (const id in d.quests) checkAuto(id);
    refresh();
  }

  // Short line for the HUD: the current goal of the most relevant active quest.
  function trackerText() {
    const d = D();
    if (!d) return '';
    const ids = Object.keys(d.quests).filter(isActive);
    ids.sort((a, b) => (def(a).type === 'main' ? 0 : 1) - (def(b).type === 'main' ? 0 : 1));
    for (const id of ids) {
      if (readyToTurnIn(id) && def(id).turnIn) return `${def(id).title}: вернуться к ${PL.StoryData.NPCS[def(id).turnIn].nameDat || PL.StoryData.NPCS[def(id).turnIn].name}`;
      const o = current(id);
      if (o) return `${def(id).title}: ${o.text}${o.count > 1 ? ` (${objectiveValue(id, o)}/${o.count})` : ''}`;
    }
    return '';
  }

  let listeners = [];
  function onChange(f) { listeners.push(f); }
  function refresh() { listeners.forEach(f => f()); }

  function checkAll() {
    const d = D();
    if (!d) return;
    for (const id in d.quests) checkAuto(id);
    refresh();
  }

  return { checkAll, start, isActive, isDone, known, current, readyToTurnIn, mark, notify, complete, addItem, giveKeepsake, trackerText, objectiveValue, objectiveDone, onChange, def };
})();

// Keepsake bonuses: small passive effects that only exist inside the campaign.
PL.StoryBonuses = {
  has(id) { const d = PL.StorySave.data; return !!(PL.Profiles.story && d && d.items.keepsakes.includes(id)); },
  sum(field) {
    const d = PL.StorySave.data;
    if (!PL.Profiles.story || !d) return 0;
    let v = 0;
    for (const id of d.items.keepsakes) { const k = PL.StoryData.KEEPSAKES[id]; if (k && k.bonus && k.bonus[field]) v += k.bonus[field]; }
    return v;
  },
  xpMult() { return 1 + this.sum('xp'); },
  healMult() { return 1 + this.sum('heal'); },
  // Applied to a freshly built player while in the campaign.
  apply(p) {
    const hp = this.sum('hp'), def = this.sum('def'), spd = this.sum('spd'), crit = this.sum('crit'), en = this.sum('energy'), regen = this.sum('regen'), ab = this.sum('ability');
    if (hp) { p.maxHp = Math.round(p.maxHp * (1 + hp)); p.hp = p.maxHp; }
    if (def) p.def *= 1 + def;
    if (spd) p.spd *= 1 + spd;
    if (crit) p.crit += crit * 100;
    if (en) { p.energyMax = Math.round(p.energyMax * (1 + en)); p.energy = p.energyMax; }
    if (regen) p.energyRegen *= 1 + regen;
    if (ab) { p.computed.abilityMods.q.dmgMult *= 1 + ab; p.computed.abilityMods.e.dmgMult *= 1 + ab; }
  }
};
