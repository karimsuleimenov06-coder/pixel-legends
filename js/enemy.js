// Enemy + Boss AI, shared attack-pattern library, hazard zones (ground spikes / fire pools), rendering.
window.PL = window.PL || {};

// ---------------- Hazard zones (telegraphed AOE patches that later deal damage) ----------------
PL.Hazards = (function () {
  let list = [];
  function spawn(opts) {
    list.push(Object.assign({
      x: 0, radius: 50, delay: 0, duration: 2, tickInterval: 0.4, timer: 0, dmg: 10, color: '#ff5a2a', elapsed: 0, hitPlayerTicks: 0
    }, opts));
  }
  function update(dt, player) {
    list = list.filter(h => {
      h.elapsed += dt;
      if (h.delay > 0) { h.delay -= dt; return true; }
      h.timer -= dt;
      if (h.timer <= 0) {
        h.timer = h.tickInterval;
        const dx = player.x - h.x;
        // Spikes from one cast share a group: they erupt once and can wound the player only once in total.
        if (Math.abs(dx) < h.radius / 2 + player.w / 2 && player.alive && !(h.group && h.group.hit)) {
          if (h.group) h.group.hit = true;
          const final = PL.U.mitigate(h.dmg, player.def || 0);
          player.takeDamage(final, { knockback: 60, knockUp: -90, fromRight: dx < 0 });
          PL.Particles.hitNumber(player.x, player.y - player.h - 6, final, false);
        }
        if (h.style === 'icicle') { if (!h.burst) { h.burst = true; PL.Particles.spawnSpark(h.x, PL.World.groundY - 3, '#e6f4ff', 10, { minSpeed: 40, maxSpeed: 140, maxLifeTime: 0.4, size: 3, gravity: 500, upBias: 80 }); PL.Audio.sfx.block(); } }
        else PL.Particles.spawnBurst(h.x, player.y - 10, h.color, 5, 70);
      }
      return h.elapsed < h.delay + h.duration || h.delay > 0;
    });
    list = list.filter(h => h.elapsed < h.totalLife);
  }
  let icicleImg = null;
  function icicle() {
    if (icicleImg) return icicleImg;
    const b = new PL.Pixel.Buf(7, 16);
    b.grid(['.WWWWW.', 'WLLWWwW', '.LWWww.', '.LWWw..', '.LWWw..', '..LWw..', '..LWw..', '..Ww...', '..Ww...', '..Ww...', '...w...', '...w...', '...w...', '...w...', '...C...', '...C...'],
      { W: '#d8ecff', L: '#ffffff', w: '#9cc4e8', C: '#7aa8d8' }, 0, 0);
    b.outline(-0.6);
    return (icicleImg = b.toCanvas());
  }
  // Falling icicle (bear's roar): a shadow grows on the ground while the icicle drops from above.
  function renderIcicle(ctx, h, sx, gy) {
    if (h.delay > 0) {
      const k = 1 - h.delay / h.delay0;
      const w = Math.round(4 + k * h.radius * 0.4);
      ctx.globalAlpha = 0.25 + k * 0.35;
      ctx.fillStyle = '#1e2a3a'; ctx.fillRect(sx - w, gy - 1, w * 2, 2); ctx.fillRect(sx - w + 2, gy - 2, w * 2 - 4, 1);
      ctx.globalAlpha = 1;
      const img = icicle(), y = Math.round(gy - 300 + k * k * 300 - img.height);
      ctx.drawImage(img, sx - 3, y);
    } else {
      const fr = Math.min(3, Math.floor((h.elapsed - h.delay0) * 14));
      ctx.fillStyle = '#cfe8ff';
      for (let i = -2; i <= 2; i++) ctx.fillRect(sx + i * (3 + fr * 2), gy - 2 - (2 - Math.abs(i)) * (3 - fr), 2, 2);
    }
  }
  function render(ctx, camX) {
    const gy = PL.World.groundY;
    for (const h of list) {
      const sx = Math.round(h.x - camX);
      if (h.style === 'icicle') { renderIcicle(ctx, h, sx, gy); continue; }
      if (h.delay > 0) {
        PL.Pixel.marker(ctx, sx, gy - 1, h.radius / 2, Math.floor(h.elapsed * 10) % 2 ? '#ff4a2a' : '#ffb03a', h.elapsed);
      } else {
        const half = Math.round(h.radius / 2), fr = Math.floor(h.elapsed * 12);
        for (let x = -half; x < half; x += 2) {
          const n = PL.U.hashNoise(x, fr, 5);
          const ht = 2 + Math.floor(n * 6);
          ctx.fillStyle = PL.U.shade(h.color, -0.2); ctx.fillRect(sx + x, gy - ht, 2, ht);
          ctx.fillStyle = '#ffe08a'; ctx.fillRect(sx + x, gy - Math.max(1, ht - 2), 2, 1);
        }
        PL.Lighting.add(h.x, gy - 4, h.radius, 0.35, true);
      }
    }
  }
  function clear() { list = []; }
  function spawnTelegraphed(x, radius, delay, dmg, duration, color, extra) {
    spawn(Object.assign({ x, radius, delay, delay0: delay, dmg, duration, color, totalLife: delay + duration + 0.1 }, extra || {}));
  }
  return { spawn, spawnTelegraphed, update, render, clear, all: () => list };
})();

