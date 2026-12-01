// Story NPCs and interactable objects (2.1).
// NPCs are drawn with the same sprite engine as fighters: they breathe, turn to face the hero when he comes
// close, can walk to a point during scenes, and show a marker: "!" (has something new), "?" (quest ready).
window.PL = window.PL || {};

PL.NPC = class NPC {
  constructor(id, x, opts) {
    const def = PL.StoryData.NPCS[id];
    this.id = id; this.def = def; this.sprite = def.sprite;
    this.x = x; this.y = PL.World.groundY;
    this.facing = (opts && opts.facing) || -1;
    this.time = Math.random() * 3; this.phase = 0;
    this.target = null; this.speed = 70; this.onArrive = null;
    this.visible = true;
    this.h = PL.CharSprites.height(this.sprite);
    PL.CharSprites.prewarm(this.sprite, [], true);
  }
  walkTo(x, speed) { return new Promise(res => { this.target = x; this.speed = speed || 70; this.onArrive = res; }); }
  update(dt, player) {
    this.time += dt;
    if (this.target != null) {
      const dx = this.target - this.x;
      if (Math.abs(dx) < 2) { this.x = this.target; this.target = null; const r = this.onArrive; this.onArrive = null; if (r) r(); }
      else { this.facing = Math.sign(dx); this.x += Math.sign(dx) * Math.min(Math.abs(dx), this.speed * dt); this.phase += dt * 9; }
    } else if (player && Math.abs(player.x - this.x) < 90) {
      this.facing = player.x > this.x ? 1 : -1;
    }
  }
  render(ctx, camX, marker) {
    if (!this.visible) return;
    const cx = this.x - camX;
    if (cx < -60 || cx > PL.VIEW_W + 60) return;
    const st = { move: this.target != null ? 'run' : 'idle', time: this.time, phase: this.phase };
    PL.CharSprites.drawShadow(ctx, cx, this.y, 20);
    PL.CharSprites.draw(ctx, this.sprite, cx, this.y, this.facing, PL.CharSprites.poseFor(this.sprite, st), false);
    PL.Rig.drawNameTag(ctx, cx, this.y, this.h + 3, this.def.name, this.def.tagColor || '#ffe9a0');
    if (marker) {
      const bob = Math.round(Math.sin(this.time * 4) * 1.5);
      const img = PL.Pixel.text(marker, marker === '?' ? '#8affa8' : '#ffd84a');
      ctx.drawImage(img, Math.round(cx - img.width / 2), Math.round(this.y - this.h - 22 - img.height + bob));
    }
  }
};

// Things the hero can interact with that are not people: doors, herbs, chests, hidden caches, old stones.
PL.Interactable = class Interactable {
  constructor(def) {
    Object.assign(this, def);
    this.y = PL.World.groundY;
    this.time = Math.random() * 3;
  }
  render(ctx, camX) {
    const cx = Math.round(this.x - camX);
    if (cx < -60 || cx > PL.VIEW_W + 60 || this.hidden) return;
    this.time += 1 / 60;
    const art = PL.StoryArt && PL.StoryArt[this.art];
    if (art) { const img = art(); ctx.drawImage(img, cx - (img.width >> 1), this.y - img.height); }
    // a faint glint so pickups and caches can be noticed without giving them away from afar
    if (this.glint && Math.floor(this.time * 2.2) % 3 === 0) {
      ctx.fillStyle = '#fff6c8';
      const gx = cx + (this.glintDx || 0), gy = this.y - (this.glintDy || 8);
      ctx.fillRect(gx, gy - 1, 1, 3); ctx.fillRect(gx - 1, gy, 3, 1);
      PL.Lighting.add(this.x, this.y - 8, 18, 0.25, true);
    }
  }
};
