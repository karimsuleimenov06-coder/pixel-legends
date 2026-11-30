// Ice Taiga (2.0): the first outdoor arena — the Ancient White Bear's forest. Realistic winter, no magic:
// an overcast sky, distant mountains, three parallax layers of snowy spruce forest with haze between them,
// big snow-laden spruces behind the fight, rocks, a fallen log, a hunters' campfire, frozen puddles and drifts.
// Everything is generated as pixel art once per arena; only the parallax offsets, fire and snowfall animate.
window.PL = window.PL || {};

PL.Taiga = (function () {
  const Buf = () => PL.Pixel.Buf;
  const sh = (c, a) => PL.U.shade(c, a);

  const PAL = {
    near: { dark: '#1d3829', mid: '#284a35', light: '#376044', snow: '#f4f8fc', snowS: '#c6d6e6', trunk: '#4a3426', trunkD: '#2c1e16' },
    mid: { dark: '#3f5868', mid: '#4b6676', light: '#587586', snow: '#dfe9f2', snowS: '#bccbda', trunk: '#4e5864', trunkD: '#3e4752' },
    far: { dark: '#7d93a8', mid: '#869bb0', light: '#90a5b9', snow: '#d4e0ea', snowS: '#c0cfdc', trunk: '#7d93a8', trunkD: '#73889c' }
  };
  const SKY = ['#8899ae', '#93a4b8', '#9eaec1', '#aab9ca', '#b6c4d3', '#c2cfdc', '#cdd8e3', '#d7e0e9'];
  const HAZE = '#c9d5e1';

  // One spruce: stacked tiers that flare out, each tier capped with snow; light comes from the upper left.
  function spruce(h, pal, rnd, snowAmount) {
    const W = Math.max(9, Math.round(h * 0.56)) | 1, cx = W >> 1;
    const trunkH = Math.max(3, Math.round(h * 0.09)), crownH = h - trunkH;
    const tiers = h > 120 ? 7 : h > 70 ? 6 : 4;
    const b = new (Buf())(W, h);
    for (let y = 0; y < crownH; y++) {
      const t = y / crownH, tierPos = t * tiers, within = tierPos % 1;
      const maxHalf = (0.1 + 0.9 * t) * (W / 2 - 1);
      let half = maxHalf * (0.5 + 0.5 * within);
      if (within > 0.8) half += (rnd() - 0.5) * 2;
      half = Math.max(0.6, half);
      const tier = Math.floor(tierPos);
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const dx = (x - cx) / Math.max(1, half);
        if (Math.abs(dx) > 1.02) continue;
        let c = dx < -0.35 ? pal.light : dx > 0.45 ? pal.dark : pal.mid;
        // uneven snow cap: thicker on the lit left side, ragged edge, thin on the shaded right
        const n = PL.U.hashNoise(x, tier, h);
        let cap = (0.12 + snowAmount * 0.1) + n * 0.16 - Math.max(0, dx) * 0.12;
        if (dx > 0.6) cap *= 0.45;
        if (within < cap && Math.abs(dx) < 0.97) c = dx > 0.45 ? pal.snowS : pal.snow;
        else if (within < cap + 0.07 && Math.abs(dx) < 0.9) c = pal.dark;                       // shadow under the snow
        else if (within > 0.84 && rnd() < 0.2 * snowAmount) c = pal.snowS;                       // clumps on branch tips
        b.put(x, y, c);
      }
    }
    b.put(cx, 0, pal.snow);
    const tw = W > 40 ? 4 : W > 20 ? 3 : 2;
    b.rect(cx - (tw >> 1), crownH, tw, trunkH, pal.trunk);
    b.rect(cx - (tw >> 1) + tw - 1, crownH, 1, trunkH, pal.trunkD);
    return b;
  }

  function skyCanvas(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    const band = h / SKY.length;
    for (let i = 0; i < SKY.length; i++) {
      g.fillStyle = SKY[i]; g.fillRect(0, Math.floor(i * band), w, Math.ceil(band) + 1);
      if (i + 1 < SKY.length) { // 2-row dither between bands
        g.fillStyle = SKY[i + 1];
        const y = Math.floor((i + 1) * band) - 2;
        for (let x = (i % 2); x < w; x += 2) g.fillRect(x, y, 1, 1);
        for (let x = ((i + 1) % 2); x < w; x += 4) g.fillRect(x, y + 1, 1, 1);
      }
    }
    return c;
  }

  function mountains(w, h, seed) {
    const r = PL.Pixel.rng(seed), b = new (Buf())(w, h);
    // ridge = sum of sines with whole-number periods across the strip, so it tiles seamlessly
    const waves = [[2, 26, r() * 6], [5, 12, r() * 6], [11, 5, r() * 6], [23, 2, r() * 6]];
    for (let px = 0; px < w; px++) {
      let y = h * 0.42;
      for (const [k, a, ph] of waves) y -= Math.sin(px / w * Math.PI * 2 * k + ph) * a;
      const tY = Math.round(Math.max(2, y));
      for (let yy = tY; yy < h; yy++) {
        const depth = yy - tY;
        let c = depth < 9 + ((px * 7) % 5) ? '#e8eff6' : '#a7b6c7';
        if (depth >= 9 && (px * 3 + yy) % 11 === 0) c = '#97a8bb';
        if (depth < 2 && px % 3 === 0) c = '#ffffff';
        b.put(px, yy, c);
      }
    }
    return b.toCanvas();
  }

  function forestStrip(w, h, pal, seed, minH, maxH, spacing, snow) {
    const r = PL.Pixel.rng(seed), b = new (Buf())(w, h);
    for (let x = -20; x < w + 20; x += spacing * (0.6 + r() * 0.8)) {
      const th = Math.round(minH + r() * (maxH - minH));
      const t = spruce(th, pal, r, snow);
      // stamp twice (x and x±w) so the strip tiles without seams
      for (const ox of [0, -w, w]) b.stamp(t, Math.round(x + ox - t.w / 2), h - t.h);
    }
    // dense undergrowth line along the bottom
    for (let x = 0; x < w; x++) { const n = 2 + Math.floor(PL.U.hashNoise(x, seed, 3) * 4); for (let y = h - n; y < h; y++) b.put(x, y, pal.dark); }
    return b.toCanvas();
  }

  // ---------------- near layer: big trees, decor and the ground (scrolls 1:1 with the fight) ----------------
  function rock(r) {
    const w = 16 + Math.floor(r() * 14), h = 8 + Math.floor(r() * 6), b = new (Buf())(w, h + 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x - w / 2) / (w / 2), ny = (y - h) / h;
      if (nx * nx + ny * ny > 1) continue;
      b.put(x, y + 3, ny < -0.55 ? '#f4f8fc' : nx < -0.2 ? '#8d97a3' : '#6f7884');
    }
    for (let x = 2; x < w - 2; x++) if (r() < 0.6) b.put(x, 2 + Math.floor(r() * 2), '#f4f8fc');
    b.outline(-0.6);
    return b.toCanvas();
  }
  function log() {
    const b = new (Buf())(46, 11);
    b.rect(0, 4, 46, 6, '#5a4030'); b.rect(0, 4, 46, 1, '#7a5840'); b.rect(0, 9, 46, 1, '#3a281c');
    for (let x = 3; x < 46; x += 7) b.rect(x, 6, 3, 1, '#4a3224');
    b.rect(42, 4, 4, 6, '#a88a64'); b.put(44, 6, '#7a5a3a'); b.put(43, 7, '#7a5a3a');           // cut end with rings
    for (let x = 1; x < 44; x++) b.put(x, 3 - (x % 5 === 0 ? 1 : 0), '#f4f8fc');                 // snow along the top
    b.rect(0, 1, 30, 2, '#f4f8fc');
    b.outline(-0.65);
    return b.toCanvas();
  }
  function campfireBase() {
    const b = new (Buf())(26, 9);
    for (const [x, y] of [[0, 5], [4, 6], [9, 7], [15, 7], [20, 6], [23, 5]]) { b.rect(x, y - 1, 4, 3, '#7d8794'); b.put(x, y - 1, '#f4f8fc'); }
    b.line(6, 6, 18, 2, '#5a3a22', 2); b.line(6, 2, 19, 6, '#6a4428', 2);
    b.rect(10, 5, 6, 2, '#2a1a12'); b.put(12, 5, '#ff8a2a'); b.put(14, 6, '#ffd04a');
    b.outline(-0.6);
    return b.toCanvas();
  }
  function spearInSnow() {
    const b = new (Buf())(10, 34);
    b.line(2, 33, 7, 4, '#6a4a2e', 1);
    b.polygon([[7, 0], [9, 4], [7, 6], [6, 4]], '#9aa4ae');
    b.put(5, 9, '#8a2a2a'); b.put(6, 8, '#8a2a2a');
    b.outline(-0.6);
    return b.toCanvas();
  }

  function groundStrip(g, ox, oy, W, gy, r) {
    // snow surface with soft drifts, packed snow, then frozen earth
    for (let x = 0; x < W; x++) {
      const drift = Math.round(Math.max(0, Math.sin(x * 0.021) * 3 + Math.sin(x * 0.067 + 1.3) * 1.5));
      g.fillStyle = '#ffffff'; g.fillRect(x, gy - drift + oy, 1, 2 + drift);
      g.fillStyle = '#e9f0f7'; g.fillRect(x, gy + 2 + oy, 1, 4);
      g.fillStyle = (x % 11 < 6) ? '#d6e2ee' : '#dde7f1'; g.fillRect(x, gy + 6 + oy, 1, 6);
      g.fillStyle = '#c2d1e0'; g.fillRect(x, gy + 12 + oy, 1, 3);
      g.fillStyle = '#3e3d4a'; g.fillRect(x, gy + 15 + oy, 1, 50);
    }
    // frozen earth texture: pebbles and ice crystals
    for (let i = 0; i < W * 0.12; i++) {
      const x = Math.floor(r() * W), y = gy + 17 + Math.floor(r() * 44);
      g.fillStyle = r() < 0.6 ? '#4e4c5a' : r() < 0.5 ? '#9cc4e0' : '#2e2d38';
      g.fillRect(x, y + oy, 1 + Math.floor(r() * 2), 1);
    }
    // frozen puddles: glassy ice strips set into the snow surface
    for (let x = 80 + r() * 120; x < W - 60; x += 220 + r() * 260) {
      const w = 26 + Math.floor(r() * 30);
      g.fillStyle = '#b9dcf2'; g.fillRect(Math.round(x), gy + oy, w, 2);
      g.fillStyle = '#e8f6ff'; g.fillRect(Math.round(x) + 3, gy + oy, Math.floor(w * 0.4), 1);
      g.fillStyle = '#8fbfe0'; g.fillRect(Math.round(x) + 1, gy + 2 + oy, w - 2, 1);
    }
  }

  function build(world) {
    const LX0 = -64, ABOVE = 520, BELOW = 64;
    const gy = world.groundY, W = world.width - LX0 * 2, H = ABOVE + BELOW;
    const ox = -LX0, oy = ABOVE - gy;
    const r = PL.Pixel.rng(world.width * 13 + 7);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const put = (img, x, y) => g.drawImage(img, Math.round(x) + ox, Math.round(y) + oy);

    // second row of big spruces (slightly hazier), then the front row
    const back = [];
    for (let x = LX0 + 10; x < world.width - LX0; x += 46 + r() * 50) back.push(x);
    for (const x of back) { const t = spruce(Math.round(130 + r() * 70), PAL.mid, r, 1).toCanvas(); put(t, x - t.width / 2, gy - t.height + 2); }
    for (let x = LX0 + 30; x < world.width - LX0; x += 110 + r() * 120) {
      const t = spruce(Math.round(170 + r() * 80), PAL.near, r, 1.2).toCanvas();
      put(t, x - t.width / 2, gy - t.height + 3);
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 6 + ox, gy - 2 + oy, 12, 2); // snow piled at the trunk
    }
    // decor on the forest floor (behind the fight plane)
    const camp = 70;
    put(campfireBase(), camp - 13, gy - 8);
    put(log(), camp + 18, gy - 10);
    put(spearInSnow(), camp - 40, gy - 33);
    for (let x = 260 + r() * 80; x < world.width - 80; x += 180 + r() * 200) {
      if (r() < 0.55) { const k = rock(r); put(k, x, gy - k.height + 2); } else { const l = log(); put(l, x, gy - 10); }
    }
    groundStrip(g, ox, oy, W, gy, r);

    world._layer = c;
    world._dyn = [{ type: 'campfire', x: camp, y: gy - 9 }];
    world._taiga = {
      sky: null, skyKey: '',
      mountains: mountains(520, 130, 11),
      far: forestStrip(480, 110, PAL.far, 21, 34, 70, 13, 0.6),
      mid: forestStrip(560, 150, PAL.mid, 37, 60, 130, 22, 0.9)
    };
  }

  // Parallax backdrop drawn in world coordinates (the caller already applied the vertical offset).
  function renderBackdrop(ctx, camX, world) {
    const T = world._taiga, gy = world.groundY;
    const top = gy + 48 - PL.VIEW_H - 8;
    const key = PL.VIEW_W + 'x' + (gy - top);
    if (T.skyKey !== key) { T.sky = skyCanvas(PL.VIEW_W, gy - top); T.skyKey = key; }
    ctx.drawImage(T.sky, 0, top);
    const strip = (img, factor, bottom) => {
      const w = img.width, off = -Math.round(camX * factor) % w;
      for (let x = off - w; x < PL.VIEW_W + w; x += w) ctx.drawImage(img, x, bottom - img.height);
    };
    // haze fades in towards its bottom edge so it never shows as a hard horizontal line
    const haze = (y0, h, a) => {
      ctx.fillStyle = HAZE;
      for (let i = 0; i < h; i += 2) { ctx.globalAlpha = a * (i / h); ctx.fillRect(0, y0 + i, PL.VIEW_W, 2); }
      ctx.globalAlpha = 1;
    };
    strip(T.mountains, 0.08, gy - 70);
    haze(gy - 110, 80, 0.35);
    strip(T.far, 0.22, gy - 26);
    haze(gy - 70, 60, 0.3);
    strip(T.mid, 0.5, gy - 4);
    haze(gy - 40, 40, 0.18);
  }

  return { build, renderBackdrop };
})();