// ---------------- Shared boss attack pattern parameters ----------------
PL.ATTACK_PATTERNS = {
  meleeSwing: { telegraph: 0.5, active: 0.15, recovery: 0.55, range: 70, dmgMult: 1.0, knockback: 220, knockUp: -220 },
  aoeSlam: { telegraph: 0.55, active: 0.18, recovery: 0.75, radius: 110, dmgMult: 1.4, knockback: 340, knockUp: -300, warning: true },
  dashCharge: { telegraph: 0.55, active: 0.32, recovery: 0.6, range: 90, speed: 480, dmgMult: 0.95, knockback: 280, knockUp: -220, warning: true },
  groundSpikes: { telegraph: 0.75, active: 0.1, recovery: 0.5, count: 3, radius: 58, dmgMult: 1.25, warning: true },
  projectileBarrage: { telegraph: 0.3, active: 0.5, recovery: 0.5, count: 5, dmgMult: 0.5, speed: 280, knockback: 90, knockUp: -100 },
  summonAdds: { telegraph: 0.5, active: 0.1, recovery: 0.8, count: 2 },
  coneBreath: { telegraph: 0.5, active: 0.7, recovery: 0.6, range: 160, dmgMult: 0.3, ticks: 4, knockback: 50, knockUp: -60, warning: true },
  cloneSwap: { telegraph: 0.45, active: 0.1, recovery: 0.4, dmgMult: 1.15, knockback: 240, knockUp: -220 },
  // Ancient white bear: roar shakes snow and icicles off the spruces; maul = two quick paw strikes.
  roar: { telegraph: 0.75, active: 0.6, recovery: 0.7, count: 5, radius: 34, dmgMult: 1.1, warning: true },
  maul: { telegraph: 0.5, active: 0.5, recovery: 0.6, range: 80, dmgMult: 0.75, hits: 2, knockback: 170, knockUp: -170 },
  beamJudgment: { telegraph: 1.15, active: 0.15, recovery: 0.9, range: 999, dmgMult: 2.5, knockback: 320, knockUp: -260, warning: true, ultimate: true }
};

