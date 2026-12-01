// Story campaign mode (2.1). Plugs into PL.Game like any other mode, but instead of one arena it walks the hero
// through separate locations: transitions with a fade, NPCs to talk to, objects to pick up, scripted scenes,
// fights that trigger at a spot, a checkpoint to come back to after a defeat. XP is granted per kill.
window.PL = window.PL || {};

// ---------------- small pixel props for interactables ----------------
PL.StoryArt = (function () {
  const cache = {};
  const make = (id, fn) => () => cache[id] || (cache[id] = fn());
  const B = (w, h) => new PL.Pixel.Buf(w, h);
  return {
    herb: make('herb', () => {
      const b = B(12, 12);
      for (const [x, h] of [[2, 7], [5, 10], [8, 8], [10, 5]]) { b.rect(x, 12 - h, 1, h, '#5a8a6a'); b.put(x - 1, 12 - h, '#cfe6e0'); b.put(x + 1, 12 - h + 1, '#cfe6e0'); b.put(x, 12 - h - 1, '#eef8f4'); }
      b.outline(-0.6); return b.toCanvas();
    }),
    parcel: make('parcel', () => {
      const b = B(18, 14);
      b.rect(1, 3, 16, 11, '#a8763a'); for (let x = 1; x < 17; x += 3) b.rect(x, 3, 1, 11, '#865a2a');
      b.rect(0, 2, 18, 2, '#c48c48'); b.rect(7, 0, 4, 3, '#6a4428'); b.rect(3, 7, 12, 1, '#c8a060');
      b.outline(-0.7); return b.toCanvas();
    }),
    cart: make('cart', () => {
      const b = B(46, 24);
      b.rect(2, 6, 40, 8, '#7a5434'); for (let x = 2; x < 42; x += 6) b.rect(x, 6, 1, 8, '#5a3a20');
      b.rect(0, 4, 44, 2, '#8a6440'); b.line(40, 10, 46, 16, '#6a4428', 2);
      for (const cx of [10, 32]) { for (let a = 0; a < 6.28; a += 0.3) b.put(Math.round(cx + Math.cos(a) * 5), Math.round(18 + Math.sin(a) * 5), '#4a3020'); b.rect(cx - 1, 17, 2, 2, '#4a3020'); }
      b.rect(26, 16, 12, 2, '#3a2a1a'); // broken wheel axle
      b.outline(-0.7); return b.toCanvas();
    }),
    runestone: make('runestone', () => {
      const b = B(18, 30);
      for (let y = 0; y < 30; y++) for (let x = 0; x < 18; x++) {
        const nx = (x - 9) / 9, ny = y < 8 ? (8 - y) / 8 : 0;
        if (nx * nx + ny * ny > 1) continue;
        b.put(x, y, nx < -0.3 ? '#9aa0a8' : nx > 0.5 ? '#6a6e78' : '#80868e');
      }
      for (const [x, y] of [[6, 8], [10, 9], [7, 13], [11, 14], [6, 18], [9, 19], [12, 22], [7, 24]]) { b.put(x, y, '#3a3e48'); b.put(x + 1, y, '#3a3e48'); b.put(x, y + 1, '#3a3e48'); }
      for (let x = 2; x < 16; x += 2) b.put(x, 28 - (x % 4), '#5a7a46');
      b.outline(-0.7); return b.toCanvas();
    }),
    stump: make('stump', () => {
      const b = B(22, 16);
      b.rect(3, 4, 16, 12, '#6a4a2e'); for (let x = 4; x < 19; x += 3) b.rect(x, 5, 1, 11, '#5a3c24');
      b.rect(2, 2, 18, 3, '#a88a64'); b.rect(6, 3, 10, 1, '#8a6a44'); b.rect(9, 7, 4, 4, '#2a1a10');
      b.rect(0, 14, 4, 2, '#6a4a2e'); b.rect(18, 14, 4, 2, '#6a4a2e'); b.put(4, 4, '#5a8a46'); b.put(16, 3, '#5a8a46');
      b.outline(-0.7); return b.toCanvas();
    }),
    sack: make('sack', () => {
      const b = B(26, 16);
      for (const [x0, h] of [[0, 12], [9, 15], [17, 11]]) for (let y = 16 - h; y < 16; y++) for (let x = x0; x < x0 + 9; x++) {
        const nx = (x - x0 - 4.5) / 4.5; if (nx * nx > 1 - (y === 16 - h ? 0.4 : 0)) continue;
        b.put(x, y, nx < -0.3 ? '#efe2c0' : nx > 0.4 ? '#b8a880' : '#d8c8a0');
      }
      b.outline(-0.7); return b.toCanvas();
    }),
    milestone: make('milestone', () => {
      const b = B(14, 22);
      b.rect(2, 4, 10, 18, '#8d929a'); b.rect(3, 2, 8, 2, '#9aa0a8'); b.rect(4, 8, 6, 1, '#4a4e58'); b.rect(4, 11, 4, 1, '#4a4e58'); b.rect(4, 14, 5, 1, '#4a4e58');
      b.outline(-0.7); return b.toCanvas();
    }),
    ore: make('ore', () => {
      const b = B(16, 10);
      for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) { const nx = (x - 8) / 8, ny = (y - 10) / 10; if (nx * nx + ny * ny > 1) continue; b.put(x, y, nx < -0.3 ? '#8a6a5a' : '#5e4a40'); }
      for (const [x, y] of [[5, 5], [9, 4], [11, 7], [6, 8]]) { b.put(x, y, '#ff7a2a'); b.put(x + 1, y, '#ffd04a'); }
      b.outline(-0.7); return b.toCanvas();
    }),
    lantern_off: make('lantern_off', () => {
      const b = B(12, 40);
      b.rect(5, 0, 2, 22, '#4a4e56'); b.rect(2, 22, 8, 2, '#3a3e46');
      b.rect(2, 24, 8, 10, '#5a4a3a'); b.rect(3, 25, 6, 8, '#2a2a30'); b.rect(2, 34, 8, 2, '#3a3e46');
      b.outline(-0.6); return b.toCanvas();
    }),
    lantern_on: make('lantern_on', () => {
      const b = B(12, 40);
      b.rect(5, 0, 2, 22, '#4a4e56'); b.rect(2, 22, 8, 2, '#3a3e46');
      b.rect(2, 24, 8, 10, '#5a4a3a'); b.rect(3, 25, 6, 8, '#ffd08a'); b.rect(5, 27, 2, 4, '#fff6c8'); b.rect(2, 34, 8, 2, '#3a3e46');
      b.outline(-0.6); return b.toCanvas();
    }),
    tomb: make('tomb', () => {
      const b = B(40, 16);
      b.rect(0, 4, 40, 12, '#6a6674'); b.rect(0, 4, 40, 2, '#8a8694'); b.rect(2, 0, 34, 5, '#7a7684'); b.rect(2, 0, 34, 1, '#9a96a4');
      b.rect(14, 8, 12, 1, '#3a3646'); b.rect(12, 11, 16, 1, '#3a3646');
      b.outline(-0.7); return b.toCanvas();
    }),
    helmet: make('helmet', () => {
      const b = B(14, 10);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 14; x++) { const nx = (x - 7) / 7, ny = (y - 8) / 8; if (nx * nx + ny * ny > 1) continue; b.put(x, y, nx < -0.3 ? '#c8ccd4' : '#8a8e98'); }
      b.rect(0, 8, 14, 2, '#6a6e78'); b.rect(9, 3, 2, 2, '#4a4e56');
      b.outline(-0.7); return b.toCanvas();
    }),
    clasp: make('clasp', () => {
      const b = B(8, 5);
      b.rect(0, 1, 8, 3, '#c8902a'); b.rect(1, 1, 6, 1, '#ffd870'); b.put(3, 2, '#6a4a10'); b.put(4, 2, '#6a4a10');
      b.outline(-0.6); return b.toCanvas();
    }),
    urn: make('urn', () => {
      const b = B(14, 20);
      for (let y = 0; y < 20; y++) { const w = y < 3 ? 4 : y < 6 ? 3 : Math.round(6 - Math.abs(y - 12) * 0.35); for (let x = 7 - w; x < 7 + w; x++) b.put(x, y, x < 6 ? '#8a7a6a' : '#6a5a4c'); }
      b.rect(3, 9, 8, 1, '#4a3e34');
      b.outline(-0.7); return b.toCanvas();
    }),
    tablets: make('tablets', () => {
      const b = B(30, 24);
      b.rect(0, 14, 30, 10, '#4a4654'); b.rect(0, 14, 30, 2, '#6a6674');
      for (const [x, h] of [[3, 12], [12, 14], [21, 11]]) { b.rect(x, 14 - h, 7, h, '#8a8694'); b.rect(x, 14 - h, 7, 1, '#aaa6b4'); for (let y = 16 - h; y < 13; y += 2) b.rect(x + 1, y, 5, 1, '#4a4654'); }
      b.outline(-0.7); return b.toCanvas();
    }),
    page: make('page', () => {
      const b = B(12, 6);
      b.rect(0, 1, 12, 5, '#e8e0c8'); b.rect(0, 1, 12, 1, '#fff8e8'); b.rect(2, 3, 8, 1, '#5a5a7a');
      b.outline(-0.6); return b.toCanvas();
    }),
    pepper: make('pepper', () => {
      const b = B(12, 12);
      b.rect(5, 4, 1, 8, '#4a7a4a'); b.rect(3, 8, 2, 1, '#4a7a4a'); b.rect(7, 6, 2, 1, '#4a7a4a');
      for (const [x, y] of [[2, 4], [8, 2], [5, 0]]) { b.rect(x, y, 2, 4, '#3a6ad0'); b.put(x, y, '#8ab0ff'); }
      b.outline(-0.6); return b.toCanvas();
    }),
    cage: make('cage', () => {
      const b = B(30, 36);
      b.rect(0, 0, 30, 3, '#a8843a'); b.rect(0, 33, 30, 3, '#a8843a');
      for (let x = 1; x < 30; x += 4) b.rect(x, 3, 1, 30, '#c8a050');
      b.rect(9, 18, 12, 12, '#1a0e28'); b.put(12, 22, '#d04aff'); b.put(17, 22, '#d04aff');
      b.outline(-0.7); return b.toCanvas();
    }),
    desk: make('desk', () => {
      const b = B(36, 20);
      b.rect(0, 6, 36, 3, '#6a4428'); b.rect(2, 9, 3, 11, '#5a3a22'); b.rect(31, 9, 3, 11, '#5a3a22');
      b.rect(4, 2, 10, 4, '#e8e0c8'); b.rect(16, 3, 8, 3, '#d8d0b8'); b.rect(26, 0, 4, 6, '#3a4a7a'); b.put(27, 0, '#e0b040');
      b.outline(-0.7); return b.toCanvas();
    }),
    lens: make('lens', () => {
      const b = B(7, 5);
      b.rect(1, 0, 5, 5, '#c8a040'); b.rect(2, 1, 3, 3, '#d8f0ff'); b.put(3, 1, '#ffffff'); b.put(4, 3, '#8aa0b0');
      b.outline(-0.6); return b.toCanvas();
    }),
    rec_crystal: make('rec_crystal', () => {
      const b = B(14, 26);
      b.rect(3, 18, 8, 8, '#a8843a'); b.rect(3, 18, 8, 2, '#e0c070');
      b.polygon([[7, 0], [11, 8], [9, 18], [5, 18], [3, 8]], '#4ab8e8'); b.polygon([[7, 0], [7, 18], [5, 18], [3, 8]], '#9ae4ff');
      b.outline(-0.6); return b.toCanvas();
    }),
    hawk: make('hawk', () => {
      const b = B(16, 52);
      b.rect(6, 12, 4, 40, '#9aa0a8'); b.rect(6, 12, 1, 40, '#c0c6ce'); b.rect(4, 10, 8, 3, '#b8c0cc');
      b.rect(5, 2, 7, 8, '#8a5a30'); b.rect(6, 3, 4, 3, '#c89a60'); b.rect(10, 1, 3, 3, '#6a4428'); b.put(12, 2, '#f0c040'); b.put(11, 1, '#1a1a1a');
      b.rect(3, 4, 3, 6, '#6a4428'); b.line(2, 5, 14, 8, '#d8d0c0', 1);
      b.outline(-0.6); return b.toCanvas();
    }),
    telescope: make('telescope', () => {
      const b = B(40, 46);
      b.line(8, 44, 20, 26, '#5a3a22', 2); b.line(32, 44, 20, 26, '#5a3a22', 2); b.line(20, 44, 20, 26, '#5a3a22', 2);
      b.line(6, 30, 36, 6, '#c8902a', 5); b.line(6, 29, 36, 5, '#ffd870', 1); b.rect(33, 2, 5, 7, '#a8742a');
      b.outline(-0.7); return b.toCanvas();
    }),
    stone_small: make('stone_small', () => {
      const b = B(16, 7);
      for (let y = 0; y < 7; y++) for (let x = 0; x < 16; x++) { const nx = (x - 8) / 8, ny = (y - 7) / 7; if (nx * nx + ny * ny > 1) continue; b.put(x, y, nx < -0.2 ? '#9aa0a8' : '#7a7e86'); }
      b.outline(-0.6); return b.toCanvas();
    }),
    bell: make('bell', () => {
      const b = B(26, 44);
      b.rect(2, 0, 22, 3, '#5a3a22'); b.rect(3, 3, 2, 41, '#5a3a22'); b.rect(21, 3, 2, 41, '#5a3a22');
      b.rect(12, 3, 2, 4, '#4a4e56');
      for (let y = 7; y < 24; y++) { const w = Math.round(3 + (y - 7) * 0.45); b.rect(13 - w, y, w * 2, 1, y < 10 ? '#e0b040' : '#c8902a'); b.put(13 - w, y, '#ffd870'); }
      b.rect(6, 24, 14, 2, '#a8742a'); b.rect(12, 26, 2, 3, '#6a4a10');
      b.outline(-0.7); return b.toCanvas();
    }),
    riftgate: make('riftgate', () => {
      const b = B(40, 80), r = PL.Pixel.rng(5);
      for (let y = 0; y < 80; y++) {
        const w = Math.round(Math.sin(y / 80 * Math.PI) * 16 + (r() - 0.5) * 3);
        for (let x = 20 - w; x < 20 + w; x++) { const e = Math.abs(x - 20) / Math.max(1, w); b.put(x, y, e > 0.8 ? '#5a2a8a' : e > 0.45 ? '#9a50e8' : e > 0.15 ? '#d8a8ff' : '#ffffff'); }
      }
      return b.toCanvas();
    }),
    door: make('door', () => {
      const b = B(20, 34);
      b.rect(0, 0, 20, 34, '#4a3020'); b.rect(2, 2, 16, 32, '#7a5434');
      for (let x = 4; x < 18; x += 4) b.rect(x, 2, 1, 32, '#6a462a');
      b.rect(14, 17, 2, 2, '#e0b040');
      b.outline(-0.7); return b.toCanvas();
    })
  };
})();

PL.StoryMode = class StoryMode {
  constructor() {
    this.isStory = true;
    this.busy = false;         // a scene, dialogue or transition is running
    this.waits = [];
    this.fadeV = 0; this.fadeAnim = null;
    this.flashV = 0;
    this.banner = null;
    this.encounter = null;
    this.deathT = 0;
    this.target = null;        // what the hero would interact with right now
    this.scenes = this.makeScenes();
    // scenes of later chapters live in the data files and receive the mode as their argument
    for (const k in PL.StoryData.SCENES || {}) this.scenes[k] = () => PL.StoryData.SCENES[k](this);
    this.pendingAfter = null;
  }

  get d() { return PL.StorySave.data; }
  flag(f) { return !!this.d.flags[f]; }
  set(f) { this.d.flags[f] = 1; PL.StorySave.persist(); PL.Quests.checkAll(); }
  chapter() { return this.d.chapter; }

  // ---------------- mode interface ----------------
  init(game) {
    this.game = game;
    PL.Profiles.story = true;
    const d = this.d;
    if (!d.quests.m_prologue) d.quests.m_prologue = { state: 'active', progress: {} };
    const loc = PL.StoryData.LOCATIONS[d.location.id] ? d.location : { id: 'road', x: 140 };
    this.load(loc.id, loc.x, true);
    game.spawnPlayerAt(this.spawnX);
    PL.World.camera.x = PL.U.clamp(this.spawnX - PL.VIEW_W / 2, 0, Math.max(0, PL.World.width - PL.VIEW_W));
    this.fadeV = 1; this.fadeTo(0, 0.6);
    if (PL.StoryUI) PL.StoryUI.onStoryStart(this);
  }

  decoratePlayer(p) { PL.StoryBonuses.apply(p); p.hideNameTag = true; } // the hero's name is in the dialogue box and journal; no tag over NPCs

  getHudInfo() { return this.loc ? this.loc.name : ''; }

  onEnemyDefeated(e) {
    const d = this.d, prof = d.classes[d.hero.classId];
    const xp = Math.round((e.xp || 0) * PL.StoryBonuses.xpMult());
    const res = PL.Progression.applyXP(prof, xp);
    prof.stats.kills++;
    PL.Particles.spawnFloatText(e.x, e.y - e.h - 6, `+${xp} опыта`, '#9affb0', false);
    PL.StorySave.persist();
    if (res.leveledUp) { PL.UI.showLevelUp(res.newLevel); this.refreshPlayer(true); }
  }

  onAllEnemiesCleared() {
    const enc = this.encounter;
    if (!enc) return;
    this.encounter = null;
    this.d.flags['enc_' + enc.id] = 1;
    if (enc.boss) {
      const bd = PL.StoryData.BOSSES[enc.boss];
      this.d.flags['boss_' + enc.boss] = 1;
      if (enc.boss === 'pack_leader') this.d.flags.pack_leader = 1;
      if (bd.keepsake) PL.Quests.giveKeepsake(bd.keepsake);
      PL.UI.showToast(`${bd.def.name}: победа!`);
    } else PL.UI.showToast('Путь свободен');
    if (enc.after && this.scenes[enc.after]) this.pendingAfter = { name: enc.after, t: 1.2 };
    this.d.checkpoint = { id: this.locId, x: Math.round(this.game.player.x) };
    PL.StorySave.persist();
    PL.Quests.checkAll();
    PL.Audio.setMusicIntensity(1);
    this.game.setEnemyFocus(null);
  }

  onPlayerDefeated() {
    this.deathT = 1.5;
    this.d.classes[this.d.hero.classId].stats.deaths++;
    PL.StorySave.persist();
  }

  onFrozenUpdate() { /* dialogues hold the world still */ }

  onUpdate(dt, game) {
    const d = this.d, p = game.player;
    d.playTime += dt;
    for (let i = this.waits.length - 1; i >= 0; i--) { const w = this.waits[i]; w.t -= dt; if (w.t <= 0) { this.waits.splice(i, 1); w.res(); } }
    if (this.fadeAnim) {
      const f = this.fadeAnim; f.t += dt;
      const u = Math.min(1, f.t / f.dur);
      this.fadeV = f.from + (f.to - f.from) * u;
      if (u >= 1) { this.fadeAnim = null; f.res(); }
    }
    if (this.flashV > 0) this.flashV = Math.max(0, this.flashV - dt * 2.5);
    if (this.banner) { this.banner.t += dt; if (this.banner.t > 3) this.banner = null; }
    for (const n of this.npcs) n.update(dt, p);

    if (this.deathT > 0) {
      this.deathT -= dt;
      if (this.deathT <= 0) { PL.Game.pause(); PL.StoryUI.showDefeat(); }
      return;
    }
    if (!p.alive) return;

    this.target = this.busy ? null : this.findTarget(p);
    PL.Input.interactNear = !!this.target;
    if (PL.StoryUI) PL.StoryUI.setTalk(this.target ? this.target.label : null);
    // a yielding boss leaves the fight: no death burst, the encounter simply ends
    if (this.encounter && this.encounter.yieldAt) {
      const b = game.enemies.find(e => e.isBoss && e.alive);
      if (b && (b._yield || b.hp <= b.maxHp * this.encounter.yieldAt)) {
        this.valeYieldX = b.x;
        this.onEnemyDefeated(b); // the experience still counts
        PL.Particles.spawnBurst(b.x, b.y - b.h * 0.5, '#6ad9ff', 24, 160);
        game.enemies = [];
        PL.Projectiles.clear(); PL.Hazards.clear();
        this.onAllEnemiesCleared();
      }
    }
    if (this.busy) return;
    if (this.pendingAfter) {
      this.pendingAfter.t -= dt;
      if (this.pendingAfter.t <= 0) { const n = this.pendingAfter.name; this.pendingAfter = null; this.run(() => this.scenes[n]()); }
      return;
    }

    if (PL.Input.keyJustPressed('pause')) { PL.StoryUI.openPause(); return; }
    if (PL.Input.keyJustPressed('journal')) { PL.StoryUI.openJournal(false); return; }
    if (PL.Input.keyJustPressed('map')) { PL.StoryUI.openMap(false); return; }

    // scripted triggers (once per story)
    for (const t of this.loc.triggers || []) {
      if (this.flag('trg_' + t.id) || p.x < t.at) continue;
      // the scene counts as seen only once it has played to the end: quitting midway replays it next time
      this.run(async () => { await t.run(this); this.d.flags['trg_' + t.id] = 1; PL.StorySave.persist(); });
      return;
    }
    // fights that start at a spot
    if (!this.encounter) {
      for (const enc of this.loc.encounters || []) {
        if (this.flag('enc_' + enc.id) || p.x < enc.at || (enc.cond && !enc.cond(this))) continue;
        this.startEncounter(enc);
        return;
      }
    }
    if (this.target && PL.Input.actionJustPressed('interact')) { this.interact(this.target); return; }

    // leaving the location through its left/right edge
    const axis = PL.Input.getMoveAxis();
    const edge = axis < 0 && p.x <= p.w / 2 + 2 ? 'left' : axis > 0 && p.x >= PL.World.width - p.w / 2 - 2 ? 'right' : null;
    if (edge) {
      const ex = (this.loc.exits || {})[edge];
      if (!ex) return;
      if (this.encounter) { this.hint('Сначала разберись с врагами!'); return; }
      if (ex.blocked) { this.hint(ex.blocked); return; }
      if (ex.cond && !ex.cond(this)) { this.hint(ex.closed || 'Туда пока не пройти.'); return; }
      this.run(() => this.goTo(ex.to, ex.x));
    }
  }

  hint(text) {
    if (this._hintAt && performance.now() - this._hintAt < 2500) return;
    this._hintAt = performance.now();
    PL.UI.showToast(text);
  }

  dispose() {
    const d = this.d;
    if (d && this.game && this.game.player) {
      const p = this.game.player;
      d.location = (this.encounter || !p.alive || this.busy) ? Object.assign({}, d.checkpoint) : { id: this.locId, x: Math.round(p.x) };
      PL.StorySave.persist();
    }
    PL.Input.blocked = false;
    PL.Input.interactNear = false;
    PL.Profiles.story = false;
    if (PL.StoryUI) PL.StoryUI.onStoryEnd();
  }

  // ---------------- locations ----------------
  load(id, x, first) {
    const L = PL.StoryData.LOCATIONS[id], d = this.d;
    this.loc = L; this.locId = id;
    PL.World.setArena(L.theme, L.width, L.opts);
    this.spawnX = PL.U.clamp(x, 30, L.width - 30);
    if (!first) {
      this.game.enemies = [];
      PL.Particles.clear(); PL.Projectiles.clear(); PL.Hazards.clear(); PL.Pickups.clear(); PL.Allies.clear();
      this.game.repositionPlayer(this.spawnX);
      PL.World.camera.x = PL.U.clamp(this.spawnX - PL.VIEW_W / 2, 0, Math.max(0, L.width - PL.VIEW_W));
      this.game.setEnemyFocus(null);
    }
    this.encounter = null;
    this.npcs = (L.npcs || []).filter(n => !n.cond || n.cond(this)).map(n => new PL.NPC(n.id, n.x, { facing: n.facing }));
    this.objects = (L.objects || []).map(o => new PL.Interactable(o));
    d.location = { id, x: Math.round(this.spawnX) };
    d.checkpoint = { id, x: Math.round(this.spawnX) };
    if (L.region && !d.regions.includes(L.region)) d.regions.push(L.region);
    PL.StorySave.persist();
    this.banner = { text: L.name, t: 0 };
    PL.Audio.setMusicIntensity(1);
  }

  refreshNpcs() {
    const keep = new Map(this.npcs.map(n => [n.id, n]));
    this.npcs = (this.loc.npcs || []).filter(n => !n.cond || n.cond(this)).map(n => keep.get(n.id) || new PL.NPC(n.id, n.x, { facing: n.facing }));
  }

  async goTo(id, x) {
    PL.Input.blocked = true;
    await this.fadeTo(1, 0.3);
    this.load(id, x, false);
    await this.wait(0.05);
    await this.fadeTo(0, 0.35);
    if (!this.busy) PL.Input.blocked = false;
  }

  // ---------------- encounters ----------------
  startEncounter(enc) {
    const spawn = () => {
      const mult = enc.mult || { hp: 0.85, dmg: 0.8 }; // one hero alone against a group
      if (enc.boss) {
        const bd = PL.StoryData.BOSSES[enc.boss];
        const b = PL.createBoss(bd.def, enc.bossX, bd.mult);
        if (enc.hideNpc) { const n = this.npc(enc.hideNpc); if (n) n.visible = false; }
        if (enc.yieldAt) {
          // a boss that yields instead of shattering (Vale): damage can't take it below the threshold
          const floor = b.maxHp * enc.yieldAt, orig = b.takeBossDamage.bind(b);
          b.takeBossDamage = (amount, opts) => {
            if (b.hp - amount <= floor) { amount = Math.max(0, b.hp - floor - 0.5); b._yield = true; }
            return orig(amount, opts);
          };
        }
        this.game.enemies = [b];
        this.game.setEnemyFocus(b);
        this.game.announceBoss(b.name);
      } else {
        this.game.enemies = enc.foes.map(([fid, fx]) => PL.createEnemy(PL.StoryData.foe(fid), fx, mult));
        // walkers come out of the fog/dark on the ground (no drop from the sky); flyers keep their own height
        for (const e of this.game.enemies) { if (!e.cfg.flies) { e.y = PL.World.groundY; e.onGround = true; } PL.Particles.spawnDust(e.x, PL.World.groundY, 1); }
        PL.UI.showToast(enc.title || 'Враги!');
        PL.Audio.setMusicIntensity(2);
      }
    };
    this.encounter = enc;
    if (enc.scene) this.run(async () => { await this.scenes[enc.scene](); spawn(); });
    else spawn();
  }

  // ---------------- interaction ----------------
  findTarget(p) {
    let best = null, bd = 1e9;
    for (const n of this.npcs) {
      if (!n.visible || n.target != null) continue;
      const dx = Math.abs(n.x - p.x);
      if (dx < 34 && dx < bd) { bd = dx; best = { kind: 'npc', npc: n, label: 'Говорить', x: n.x, top: n.h + 16 }; }
    }
    for (const o of this.objects) {
      if (!o.action || (o.cond && !o.cond(this))) continue;
      const dx = Math.abs(o.x - p.x);
      if (dx < 28 && dx < bd) { bd = dx; best = { kind: 'obj', obj: o, label: o.label || 'Осмотреть', x: o.x, top: o.door ? 44 : 30 }; }
    }
    return best;
  }

  interact(t) {
    if (t.kind === 'npc') this.run(() => this.talk(t.npc));
    else this.run(() => t.obj.action(this));
  }

  async talk(npc) {
    PL.Quests.notify({ kind: 'talk', target: npc.id });
    const f = PL.StoryData.DIALOGUES[npc.id];
    if (f) await this.say(f(this));
    this.refreshNpcs();
  }

  npcMarker(id) {
    const d = this.d;
    for (const qid in d.quests) {
      const q = PL.StoryData.QUESTS[qid];
      if (!q || d.quests[qid].state !== 'active') continue;
      if (q.turnIn === id && PL.Quests.readyToTurnIn(qid)) return '?';
      if (q.objectives.some(o => o.kind === 'talk' && o.target === id && !PL.Quests.objectiveDone(qid, o))) return '!';
    }
    const offers = { mirra: 's_herbs', ilva: 's_legends', danika: 's_mill', oggi: 's_parcel', tim: 's_caches' };
    if (offers[id] && !PL.Quests.known(offers[id]) && this.flag('trg_brod_intro')) return '!';
    return null;
  }

  // ---------------- actions used by locations and dialogues ----------------
  rest(text) {
    const p = this.game.player;
    p.hp = p.maxHp; p.energy = p.energyMax;
    this.d.checkpoint = { id: this.locId, x: Math.round(p.x) };
    this.d.location = Object.assign({}, this.d.checkpoint);
    PL.StorySave.persist();
    PL.Particles.spawnBurst(p.x, p.y - 20, '#9affb0', 14, 120);
    PL.Audio.sfx.pickup();
    PL.UI.showToast((text || 'Силы восстановлены.') + ' Игра сохранена.');
  }

  pickItem(objId, item, name) {
    this.d.flags['got_' + objId] = 1;
    PL.Quests.addItem(item, 1);
    const o = this.objects.find(x => x.id === objId);
    if (o) PL.Particles.spawnBurst(o.x, o.y - 8, '#fff6c8', 10, 90);
    PL.Audio.sfx.pickup();
    const q = Object.values(PL.StoryData.QUESTS).find(q => q.objectives.some(ob => ob.kind === 'item' && ob.target === item));
    const ob = q && q.objectives.find(ob => ob.target === item);
    PL.UI.showToast(`Найдено: ${name}` + (ob && ob.count > 1 ? ` (${Math.min(ob.count, this.d.items.quest[item] || 0)}/${ob.count})` : ''));
  }

  async findCache(id, text) {
    const s = this.d.secrets;
    if (!s.caches.includes(id)) s.caches.push(id);
    PL.StorySave.persist();
    PL.Audio.sfx.pickup();
    await this.say([PL.StoryData.N(text)]);
    PL.UI.showToast(`Тайник Тима: ${s.caches.length}/5`);
    PL.Quests.checkAll();
  }

  async readStone(id, text) {
    const N = PL.StoryData.N;
    const lines = [N(text || 'Старый камень, наполовину ушедший в землю. На нём выбиты знаки: круг, трещина через него и семь точек вокруг.')];
    if (PL.Quests.isActive('s_legends')) {
      lines.push(N('Ты аккуратно переписываешь знаки угольком на бумагу Илвы.'));
      await this.say(lines);
      this.d.flags['got_' + id] = 1;
      PL.Quests.addItem('legend_stone', 1);
      PL.UI.showToast(`Древняя надпись: ${this.d.items.quest.legend_stone || 0}/3`);
    } else {
      lines.push(N('Прочесть их не получается. Может, в деревне найдётся тот, кто в этом разбирается.'));
      await this.say(lines);
    }
  }

  async lightLantern(id) {
    const N = PL.StoryData.N;
    if (!PL.Quests.isActive('s_lanterns')) { await this.say([N('Старый шахтёрский фонарь на крюке. Масло есть, огня нет. Зачем его зажигать — пока непонятно.')]); return; }
    this.d.flags['lit_' + id] = 1;
    PL.Quests.addItem('lantern', 1);
    const o = this.objects.find(x => x.id === id);
    if (o) PL.Particles.spawnBurst(o.x, o.y - 30, '#ffd08a', 12, 80);
    PL.Audio.sfx.magic();
    PL.UI.showToast(`Сигнальный фонарь: ${Math.min(3, this.d.items.quest.lantern || 0)}/3`);
  }

  ringBell(id) {
    this.d.flags['rang_' + id] = 1;
    PL.StorySave.persist();
    PL.Audio.sfx.levelUp();
    PL.World.camera.shake(4, 0.3);
    const o = this.objects.find(x => x.id === id);
    if (o) PL.Particles.spawnBurst(o.x, o.y - 30, '#ffe9a0', 16, 120);
    if (PL.Quests.isActive('s_bells')) { PL.Quests.addItem('bell', 1); PL.UI.showToast(`Колокол: ${Math.min(3, this.d.items.quest.bell || 0)}/3`); }
    else PL.UI.showToast('Колокол гудит под сводами Собора');
  }

  // Ending: a slow fade, the epilogue over black, then the ending card. The story stays at the Rift afterwards,
  // so other endings can be chosen from the same save.
  async playEnding(id) {
    const d = this.d, E = PL.StoryData.ENDINGS.find(e => e.id === id);
    await this.fadeTo(1, 1.2);
    PL.Audio.setMusicIntensity(1);
    await this.say(PL.StoryData.ENDING_TEXT[id]);
    const isNew = !d.endings.includes(id);
    if (isNew) d.endings.push(id);
    d.flags.ending_chosen = 1;
    d.lastEnding = id;
    d.checkpoint = { id: 'source_rift', x: 560 };
    d.location = { id: 'source_rift', x: 560 };
    PL.StorySave.persist();
    PL.Quests.checkAll();
    PL.StoryUI.showEnding(E, isNew);
  }

  async readTomb() {
    const N = PL.StoryData.N;
    await this.say([N('Каменное надгробие, на нём высечено: «ИВАР ИЗ КРАСНОГО ПЕРЕВАЛА. ДЕРЖАЛ СТРОЙ ДО КОНЦА».'),
      N(PL.Quests.isActive('s_comrade') && !this.flag('got_ivar_helmet') ? 'Крышка сдвинута. Рядом на полу валяется помятый солдатский шлем.' : 'Плита лежит ровно. Кто-то поправил её — бережно, как поправляют одеяло.')]);
  }

  async readDiary(pid) {
    const s = this.d.secrets, page = PL.StoryData.DIARY[pid];
    if (!s.diaryPages.includes(pid)) s.diaryPages.push(pid);
    PL.StorySave.persist();
    PL.Audio.sfx.pickup();
    await this.say([PL.StoryData.N(`Листок, исписанный аккуратным почерком картографа. «${page.title}».`)].concat(page.text.map(t => ({ who: 'vale', text: t }))));
    PL.UI.showToast(`Страница дневника Вэйла: ${s.diaryPages.length}/${PL.StoryData.DIARY_TOTAL}`);
  }

  switchClass(id) {
    const d = this.d;
    d.hero.classId = id;
    PL.StorySave.persist();
    const p = this.game.rebuildPlayer(id);
    p.hp = p.maxHp; p.energy = p.energyMax;
    PL.Particles.spawnBurst(p.x, p.y - 20, '#ffd84a', 18, 140);
    PL.Audio.sfx.levelUp();
    PL.UI.showToast(`Класс сменён: ${PL.CLASSES[id].name}, ур. ${d.classes[id].level}`);
  }

  // Rebuilds the hero from the save (level-ups, keepsakes, spent points). full = also restore health.
  refreshPlayer(full) {
    if (!this.game || !this.game.player) return;
    const p = this.game.rebuildPlayer(this.d.hero.classId);
    if (full) { p.hp = p.maxHp; p.energy = p.energyMax; }
  }

  respawn() {
    const cp = this.d.checkpoint;
    this.deathT = 0;
    this.busy = false;
    PL.Input.blocked = false;
    this.game.resetDefeat();
    this.load(cp.id, cp.x, false);
    const p = this.game.rebuildPlayer(this.d.hero.classId);
    p.alive = true; p.state = 'idle'; p.hp = p.maxHp; p.energy = p.energyMax;
    p.x = this.spawnX; p.y = PL.World.groundY; p.vx = 0; p.vy = 0;
    this.fadeV = 1; this.fadeTo(0, 0.5);
  }

  // ---------------- scene helpers ----------------
  async run(fn) {
    if (this.busy) return;
    this.busy = true;
    PL.Input.blocked = true;
    try { await fn(); } catch (e) { console.error(e); } finally {
      this.busy = false;
      PL.Input.blocked = false;
      this.refreshNpcs();
    }
  }
  say(lines) { return PL.Dialogue.play(lines); }
  wait(sec) { return new Promise(res => this.waits.push({ t: sec, res })); }
  fadeTo(v, dur) {
    if (this.fadeAnim) this.fadeAnim.res();
    return new Promise(res => { this.fadeAnim = { from: this.fadeV, to: v, t: 0, dur: Math.max(0.01, dur), res }; });
  }
  npc(id) { return this.npcs.find(n => n.id === id); }

  makeScenes() {
    const S = this, D = PL.StoryData, H = D.H, N = D.N, R = D.R, m = D.say('mirra');
    return {
      async roadIntro() {
        await S.wait(0.9);
        await S.say([
          N('Осенний вечер. Лесная дорога домой — сотни раз пройденная, каждый поворот знаком.'),
          N('Но сегодня небо темнеет слишком быстро. Ветер гнёт деревья, где-то вдали ворчит гром.'),
          H('Нужно успеть до грозы. Ещё немного — и будет мост, а за ним дом.')
        ]);
        PL.UI.showToast(PL.Input.isTouchDevice() ? 'Джойстик — идти, ↑ — прыжок' : 'A/D или ←/→ — идти, Пробел — прыжок');
      },
      async storm() {
        PL.Outdoor.lightning(PL.World); S.flashV = 1; PL.Audio.sfx.explosion(); PL.World.camera.shake(10, 0.5);
        await S.wait(0.6);
        await S.say([H('Ближе... Слишком близко!')]);
        PL.Outdoor.lightning(PL.World); S.flashV = 1.4; PL.Audio.sfx.explosion(); PL.World.camera.shake(18, 0.8);
        await S.wait(0.3);
        await S.fadeTo(1, 0.25);
        await S.say([N('Вспышка. Грохот. Земля уходит из-под ног...'), N('...и наступает тишина.')]);
        await S.wait(0.8);
        S.load('glade', 230, false);
        await S.wait(0.6);
        await S.fadeTo(0, 1.6);
      },
      async wake() {
        await S.say([N('Треск костра. Запах дыма и мокрой хвои. Вокруг — туман, такой густой, что деревья в нём кажутся призраками.')]);
        S.d.flags.woke_at_fire = 1; S.d.chapter = Math.max(S.d.chapter, 1);
        PL.Quests.checkAll();
        const ask = () => { if (!S.d.secrets.rikAsked.includes('glade')) S.d.secrets.rikAsked.push('glade'); PL.StorySave.persist(); };
        await S.say([
          R('Тише, тише. Не вскакивай так резко — голова закружится.'),
          R('О, глаза открыты. Значит, живой. А я уж думал, придётся тащить тебя до деревни на себе.'),
          R('Меня зовут Рик. Просто Рик. Хожу по дорогам, собираю истории и чужие сапоги... шучу. Только истории.'),
          R('Ты лежал у самой кромки тумана, под проливным дождём. Ну, или лежала. Я в темноте не разглядел.'),
          H('Где я? Это не мой лес...'),
          R('Это Порубежье. Туманный лес, если точнее. А тебя как звать?'),
          H('{hero}.'),
          R('{hero}... Странное имя для здешних мест. Значит, ты оттуда. Из-за тумана.'),
          {
            who: 'rik', text: 'Спрашивай, если хочешь. Я сегодня добрый.', repeat: true, again: 'Ещё вопросы?',
            choices: [
              { text: '«Оттуда»? О чём ты?', once: true, next: [R('Иногда люди приходят из ниоткуда. В грозу, в туман. Говорят, где-то есть Разлом — трещина между мирами.'), R('Но это сказки старой Илвы, не мои. Я в сказки не верю. Почти.')] },
              { text: 'Как мне вернуться домой?', once: true, next: [R('Не знаю. Честно. Но в Тихом Броду, деревне к востоку, живёт Илва — она собирает легенды об Источнике.'), R('Если кто и знает дорогу назад, то она.')] },
              { text: 'А ты сам откуда, Рик?', once: true, effect: ask, next: [R('Я? Отовсюду понемногу.'), N('Рик на мгновение отводит взгляд и слишком усердно ворошит угли.'), R('Неважно. Давай лучше о деле.')] },
              { text: 'Что мне делать дальше?', end: true }
            ]
          },
          R('Слушай. Туман этой осенью злой. Волки обнаглели, ходят стаей, а ведёт их старый вожак со шрамом.'),
          R('К востоку — Тихий Брод. Доберись туда, там помогут. Путь через чащу, так что держи оружие под рукой.'),
          R('А я пойду короткой тропой. Встретимся на дороге к деревне. Если доживёшь, конечно. Шучу! ...Наполовину.'),
          R('И да — у костра можно передохнуть. Огонь здесь добрый.')
        ]);
        PL.Quests.start('m_forest');
        const rik = S.npc('rik');
        if (rik) { await rik.walkTo(PL.World.width + 40, 80); }
        S.d.flags.rik_left_glade = 1;
        PL.StorySave.persist();
        PL.UI.showToast(PL.Input.isTouchDevice() ? 'Пауза → Журнал и Карта' : 'I — журнал, M — карта, W/↑ — говорить');
      },
      async leader() {
        PL.Audio.sfx.bossRoar();
        PL.World.camera.shake(6, 0.6);
        await S.wait(0.5);
        await S.say([
          N('Из тумана доносится низкий, долгий вой. Ему отвечают другие — со всех сторон.'),
          N('На поляну выходит огромный волк. Через морду — старый шрам, в глазах — ни капли страха.'),
          H('Так вот ты какой, вожак.')
        ]);
      },
      async rikRoad() {
        const k = PL.StoryData.N;
        const ask = () => { if (!S.d.secrets.rikAsked.includes('road')) S.d.secrets.rikAsked.push('road'); PL.StorySave.persist(); };
        await S.say([
          R('А вот и ты! Вижу, вожак оказался тебе по зубам. В смысле — ты ему не по зубам.'),
          H('А где был ты, пока волки пытались меня съесть?'),
          R('Короткой тропой, как и обещал. Волки, знаешь ли, не любят тех, кто с палкой и без мяса.'),
          R('Держи. Старый компас. Стрелка у него показывает не на север, а... куда ей вздумается.'),
          R('Мне он больше не нужен. А тебе, похоже, пригодится. Ты ведь тоже не знаешь, куда идти.'),
          { effect: () => PL.Quests.giveKeepsake('rik_compass') },
          {
            who: 'rik', text: 'Чего так смотришь?',
            choices: [
              { text: 'Спасибо, Рик.', next: [R('Не за что. Правда не за что — он сломан.')] },
              { text: 'Откуда у тебя этот компас?', effect: ask, next: [R('Подарок. От человека, которого я когда-то подвёл.'), k('Рик улыбается, но глаза у него не улыбаются.'), R('Ну, хватит грустить. Деревня — вон за тем холмом.')] }
            ]
          },
          R('В Тихом Броду спроси Мирру. Она там за старшую — строгая, но добрая. Почти как я, только без чувства юмора.'),
          R('А мне пора. Дороги сами себя не исходят. Ещё увидимся, {hero}.')
        ]);
        const rik = S.npc('rik');
        if (rik) await rik.walkTo(-40, 85);
        S.d.flags.rik_road_done = 1;
        PL.StorySave.persist();
      },
      async brodIntro() {
        S.d.flags.reached_brod = 1; S.d.chapter = Math.max(S.d.chapter, 2);
        if (!S.d.regions.includes('brod')) S.d.regions.push('brod');
        PL.StorySave.persist();
        PL.Quests.checkAll();
        const mirra = S.npc('mirra');
        if (mirra) await mirra.walkTo(S.game.player.x + 46, 75);
        await S.say([
          m('Стой. Ещё один пришлый с дороги?'),
          m('Оружие держи опущенным. У нас тут не любят шума.'),
          H('Меня прислал Рик.'),
          m('Рик... Этот бродяга опять кого-то подобрал. Ладно.'),
          m('Я Мирра. За деревней приглядываю я, раз больше некому.'),
          m('Отдохнуть можно у Огги в таверне. Если умеешь держать оружие — загляни к Торвальду в кузницу.'),
          m('Книжница Илва знает о тумане и пришлых больше всех. А охотница Даника — у восточных ворот.'),
          m('Познакомься со всеми, а потом возвращайся ко мне. Решим, что с тобой делать.')
        ]);
        PL.Quests.start('m_brod');
        if (mirra) await mirra.walkTo(300, 70);
      }
    };
  }

  // ---------------- drawing ----------------
  renderWorld(ctx, camX) {
    for (const o of this.objects) {
      if (o.cond && !o.cond(this)) continue;
      if (o.art || o.glint) o.render(ctx, camX);
      if (o.glow) PL.Lighting.add(o.x, PL.World.groundY - (o.glowY || 20), o.glowR || 70, 0.85, true, o.glowColor);
    }
    for (const n of this.npcs) n.render(ctx, camX, this.target && this.target.npc === n ? null : this.npcMarker(n.id));
    const t = this.target;
    if (t && !PL.Input.isTouchDevice()) {
      const img = PL.Pixel.text('W  ' + t.label, '#fff6c8');
      const x = Math.round(t.x - camX - img.width / 2), y = Math.round(PL.World.groundY - t.top - 10);
      ctx.fillStyle = 'rgba(6,8,26,0.7)'; ctx.fillRect(x - 3, y - 2, img.width + 6, img.height + 4);
      ctx.drawImage(img, x, y);
    }
  }

  renderScreen(ctx) {
    if (this.banner) {
      const b = this.banner, a = Math.min(1, b.t * 2, (3 - b.t) * 1.5);
      if (a > 0) {
        const img = PL.Pixel.text(b.text, '#ffe9a0');
        const w = img.width * 2, h = img.height * 2, x = Math.round(PL.VIEW_W / 2 - w / 2), y = Math.round(PL.VIEW_H * 0.2);
        ctx.globalAlpha = a * 0.6; ctx.fillStyle = '#06081a'; ctx.fillRect(x - 8, y - 5, w + 16, h + 10);
        ctx.globalAlpha = a; ctx.drawImage(img, x, y, w, h); ctx.globalAlpha = 1;
      }
    }
    if (this.flashV > 0) { ctx.globalAlpha = Math.min(1, this.flashV); ctx.fillStyle = '#e8eeff'; ctx.fillRect(0, 0, PL.VIEW_W, PL.VIEW_H); ctx.globalAlpha = 1; }
    if (this.fadeV > 0) { ctx.globalAlpha = Math.min(1, this.fadeV); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, PL.VIEW_W, PL.VIEW_H); ctx.globalAlpha = 1; }
  }
};