// ---------------- Enemy ----------------
PL.Enemy = class Enemy extends PL.Entity {
  constructor(def, x, mult) {
    mult = mult || { hp: 1, dmg: 1 };
    super(x, 0, PL.CharSprites.width(def.id), Math.min(PL.SPRITE_SPECS[def.id].hitH || 999, PL.CharSprites.height(def.id)));
    this.cfg = def;
    this.animTime = PL.U.rand(0, 5);
    this.name = def.name;
    this.maxHp = Math.round(def.hp * mult.hp);
    this.hp = this.maxHp;
    this.dmg = def.dmg * mult.dmg;
    this.def = def.def || 0; // armor stat (numeric), mirrors Player.def for shared mitigation code
    this.spd = def.spd;
    this.xp = def.xp;
    this.behavior = def.behavior;
    this.atkTimer = PL.U.rand(0.5, def.atkCd || 1.5);
    this.spawnGrace = 0.35;
    this.action = null;
    this.hurtTimer = 0;
    this.deadTimer = 0;
    this.enraged = false;
    this.shielding = false;
    this.shieldTimer = PL.U.rand(2, 4);
    this.teleTimer = PL.U.rand(2.5, 4);
    this.walkPhase = 0;
    this.isElite = !!def.elite;
    this.isBoss = false;
    this._enemiesList = [];
    this.summonTimer = PL.U.rand(3, 5);
    PL.CharSprites.prewarm(def.id, this.warmStyles(), true);
  }

  // Attack poses worth composing ahead of time for this enemy type.
  warmStyles() {
    const w = (PL.SPRITE_SPECS[this.cfg.id] || {}).weapon;
    if (this.cfg.phases) return ['swing', 'slam', 'thrust', 'raise', 'cast', 'punch', 'roar', 'maul'].map(style => ({ style, from: 3.1, to: 0.5 }));
    if (this.cfg.behavior === 'ranged') return [{ style: w === 'bow' ? 'shoot' : 'cast' }];
    return [{ style: (w === 'dagger' || !w) ? 'thrust' : 'swing', from: 3.1, to: 0.5 }];
  }

  takeDamage(amount, opts) {
    if (this.shielding) {
      amount *= 0.2;
      PL.Audio.sfx.block();
      PL.Particles.spawnSpark(this.x, this.y - this.h * 0.7, '#8ab4ff', 6, { maxLifeTime: 0.25 });
      this.hp -= amount;
      if (this.hp <= 0) { this.hp = 0; this.alive = false; this.die(); }
      return true;
    }
    opts = opts || {};
    if (this.isBoss) return this.takeBossDamage(amount, opts);
    // Summoned allies chip damage but cannot stun-lock or juggle elites.
    const tough = this.isElite && opts.fromAlly;
    if (tough) opts = Object.assign({}, opts, { knockback: 0 });
    const applied = super.takeDamage(amount, opts);
    // A hit interrupts only if the enemy wasn't interrupted moments ago, so spamming can't stun-lock it.
    const immune = this.animTime - (this.lastInterrupt == null ? -99 : this.lastInterrupt) < (this.isElite ? 1.6 : 0.7);
    if (applied && this.alive && !tough && !immune) {
      this.lastInterrupt = this.animTime;
      this.hurtTimer = 0.18;
      if (this.action && !this.action.lockedThroughHurt) this.action = null;
    }
    return applied;
  }

  // Bosses have poise: single hits never cancel an attack. A burst of player damage (8% of max HP
  // within 4s) breaks poise: the boss is staggered (and a wind-up in progress is cancelled, except
  // ultimates), at most once every 4 seconds. Swings already in motion still land. Allies never count.
  takeBossDamage(amount, opts) {
    // Only a small shove from player hits (knockUp -1 keeps the boss on the ground); allies don't move it at all.
    const o = Object.assign({}, opts, { knockback: opts.fromAlly ? 0 : (opts.knockback || 0) * 0.2, knockUp: -1 });
    const applied = PL.Entity.prototype.takeDamage.call(this, amount, o);
    if (!applied || !this.alive) return applied;
    const now = this.animTime;
    if (!opts.fromAlly) {
      this.poiseLog = (this.poiseLog || []).filter(h => now - h.t < 4);
      this.poiseLog.push({ t: now, d: amount });
      const burst = this.poiseLog.reduce((a, h) => a + h.d, 0);
      const ultimate = this.action && this.action.pattern && this.action.pattern.ultimate;
      const committed = this.action && this.action.phase !== 'telegraph'; // swings already in motion land anyway
      if (burst >= this.maxHp * 0.08 && !ultimate && !committed && now - (this.lastStagger || -99) > 4) {
        this.lastStagger = now; this.poiseLog = [];
        this.action = null;
        this.hurtTimer = 0.8;
        this.vx = (opts.fromRight ? -1 : 1) * 90;
        PL.World.camera.shake(5, 0.15);
        PL.Particles.spawnFloatText(this.x, this.y - this.h - 10, 'ОШЕЛОМЛЁН', '#ffd04a', true);
      }
    }
    return applied;
  }

  die(opts) {
    this.alive = false;
    this.deadTimer = 0;
    PL.Audio.sfx.death();
    const id = this.cfg.id;
    const pix = PL.CharSprites.pixels(id, PL.CharSprites.poseFor(id, this.animState()), this.facing, this.isBoss ? 700 : 260);
    PL.Particles.shatter(this.x, this.y, pix, opts && opts.fromRight ? -1 : 1, this.isBoss);
    if (this.cfg.special === 'lavaDeath') PL.Hazards.spawnTelegraphed(this.x, 34, 0.45, this.dmg * 0.6, 2.2, '#ff5a1a');
    PL.Particles.spawnBurst(this.x, this.y - this.h * 0.5, '#fff8dc', this.isBoss ? 30 : 12, this.isBoss ? 320 : 200);
    if (this.isBoss) {
      PL.Particles.spawnExplosion(this.x, this.y - this.h * 0.5, 120, '#ffb13b');
      PL.World.camera.shake(16, 0.6);
      PL.Audio.sfx.explosion();
    }
  }

  checkEliteSpecials(dt, player) {
    const sp = this.cfg.special;
    if (!sp) return;
    if (sp === 'enrage') {
      if (!this.enraged && this.hp / this.maxHp < 0.4) {
        this.enraged = true; this.spd *= 1.35; this.dmg *= 1.25;
        PL.Particles.spawnBurst(this.x, this.y - this.h * 0.5, '#ff3b3b', 18, 180);
        PL.Audio.sfx.bossRoar();
      }
    } else if (sp === 'shield') {
      this.shieldTimer -= dt;
      if (this.shieldTimer <= 0) {
        this.shielding = !this.shielding;
        this.shieldTimer = this.shielding ? 1.1 : PL.U.rand(3, 5);
        if (this.shielding) PL.Particles.spawnBurst(this.x, this.y - this.h * 0.6, '#8ab4ff', 10, 90);
      }
    } else if (sp === 'summon') {
      this.summonTimer -= dt;
      if (this.summonTimer <= 0 && !this.action) {
        this.summonTimer = PL.U.rand(6, 8);
        const list = this._enemiesList || [];
        const alive = list.filter(e => e.alive && e.summoned).length;
        const zdef = PL.ENEMY_DEFS.find(d => d.id === 'zombie');
        for (let i = 0; i < Math.min(2, 3 - alive); i++) {
          const ex = PL.U.clamp(this.x + (i ? 1 : -1) * PL.U.rand(40, 70), 30, PL.World.width - 30);
          const z = PL.createEnemy(zdef, ex);
          z.summoned = true; z.xp = Math.round(z.xp * 0.3);
          list.push(z);
          PL.Particles.spawnBurst(ex, PL.World.groundY - 8, '#6aff8a', 14, 120);
        }
        if (alive < 3) { PL.Audio.sfx.magicCast(); PL.Particles.spawnBurst(this.x, this.y - this.h * 0.7, '#6aff8a', 10, 90); }
      }
    } else if (sp === 'teleport') {
      this.teleTimer -= dt;
      if (this.teleTimer <= 0 && !this.action) {
        this.teleTimer = PL.U.rand(3.5, 5.5);
        this.x = PL.U.clamp(player.x - player.facing * 55, 30, PL.World.width - 30);
        this.facing = player.x > this.x ? 1 : -1;
        PL.Particles.spawnBurst(this.x, this.y - this.h * 0.5, '#d02fff', 16, 160);
        PL.Audio.sfx.dash();
      }
    }
  }

  update(dt, player, enemiesList) {
    this._enemiesList = enemiesList;
    this.animTime += dt;
    if (!this.alive) { this.deadTimer += dt; this.vx = PL.U.approach(this.vx, 0, 600 * dt); this.applyPhysics(dt, PL.World); return; }
    if (this.spawnGrace > 0) { this.spawnGrace -= dt; this.applyPhysics(dt, PL.World); return; }

    if (this.atkTimer > 0) this.atkTimer -= dt;
    this.checkEliteSpecials(dt, player);

    if (this.hurtTimer > 0) {
      this.hurtTimer -= dt;
      this.vx = PL.U.approach(this.vx, 0, this.spd * 6 * dt);
      this.applyPhysics(dt, PL.World);
      return;
    }

    // Normal and elite enemies fight whoever is closest: the player or a summoned ally.
    this.retarget = (this.retarget || 0) - dt;
    if (this.retarget <= 0 || !this.target || !this.target.alive) { this.target = this.pickTarget(player); this.retarget = 0.5; }
    const target = this.target;

    if (this.action) {
      this.updateAction(dt, target);
      this.applyPhysics(dt, PL.World);
      return;
    }

    const dx = target.x - this.x;
    const dist = Math.abs(dx);
    this.facing = dx >= 0 ? 1 : -1;
    const range = this.cfg.range || 40;

    if (this.behavior === 'ranged') {
      if (dist < range * 0.55) this.vx = -this.facing * this.spd * 0.6;
      else if (dist > range * 1.05) this.vx = this.facing * this.spd;
      else this.vx = 0;
      if (dist <= range * 1.1 && this.atkTimer <= 0) this.startAttack('rangedShot');
    } else if (this.behavior === 'dash' || this.behavior === 'flyer') {
      if (dist > 46) this.vx = this.facing * this.spd * 0.75;
      else this.vx = 0;
      if (dist < 230 && dist > 50 && this.atkTimer <= 0) this.startAttack(this.behavior === 'flyer' ? 'flyerDive' : 'dashAttack');
    } else {
      if (dist > range * 0.85) this.vx = this.facing * this.spd;
      else this.vx = 0;
      if (dist <= range && this.atkTimer <= 0) this.startAttack('meleeHit');
    }

    if (this.onGround && Math.abs(this.vx) > 5) this.walkPhase += dt * 9;
    this.applyPhysics(dt, PL.World);
  }

  pickTarget(player) {
    let best = player, bestD = player.alive ? Math.abs(player.x - this.x) : Infinity;
    for (const a of PL.Allies.alive()) {
      const d = Math.abs(a.x - this.x) + 12; // slight preference for the player
      if (d < bestD) { bestD = d; best = a; }
    }
    return best;
  }

  startAttack(kind) {
    this.action = { kind, phase: 'windup', t: 0, hasHit: false };
    const cd = this.cfg.atkCd || 1.4;
    this.atkTimer = cd * PL.U.rand(0.85, 1.25);
    if (kind === 'meleeHit') Object.assign(this.action, { windup: 0.3, active: 0.14, recovery: 0.4 });
    else if (kind === 'rangedShot') Object.assign(this.action, { windup: 0.32, active: 0.1, recovery: 0.45 });
    else if (kind === 'dashAttack') Object.assign(this.action, { windup: 0.26, active: 0.3, recovery: 0.5, speed: this.spd * 2.6 });
    else if (kind === 'flyerDive') Object.assign(this.action, { windup: 0.3, active: 0.32, recovery: 0.55, speed: this.spd * 2.3 });
  }

  updateAction(dt, player) {
    const a = this.action;
    a.t += dt;
    if (a.phase === 'windup') {
      this.vx = PL.U.approach(this.vx, 0, this.spd * 8 * dt);
      if (a.t >= a.windup) { a.phase = 'active'; a.t = 0; }
    } else if (a.phase === 'active') {
      if (a.kind === 'meleeHit') {
        if (!a.hasHit) { this.meleeAttackHit(player, this.cfg.range || 40, this.dmg); a.hasHit = true; }
      } else if (a.kind === 'rangedShot') {
        if (!a.hasHit) { this.fireAtPlayer(player); a.hasHit = true; }
      } else if (a.kind === 'dashAttack' || a.kind === 'flyerDive') {
        this.vx = this.facing * a.speed;
        if (!a.hasHit && this.meleeAttackHit(player, (this.cfg.range || 40) + 10, this.dmg * 1.1)) a.hasHit = true;
      }
      if (a.t >= a.active) { a.phase = 'recovery'; a.t = 0; }
    } else if (a.phase === 'recovery') {
      this.vx = PL.U.approach(this.vx, 0, this.spd * 5 * dt);
      if (a.t >= a.recovery) this.action = null;
    }
  }

  meleeAttackHit(player, range, dmg) {
    const w = range, h = this.h;
    const x = this.facing > 0 ? this.x : this.x - w;
    const hb = { x, y: this.y - h, w, h };
    if (PL.U.aabbOverlap(hb, player.rect())) {
      const isCrit = false;
      const final = PL.U.mitigate(dmg, player.def || 0);
      player.takeDamage(final, { knockback: 180, knockUp: -200, fromRight: this.facing < 0, source: this });
      PL.Particles.hitNumber(player.x, player.y - player.h - 6, final, isCrit);
      PL.Particles.spawnSlash(this.x + this.facing * 3, this.y - this.h * 0.62, this.facing, '#ff6b6b', Math.max(14, Math.round(this.h * 0.55)));
      if (this.cfg.special === 'frostSlow' && player.applySlow) {
        player.applySlow(0.6, 1.6);
        PL.Particles.spawnBurst(player.x, player.y - player.h * 0.5, '#8dd9ff', 8, 80);
      }
      PL.Audio.sfx.hit();
      return true;
    }
    return false;
  }

  fireAtPlayer(player) {
    const dx = player.x - this.x;
    const dist = Math.max(1, Math.abs(dx));
    const speed = 260;
    const vx = (dx / dist) * speed;
    const opts = {
      x: this.x + this.facing * 18, y: this.y - this.h * 0.6, vx, vy: 0, gravity: 0,
      w: 9, h: 5, color: this.cfg.projColor || '#ff6b6b', owner: 'enemy', damage: this.dmg, knockback: 90, facing: this.facing, source: this,
      kind: PL.SPRITE_SPECS[this.cfg.id].weapon === 'bow' ? 'arrow' : 'orb'
    };
    if (this.cfg.special === 'frostSlow') opts.statusEffect = { type: 'slow', mult: 0.6, duration: 2.2 };
    PL.Projectiles.spawn(opts);
    if (this.cfg.special === 'firePools') {
      PL.Hazards.spawnTelegraphed(player.x, 60, 0.7, this.dmg * 0.6, 2.4, '#ff5a1a');
    }
    PL.Audio.sfx.magic();
  }

  // ---------------- Rendering ----------------
  attackAnim() {
    const a = this.action;
    const weapon = PL.SPRITE_SPECS[this.cfg.id].weapon;
    let style;
    if (a.kind === 'rangedShot') style = weapon === 'bow' ? 'shoot' : 'cast';
    else if (a.kind === 'meleeHit') style = (weapon === 'dagger' || !weapon) ? 'thrust' : 'swing';
    else style = 'thrust';
    const dur = a.phase === 'windup' ? a.windup : a.phase === 'active' ? a.active : a.recovery;
    return { style, from: 3.1, to: 0.5, stage: a.phase === 'recovery' ? 'recover' : a.phase, u: a.t / Math.max(0.001, dur) };
  }

  animState() {
    const st = { time: this.animTime, phase: this.walkPhase, hurt: this.hurtTimer > 0 };
    st.move = !this.onGround ? (this.vy < 0 ? 'jump' : 'fall') : Math.abs(this.vx) > 5 ? 'run' : 'idle';
    if (this.action) st.attack = this.attackAnim();
    return st;
  }

  flashColor() {
    if (this.hitFlash > 0) return true;
    if (this.shielding && Math.floor(this.animTime * 8) % 2) return '#8ab4ff';
    if (this.enraged && Math.floor(this.animTime * 3) % 4 === 0) return '#ff5040';
    return false;
  }

  render(ctx, camX) {
    const id = this.cfg.id;
    const cx = this.x - camX;
    const hover = this.cfg.hover ? -this.cfg.hover + Math.round(Math.sin(this.animTime * 6) * 2) : 0;
    const groundY = this.y + hover;
    if (!this.alive) return;
    PL.CharSprites.drawShadow(ctx, cx, this.y, this.w + 6);
    PL.CharSprites.draw(ctx, id, cx, groundY, this.facing, PL.CharSprites.poseFor(id, this.animState()), this.flashColor());
    const glow = PL.SPRITE_SPECS[id].glow;
    if (glow) PL.Lighting.add(this.x, groundY - this.h * 0.5, glow.r, glow.i, true, glow.color);

    if ((this.isElite || this.isBoss) && PL.SPRITE_SPECS[id].kind !== 'bear') { // the bear is named on the boss bar only
      PL.Rig.drawNameTag(ctx, cx, groundY, this.h + 3, this.name, this.isBoss ? '#ff8a3b' : '#d04fff');
    }
    const windup = this.action && (this.action.phase === 'windup' || this.action.phase === 'telegraph');
    if (windup && (this.isElite || this.isBoss)) {
      PL.Pixel.marker(ctx, cx, this.y - 1, this.w * 0.8 + 4, '#ff4040', this.action.t);
    }
  }
};

// ---------------- Boss ----------------
PL.Boss = class Boss extends PL.Enemy {
  constructor(def, x, mult) {
    super(def, x, mult || { hp: 1, dmg: 1 });
    this.isBoss = true;
    this.baseSpd = this.spd;
    this.baseDmg = this.dmg;
    this.phaseIndex = 0;
    this.phases = def.phases;
    this.atkCooldowns = {};
    for (const atkId of new Set(this.phases.flatMap(p => p.attacks))) this.atkCooldowns[atkId] = PL.U.rand(1.5, 3.5);
    this.decisionTimer = 1.2;
    this.lastAttackId = null;
    this.invulnAfterPhase = 0;
    this.spawnGrace = 0.8;
    this.phaseFlashTimer = 0;
  }

  currentPhase() { return this.phases[this.phaseIndex]; }

  checkPhase() {
    const hpFrac = this.hp / this.maxHp;
    let idx = 0;
    for (let i = 1; i < this.phases.length; i++) if (hpFrac <= this.phases[i].hpFrac) idx = i;
    if (idx !== this.phaseIndex) {
      this.phaseIndex = idx;
      this.spd = this.baseSpd * this.phases[idx].spdMult;
      this.dmg = this.baseDmg * this.phases[idx].dmgMult;
      this.invulnTimer = Math.max(this.invulnTimer, 0.5);
      this.phaseFlashTimer = 1.2;
      PL.Audio.sfx.bossRoar();
      PL.World.camera.shake(14, 0.4);
      PL.Particles.spawnExplosion(this.x, this.y - this.h * 0.5, 90, '#ff3b3b');
      if (this.onPhaseChange) this.onPhaseChange(idx);
    }
  }

  update(dt, player, enemiesList) {
    this._enemiesList = enemiesList;
    this.animTime += dt;
    if (!this.alive) { this.deadTimer += dt; this.vx = PL.U.approach(this.vx, 0, 500 * dt); this.applyPhysics(dt, PL.World); return; }
    if (this.phaseFlashTimer > 0) this.phaseFlashTimer -= dt;
    if (this.spawnGrace > 0) { this.spawnGrace -= dt; this.applyPhysics(dt, PL.World); return; }
    this.checkPhase();
    for (const k in this.atkCooldowns) if (this.atkCooldowns[k] > 0) this.atkCooldowns[k] -= dt;

    if (this.hurtTimer > 0) {
      this.hurtTimer -= dt;
      this.vx = PL.U.approach(this.vx, 0, this.spd * 6 * dt);
      this.applyPhysics(dt, PL.World);
      return;
    }

    if (this.action) {
      this.updateBossAction(dt, player);
      this.applyPhysics(dt, PL.World);
      return;
    }

    const dx = player.x - this.x;
    const dist = Math.abs(dx);
    this.facing = dx >= 0 ? 1 : -1;

    this.decisionTimer -= dt;
    if (this.decisionTimer <= 0) {
      this.decisionTimer = 0.4;
      // Close-range attacks are only picked when the player is actually within their reach.
      const reach = (id) => {
        const P = PL.ATTACK_PATTERNS[id] || {};
        const rb = this.cfg.reachBonus || 0;
        if (id === 'meleeSwing' || id === 'coneBreath' || id === 'maul') return (P.range || 70) + rb + 6;
        if (id === 'aoeSlam' || id === 'cloneSwap') return (P.radius || 90) + rb + 6;
        return Infinity;
      };
      const usable = this.currentPhase().attacks.filter(id => this.atkCooldowns[id] <= 0 && dist <= reach(id));
      const ready = usable.filter(id => id !== this.lastAttackId);
      const pool = ready.length ? ready : usable;
      if (pool.length && dist < 420) {
        const id = PL.U.choose(pool);
        this.startBossAttack(id);
      }
    }

    if (!this.action) {
      // Close in to melee reach (the swing hitbox starts at the boss's centre and reaches ~70px).
      if (dist > 52 + (this.cfg.reachBonus || 0)) this.vx = this.facing * this.spd * 0.6;
      else this.vx = 0;
    }
    if (this.onGround && Math.abs(this.vx) > 5) this.walkPhase += dt * 7;
    this.applyPhysics(dt, PL.World);
  }

  startBossAttack(id) {
    const pattern = PL.ATTACK_PATTERNS[id];
    this.lastAttackId = id;
    this.atkCooldowns[id] = pattern.ultimate ? PL.U.rand(9, 11) : PL.U.rand(3.5, 6);
    this.action = { kind: id, pattern, phase: 'telegraph', t: 0, hasHit: false, tickCount: 0 };
    this.decisionTimer = PL.U.rand(0.7, 1.3); // breathing room after each attack: a window to strike back
    if (this.onAttackStart) this.onAttackStart(id, pattern);
  }

  updateBossAction(dt, player) {
    const a = this.action;
    a.t += dt;
    if (a.phase === 'telegraph') {
      this.vx = PL.U.approach(this.vx, 0, this.spd * 8 * dt);
      if (a.kind === 'groundSpikes' && a.t > 0.05 && !a.spikesPlaced) {
        a.spikesPlaced = true;
        const group = { hit: false };
        for (let i = 0; i < a.pattern.count; i++) {
          const ox = player.x + PL.U.rand(-70, 70);
          PL.Hazards.spawnTelegraphed(ox, a.pattern.radius, a.pattern.telegraph * 0.8, this.dmg * a.pattern.dmgMult, 1.0, '#ff5a1a', { group, tickInterval: 99 });
        }
      }
      if (a.t >= a.pattern.telegraph) { a.phase = 'active'; a.t = 0; }
    } else if (a.phase === 'active') {
      this.executeBossAttackTick(a, player);
      if (a.t >= a.pattern.active) { a.phase = 'recovery'; a.t = 0; }
    } else if (a.phase === 'recovery') {
      this.vx = PL.U.approach(this.vx, 0, this.spd * 5 * dt);
      if (a.t >= a.pattern.recovery) this.action = null;
    }
  }

  bossHitbox(radius) {
    const w = radius + (radius < 900 ? (this.cfg.reachBonus || 0) : 0), h = this.h + 20;
    const x = this.facing > 0 ? this.x : this.x - w;
    return { x, y: this.y - h, w, h };
  }

  dealBossDamage(player, dmgMult, opts) {
    const final = PL.U.mitigate(this.dmg * dmgMult, player.def || 0);
    player.takeDamage(final, Object.assign({ source: this }, opts));
    PL.Particles.hitNumber(player.x, player.y - player.h - 6, final, false);
  }

  // Applies a boss hitbox to the player and to any summoned allies standing in it. Returns true if the player was hit.
  hitTargets(hb, player, p, fromRight) {
    const opts = { knockback: p.knockback, knockUp: p.knockUp, fromRight };
    for (const al of PL.Allies.alive()) if (PL.U.aabbOverlap(hb, al.rect())) this.dealBossDamage(al, p.dmgMult * 1.2, opts);
    if (PL.U.aabbOverlap(hb, player.rect())) { this.dealBossDamage(player, p.dmgMult, opts); return true; }
    return false;
  }

  executeBossAttackTick(a, player) {
    const p = a.pattern;
    const fromRight = this.facing < 0;
    switch (a.kind) {
      case 'meleeSwing': {
        if (a.hasHit) return;
        const hb = this.bossHitbox(p.range);
        if (this.hitTargets(hb, player, p, fromRight)) PL.Audio.sfx.hitHeavy();
        PL.Particles.spawnSlash(this.x + this.facing * (4 + (this.cfg.reachBonus || 0)), this.y - this.h * 0.5, this.facing, this.cfg.fxColor || '#ff8a3b', Math.round(Math.min(40, this.h * 0.6)));
        a.hasHit = true;
        break;
      }
      case 'aoeSlam': case 'cloneSwap': {
        if (a.hasHit) return;
        const hb = this.bossHitbox(p.radius || 90);
        this.hitTargets(hb, player, p, fromRight);
        PL.Particles.spawnExplosion(this.x + this.facing * (this.cfg.reachBonus || 0) * 0.6, this.y - 20, p.radius || 90, this.cfg.fxColor || '#ff8a3b');
        if (this.cfg.fxColor) PL.Particles.spawnSpark(this.x + this.facing * 40, this.y - 4, '#ffffff', 26, { minSpeed: 60, maxSpeed: 260, maxLifeTime: 0.8, size: 4, gravity: 300, upBias: 120 });
        PL.World.camera.shake(10, 0.25);
        PL.Audio.sfx.hitHeavy();
        a.hasHit = true;
        break;
      }
      case 'dashCharge': {
        this.vx = this.facing * p.speed;
        if (!a.hasHit) {
          const hb = this.bossHitbox(this.w + 20);
          a.allyHits = a.allyHits || new Set();
          for (const al of PL.Allies.alive()) if (!a.allyHits.has(al) && PL.U.aabbOverlap(hb, al.rect())) { a.allyHits.add(al); this.dealBossDamage(al, p.dmgMult * 1.2, { knockback: p.knockback, knockUp: p.knockUp, fromRight }); }
          if (PL.U.aabbOverlap(hb, player.rect())) { this.dealBossDamage(player, p.dmgMult, { knockback: p.knockback, knockUp: p.knockUp, fromRight }); a.hasHit = true; PL.Audio.sfx.hitHeavy(); }
        }
        break;
      }
      case 'groundSpikes': {
        a.hasHit = true;
        break;
      }
      case 'projectileBarrage': {
        if (a.hasHit) return;
        for (let i = 0; i < p.count; i++) {
          const spread = (i - (p.count - 1) / 2) * 0.18;
          const dx = player.x - this.x, dy = -40;
          const base = Math.atan2(dy, dx);
          const ang = base + spread;
          PL.Projectiles.spawn({
            x: this.x + this.facing * 20, y: this.y - this.h * 0.6,
            vx: Math.cos(ang) * p.speed, vy: Math.sin(ang) * p.speed * 0.4, gravity: 160,
            w: 10, h: 10, color: this.cfg.projColor || '#ff6b6b', owner: 'enemy', kind: 'orb',
            damage: this.dmg * p.dmgMult, knockback: p.knockback, facing: this.facing, source: this
          });
        }
        PL.Audio.sfx.magic();
        a.hasHit = true;
        break;
      }
      case 'summonAdds': {
        if (a.hasHit) return;
        for (let i = 0; i < p.count; i++) {
          const spawnDef = PL.U.choose(this.cfg.summonPool || PL.ENEMY_DEFS.slice(0, 5)); // story bosses bring their own minions
          const ex = PL.U.clamp(this.x + PL.U.rand(-80, 80), 40, PL.World.width - 40);
          const e = PL.createEnemy(spawnDef, ex, { hp: 0.6, dmg: 0.7 }); // weaker minions than regular foes
          e.xp = Math.round(e.xp * 0.5);
          this._enemiesList.push(e);
        }
        PL.Particles.spawnBurst(this.x, this.y - this.h * 0.5, '#ffd76b', 14, 150);
        PL.Audio.sfx.magicCast();
        a.hasHit = true;
        break;
      }
      case 'coneBreath': {
        PL.Particles.spawnJet(this.x + this.facing * this.w * 0.55, this.y - this.h * 0.62, this.facing, 4);
        a.tickCount = a.tickCount || 0;
        const tickDur = p.active / p.ticks;
        if (a.t >= tickDur * (a.tickCount + 1)) {
          a.tickCount++;
          const hb = this.bossHitbox(p.range);
          this.hitTargets(hb, player, p, fromRight);
          PL.Particles.spawnBurst(this.x + this.facing * 60, this.y - 30, '#ff8a3b', 6, 100);
        }
        break;
      }
      case 'maul': {
        a.hitCount = a.hitCount || 0;
        if (a.hitCount < (p.hits || 2) && a.t >= a.hitCount * (p.active / (p.hits || 2))) {
          a.hitCount++;
          const hb = this.bossHitbox(p.range);
          if (this.hitTargets(hb, player, p, fromRight)) PL.Audio.sfx.hitHeavy(); else PL.Audio.sfx.swingHeavy();
          PL.Particles.spawnSlash(this.x + this.facing * (10 + (this.cfg.reachBonus || 0)), this.y - this.h * (a.hitCount % 2 ? 0.55 : 0.35), this.facing, this.cfg.fxColor || '#ff8a3b', 34);
        }
        break;
      }
      case 'roar': {
        if (a.hasHit) return;
        a.hasHit = true;
        PL.World.camera.shake(12, 0.9);
        PL.Audio.sfx.bossRoar();
        // Snow pours off the branches across the screen; icicles drop where the player stands.
        for (let i = 0; i < 40; i++) PL.Particles.spawnSpark(PL.World.camera.x + Math.random() * PL.VIEW_W, PL.World.groundY - 200 - Math.random() * 90, '#ffffff', 1, { minSpeed: 5, maxSpeed: 30, maxLifeTime: 1.6, size: 3, gravity: 160 });
        const group = { hit: false };
        const xs = [player.x];
        for (let i = 1; i < p.count; i++) xs.push(player.x + PL.U.rand(-170, 170));
        xs.forEach((x, i) => PL.Hazards.spawnTelegraphed(PL.U.clamp(x, 20, PL.World.width - 20), p.radius, 0.75 + i * 0.12, this.dmg * p.dmgMult, 0.25, '#cfe8ff', { group, tickInterval: 99, style: 'icicle' }));
        break;
      }
      case 'beamJudgment': {
        if (a.hasHit) return;
        PL.World.camera.shake(20, 0.5);
        const hb = this.bossHitbox(9999);
        this.hitTargets(hb, player, p, fromRight);
        PL.Particles.spawnExplosion(this.x + this.facing * 150, this.y - 30, 200, '#ffe070');
        PL.Audio.sfx.explosion();
        a.hasHit = true;
        break;
      }
    }
  }

  attackAnim() {
    const a = this.action, p = a.pattern;
    const weapon = PL.SPRITE_SPECS[this.cfg.id].weapon;
    const STYLE = {
      meleeSwing: weapon ? 'swing' : 'punch', aoeSlam: 'slam', dashCharge: 'thrust', groundSpikes: 'raise',
      projectileBarrage: weapon === 'staff' ? 'cast' : 'raise', summonAdds: 'raise', coneBreath: 'breath', cloneSwap: 'swing',
      beamJudgment: a.phase === 'telegraph' ? 'raise' : 'slam', roar: 'roar', maul: 'maul'
    };
    const stage = a.phase === 'telegraph' ? 'windup' : a.phase === 'recovery' ? 'recover' : 'active';
    const dur = a.phase === 'telegraph' ? p.telegraph : a.phase === 'active' ? p.active : p.recovery;
    return { style: STYLE[a.kind] || 'swing', from: 3.4, to: 0.3, stage, u: a.t / Math.max(0.001, dur) };
  }

  isWarning() {
    return !!(this.action && this.action.pattern && this.action.pattern.warning && this.action.phase === 'telegraph');
  }
  warningText() {
    if (!this.action) return '';
    const names = {
      aoeSlam: 'МОЩНЫЙ УДАР!', dashCharge: 'РЫВОК!', groundSpikes: 'ШИПЫ ИЗ ЗЕМЛИ!',
      coneBreath: 'ДЫХАНИЕ ОГНЯ!', beamJudgment: 'СУД НАЧИНАЕТСЯ!'
    };
    return names[this.action.kind] || 'ОПАСНАЯ АТАКА!';
  }
};

// ---------------- Factories ----------------
PL.createEnemy = function (def, x, mult) { return new PL.Enemy(def, x, mult); };
PL.createBoss = function (def, x, mult) { return new PL.Boss(def, x, mult); };
