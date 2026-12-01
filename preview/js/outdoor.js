// Outdoor story locations (2.1): a summer forest road in a storm, the Misty Forest, meadows and the village of
// Tikhiy Brod. Same approach as the Ice Taiga (taiga.js): a sky, parallax tree layers with haze, and a static
// near layer (trees, buildings, props, ground) generated once as pixel art. The taiga itself is not touched.
window.PL = window.PL || {};

PL.Outdoor = (function () {
  const Buf = () => PL.Pixel.Buf;
  const LX0 = -64, ABOVE = 520, BELOW = 64;

  const STYLES = {
    storm: { sky: ['#1c2230', '#222a3a', '#283244', '#2e384a', '#343e50', '#3a4456', '#40495a', '#454e5e'], haze: '#4a5466',
      far: { leaf: '#2a3542', dark: '#222c38', light: '#323e4c' }, mid: { leaf: '#24352c', dark: '#1c2a22', light: '#2c4034' },
      near: { leaf: '#2a4a30', dark: '#1e3624', light: '#386040', trunk: '#3a2a1e', trunkD: '#24180f' },
      grass: ['#3a5a30', '#2e4a26', '#24381e'], dirt: ['#4a3a2a', '#3a2c20'], road: true },
    mist: { sky: ['#8c9a98', '#96a3a0', '#a0aca8', '#aab4b0', '#b3bcb8', '#bcc4c0', '#c4cbc7', '#cbd1ce'], haze: '#c3cbc6',
      far: { leaf: '#8d9b96', dark: '#84928e', light: '#96a39e' }, mid: { leaf: '#5d7068', dark: '#52645c', light: '#687c73' },
      near: { leaf: '#2f4a38', dark: '#243b2c', light: '#3e5e47', trunk: '#4a3a2c', trunkD: '#30241a' },
      grass: ['#4a6a40', '#3c5834', '#30462a'], dirt: ['#4e4034', '#3e3228'], fern: true },
    meadow: { sky: ['#6fa2d8', '#7aabdc', '#86b4e0', '#92bde4', '#9ec6e8', '#aacfec', '#b6d8ef', '#c2e0f2'], haze: '#cfe2ee',
      far: { leaf: '#7c9eb0', dark: '#7394a6', light: '#86a8ba' }, mid: { leaf: '#4f7a54', dark: '#43694a', light: '#5d8a60' },
      near: { leaf: '#3f6e3c', dark: '#315a30', light: '#55884c', trunk: '#5a4230', trunkD: '#3a2a1e' },
      grass: ['#6aa04a', '#5a8a3e', '#4a7434'], dirt: ['#8a6a44', '#6e5234'], road: true, flowers: true },
    village: { sky: ['#78a8d8', '#82b0dc', '#8cb8e0', '#96c0e4', '#a2c8e8', '#aed0ec', '#bad8ef', '#c6e0f2'], haze: '#d2e4ee',
      far: { leaf: '#7f9fb0', dark: '#7696a8', light: '#88a8b9' }, mid: { leaf: '#55805a', dark: '#486e4e', light: '#62906a' },
      near: { leaf: '#3f6e3c', dark: '#315a30', light: '#55884c', trunk: '#5a4230', trunkD: '#3a2a1e' },
      grass: ['#6aa04a', '#5a8a3e', '#4a7434'], dirt: ['#9a7a50', '#7e6240'], road: true, flowers: true },
    // 2.1 part 2: an evening road to the Old Crypt, and the quarry in front of the Fire Mines
    dusk: { sky: ['#2a2240', '#382a4e', '#4a3258', '#5e3a5e', '#7a465e', '#965460', '#b0645e', '#c47a5e'], haze: '#6a4a60',
      far: { leaf: '#3e3048', dark: '#362a40', light: '#463852' }, mid: { leaf: '#2e2a36', dark: '#26222e', light: '#36323e' },
      near: { leaf: '#263228', dark: '#1c261e', light: '#324034', trunk: '#3a2c24', trunkD: '#241a14' },
      grass: ['#3e4a34', '#323c2a', '#283020'], dirt: ['#4a3e34', '#3a3028'], road: true },
    quarry: { sky: ['#8a9cb0', '#94a4b6', '#9eacbc', '#a8b4c2', '#b4bcc6', '#c0c4c8', '#cacac6', '#d2cec4'], haze: '#c8c2b8',
      far: { leaf: '#8a8a88', dark: '#7e7e7e', light: '#969694' }, mid: { leaf: '#5e6a58', dark: '#525c4e', light: '#6a7664' },
      near: { leaf: '#3e5a3a', dark: '#30482e', light: '#4e6e48', trunk: '#5a4230', trunkD: '#3a2a1e' },
      grass: ['#7a8a58', '#68784a', '#56643e'], dirt: ['#8a7a64', '#6e604e'], road: true, rocky: true },
    // 2.1 part 3: the edge of the Void Ruins (a rift glows in the sky) and the high path to the Sky Ruins
    void: { sky: ['#0c0814', '#120c1e', '#1a1028', '#221432', '#2c183e', '#381c4a', '#442256', '#502862'], haze: '#3a2050',
      far: { leaf: '#2a1a3a', dark: '#22142e', light: '#342246' }, mid: { leaf: '#1e1428', dark: '#180e20', light: '#281c34' },
      near: { leaf: '#2a2034', dark: '#1e1626', light: '#3a2c48', trunk: '#2a2030', trunkD: '#1a1420' },
      grass: ['#3a2e4a', '#2e243c', '#241c30'], dirt: ['#2e2636', '#221c28'], rift: true },
    peaks: { sky: ['#4a86d0', '#5a92d6', '#6a9edc', '#7aaae2', '#8ab6e6', '#9ac2ea', '#aaceee', '#bad8f0'], haze: '#e8f0f8',
      far: { leaf: '#b8c8d8', dark: '#aabccc', light: '#c8d6e4' }, mid: { leaf: '#5a7a72', dark: '#4e6c66', light: '#6a8a80' },
      near: { leaf: '#3a5a4a', dark: '#2c4a3c', light: '#4a6e5a', trunk: '#4a3a2e', trunkD: '#2e2218' },
      grass: ['#eef3f8', '#c8d2dc', '#a8b4c0'], dirt: ['#6e727a', '#5e626a'] }
  };

  // ---------------- trees ----------------
  function spruce(h, pal, rnd) {
    const W = Math.max(9, Math.round(h * 0.5)) | 1, cx = W >> 1, trunkH = Math.max(3, Math.round(h * 0.09)), crownH = h - trunkH, tiers = h > 100 ? 6 : 4;
    const b = new (Buf())(W, h);
    for (let y = 0; y < crownH; y++) {
      const t = y / crownH, within = (t * tiers) % 1;
      let half = (0.1 + 0.9 * t) * (W / 2 - 1) * (0.5 + 0.5 * within);
      if (within > 0.8) half += (rnd() - 0.5) * 2;
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const dx = (x - cx) / Math.max(1, half);
        if (Math.abs(dx) > 1.02) continue;
        b.put(x, y, dx < -0.35 ? pal.light : dx > 0.45 ? pal.dark : pal.leaf);
      }
    }
    b.rect(cx - 1, crownH, 3, trunkH, pal.trunk || pal.dark);
    return b;
  }
  function leafy(h, pal, rnd) {
    const W = Math.round(h * 0.8) | 1, cx = W >> 1, trunkH = Math.round(h * 0.38), b = new (Buf())(W, h);
    const tw = Math.max(2, Math.round(h * 0.07));
    b.rect(cx - (tw >> 1), h - trunkH, tw, trunkH, pal.trunk || pal.dark);
    if (pal.trunkD) b.rect(cx - (tw >> 1) + tw - 1, h - trunkH, 1, trunkH, pal.trunkD);
    const blobs = 5 + Math.floor(rnd() * 3);
    for (let i = 0; i < blobs; i++) {
      const bx = cx + (rnd() - 0.5) * W * 0.55, by = h * 0.18 + rnd() * h * 0.38, r = h * (0.16 + rnd() * 0.1);
      for (let y = Math.floor(by - r); y <= by + r; y++) for (let x = Math.floor(bx - r); x <= bx + r; x++) {
        const dx = (x - bx) / r, dy = (y - by) / r;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1) continue;
        if (r2 > 0.9 && PL.U.hashNoise(x >> 1, y >> 1, h) < 0.35) continue; // ragged leafy edge (2px clumps, not noise)
        // light from the upper left; dithered steps between tones, scattered leaf clumps
        const sh = dx * 0.55 + dy * 0.75 + (PL.U.hashNoise(x >> 1, y >> 1, 7) - 0.5) * 0.3;
        const dith = (x + y) & 1;
        let c = sh < -0.45 ? pal.light : sh < -0.3 ? (dith ? pal.light : pal.leaf) : sh > 0.5 ? pal.dark : sh > 0.32 ? (dith ? pal.dark : pal.leaf) : pal.leaf;
        if (PL.U.hashNoise(x >> 2, y >> 1, 13) > 0.9) c = sh < 0 ? pal.leaf : pal.dark;
        b.put(x, y, c);
      }
    }
    return b;
  }

  function skyCanvas(cols, w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), band = h / cols.length;
    for (let i = 0; i < cols.length; i++) {
      g.fillStyle = cols[i]; g.fillRect(0, Math.floor(i * band), w, Math.ceil(band) + 1);
      if (i + 1 < cols.length) { g.fillStyle = cols[i + 1]; const y = Math.floor((i + 1) * band) - 2; for (let x = i % 2; x < w; x += 2) g.fillRect(x, y, 1, 1); }
    }
    return c;
  }
  function strip(w, h, pal, seed, minH, maxH, spacing, mix) {
    const r = PL.Pixel.rng(seed), b = new (Buf())(w, h);
    for (let x = -20; x < w + 20; x += spacing * (0.6 + r() * 0.8)) {
      const th = Math.round(minH + r() * (maxH - minH));
      const t = r() < mix ? leafy(th, pal, r) : spruce(th, pal, r);
      for (const ox of [0, -w, w]) b.stamp(t, Math.round(x + ox - t.w / 2), h - t.h);
    }
    for (let x = 0; x < w; x++) { const n = 2 + Math.floor(PL.U.hashNoise(x, seed, 3) * 4); for (let y = h - n; y < h; y++) b.put(x, y, pal.dark); }
    return b.toCanvas();
  }

  // ---------------- village art ----------------
  function house(kind, rnd) {
    const W = kind === 'tavern' ? 124 : kind === 'smithy' ? 108 : kind === 'library' ? 96 : 88;
    const H = kind === 'tavern' ? 84 : 70, b = new (Buf())(W + 8, H + 40);
    const wall = kind === 'smithy' ? ['#8a8a92', '#a2a2aa', '#6e6e78'] : ['#c8a878', '#dcc092', '#a88a5e'];
    const roof = kind === 'tavern' ? ['#8a3a2a', '#a84a34', '#6a2a1e'] : kind === 'smithy' ? ['#4a4a52', '#5c5c66', '#36363e'] : kind === 'library' ? ['#3a4a7a', '#4a5c94', '#2a365c'] : ['#a8763a', '#c48c48', '#865a2a'];
    const ox = 4, top = 40, wh = H;
    // walls (timber frame for houses, stone for the smithy)
    for (let y = 0; y < wh; y++) for (let x = 0; x < W; x++) {
      let c = wall[0];
      if (kind === 'smithy') { const row = Math.floor(y / 5), off = row % 2 ? 4 : 0; if (y % 5 === 4 || (x + off) % 9 === 8) c = wall[2]; else if (PL.U.hashNoise(x, y, 9) > 0.8) c = wall[1]; }
      else { if (x % 22 < 2 || y % 24 < 2) c = '#6a4a2e'; else if (y < 3) c = wall[1]; }
      b.put(ox + x, top + y, c);
    }
    // roof
    b.polygon([[ox - 4, top + 1], [ox + W / 2, 2], [ox + W + 4, top + 1]], roof[0]);
    for (let y = 4; y < top; y += 4) { const half = (y / top) * (W / 2 + 4); b.line(ox + W / 2 - half, y, ox + W / 2 + half, y, roof[2], 1); }
    b.line(ox - 4, top + 1, ox + W / 2, 2, roof[1], 2);
    // chimney
    b.rect(ox + W - 18, 6, 7, 16, '#7a6a64'); b.rect(ox + W - 19, 5, 9, 2, '#5e504a');
    // door (centre) and windows with warm light
    const dw = kind === 'tavern' ? 20 : 16, dh = 32, dx = ox + Math.round(W / 2 - dw / 2), dy = top + wh - dh;
    b.rect(dx - 1, dy - 1, dw + 2, dh + 1, '#4a3020'); b.rect(dx, dy, dw, dh, '#7a5434'); b.rect(dx + dw - 4, dy + 16, 2, 2, '#e0b040');
    for (let x = dx + 2; x < dx + dw; x += 4) b.rect(x, dy + 1, 1, dh - 2, '#6a462a');
    for (const wx of [ox + 10, ox + W - 26]) { b.rect(wx - 1, top + 14, 18, 16, '#4a3020'); b.rect(wx, top + 15, 16, 14, '#ffd987'); b.rect(wx + 7, top + 15, 2, 14, '#4a3020'); b.rect(wx, top + 21, 16, 2, '#4a3020'); b.rect(wx - 2, top + 30, 20, 2, '#6a4428'); }
    // signboards
    if (kind === 'tavern') { b.rect(dx + dw + 6, top + 4, 18, 10, '#6a4428'); b.rect(dx + dw + 8, top + 6, 14, 6, '#c8a060'); b.rect(dx + dw + 12, top + 7, 6, 4, '#8a5a2a'); }
    if (kind === 'smithy') { b.rect(dx + dw + 6, top + 4, 16, 10, '#4a3020'); b.rect(dx + dw + 9, top + 7, 10, 2, '#b8c0cc'); b.rect(dx + dw + 13, top + 6, 2, 6, '#b8c0cc'); }
    if (kind === 'library') { b.rect(dx + dw + 5, top + 4, 14, 10, '#2a365c'); b.rect(dx + dw + 7, top + 6, 10, 6, '#e8e0c8'); b.rect(dx + dw + 11, top + 6, 1, 6, '#2a365c'); }
    b.outline(-0.7);
    return { img: b.toCanvas(), doorX: dx + dw / 2, w: W + 8 };
  }
  function fence(len) {
    const b = new (Buf())(len, 14);
    for (let x = 0; x < len; x += 8) { b.rect(x, 0, 3, 14, '#8a6a44'); b.put(x + 1, 0, '#a8845a'); }
    b.rect(0, 4, len, 2, '#7a5a38'); b.rect(0, 9, len, 2, '#7a5a38');
    b.outline(-0.65);
    return b.toCanvas();
  }
  function well() {
    const b = new (Buf())(30, 34);
    b.rect(2, 20, 26, 14, '#8a8a92'); for (let x = 2; x < 28; x += 6) b.rect(x, 20, 1, 14, '#6e6e78'); b.rect(2, 20, 26, 2, '#a2a2aa');
    b.rect(5, 4, 2, 17, '#6a4428'); b.rect(23, 4, 2, 17, '#6a4428');
    b.polygon([[0, 6], [15, 0], [30, 6]], '#a8763a'); b.rect(7, 9, 16, 1, '#4a3020'); b.rect(14, 10, 2, 6, '#8a8a92');
    b.outline(-0.7);
    return b.toCanvas();
  }
  function stall() {
    const b = new (Buf())(40, 32);
    b.rect(3, 10, 2, 22, '#6a4428'); b.rect(35, 10, 2, 22, '#6a4428');
    for (let x = 0; x < 40; x++) b.rect(x, 4 + (x % 8 < 4 ? 0 : 1), 1, 7, x % 8 < 4 ? '#c83a3a' : '#f0e8d8');
    b.rect(2, 20, 36, 3, '#8a5a30'); b.rect(2, 23, 36, 9, '#6a4428');
    for (const [x, c] of [[6, '#e0402a'], [11, '#f0c040'], [16, '#e0402a'], [24, '#6ab04a'], [29, '#f0c040']]) b.rect(x, 17, 4, 3, c);
    b.outline(-0.7);
    return b.toCanvas();
  }
  function windmill() {
    const b = new (Buf())(76, 110);
    b.polygon([[26, 108], [50, 108], [45, 36], [31, 36]], '#d8c8a8');
    for (let y = 44; y < 108; y += 10) b.line(30, y, 46, y, '#b8a888', 1);
    b.polygon([[27, 38], [38, 22], [49, 38]], '#8a5a34');
    b.rect(34, 90, 8, 18, '#6a4428'); b.rect(35, 56, 6, 7, '#ffd987');
    const cx = 38, cy = 34;
    for (const a of [0.3, 1.87, 3.44, 5.01]) {
      const ex = cx + Math.cos(a) * 34, ey = cy + Math.sin(a) * 34;
      b.line(cx, cy, ex, ey, '#6a4428', 2);
      const px = -Math.sin(a), py = Math.cos(a);
      b.polygon([[cx + Math.cos(a) * 8 + px * 2, cy + Math.sin(a) * 8 + py * 2], [ex + px * 7, ey + py * 7], [ex, ey], [cx + Math.cos(a) * 8, cy + Math.sin(a) * 8]], '#efe6d4');
    }
    b.rect(36, 32, 5, 5, '#4a3020');
    b.outline(-0.7);
    return b.toCanvas();
  }
  function bush(r) {
    const w = 20 + Math.floor(r() * 12), h = 12 + Math.floor(r() * 6), b = new (Buf())(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x - w / 2) / (w / 2), ny = (y - h) / h;
      if (nx * nx + ny * ny > 1) continue;
      b.put(x, y, ny < -0.6 && nx < 0.2 ? '#5e9a50' : nx > 0.5 ? '#2e5a2c' : '#447a3c');
    }
    b.outline(-0.65);
    return b.toCanvas();
  }
  function stone(r, mossy) {
    const w = 14 + Math.floor(r() * 10), h = 8 + Math.floor(r() * 5), b = new (Buf())(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x - w / 2) / (w / 2), ny = (y - h) / h;
      if (nx * nx + ny * ny > 1) continue;
      b.put(x, y, mossy && ny < -0.5 ? '#5a7a46' : nx < -0.2 ? '#8d929a' : '#6f747e');
    }
    b.outline(-0.6);
    return b.toCanvas();
  }

  function ground(g, ox, oy, W, gy, S, r, roadSpans) {
    for (let x = 0; x < W; x++) {
      const wx = x - ox;
      const onRoad = S.road && roadSpans.some(([a, b]) => wx >= a && wx <= b);
      const bump = Math.round(Math.max(0, Math.sin(x * 0.05) * 1.5 + Math.sin(x * 0.17 + 1) * 1));
      if (onRoad) {
        g.fillStyle = S.dirt[0]; g.fillRect(x, gy + oy, 1, 4);
        g.fillStyle = (x * 7) % 13 < 2 ? S.dirt[1] : S.dirt[0]; g.fillRect(x, gy + 1 + oy, 1, 1);
      } else {
        g.fillStyle = S.grass[0]; g.fillRect(x, gy - bump + oy, 1, 3 + bump);
        if ((x * 5) % 7 === 0) { g.fillStyle = S.grass[0]; g.fillRect(x, gy - bump - 2 + oy, 1, 2); }
        if (S.fern && (x * 11) % 23 === 0) { g.fillStyle = S.near.light; g.fillRect(x, gy - 4 + oy, 1, 4); g.fillRect(x - 1, gy - 3 + oy, 1, 1); g.fillRect(x + 1, gy - 3 + oy, 1, 1); }
        if (S.flowers && (x * 13) % 37 === 0) { g.fillStyle = ['#f0e040', '#f07aa0', '#ffffff'][x % 3]; g.fillRect(x, gy - 3 + oy, 2, 2); }
      }
      g.fillStyle = S.grass[1]; g.fillRect(x, gy + 3 + oy, 1, 4);
      g.fillStyle = S.dirt[1]; g.fillRect(x, gy + 7 + oy, 1, 58);
    }
    for (let i = 0; i < W * 0.1; i++) {
      const x = Math.floor(r() * W), y = gy + 9 + Math.floor(r() * 50);
      g.fillStyle = r() < 0.6 ? S.dirt[0] : '#2e241a'; g.fillRect(x, y + oy, 1 + Math.floor(r() * 2), 1);
    }
  }

  function build(world, th) {
    const S = STYLES[th.style], o = world._opts || {};
    const gy = world.groundY, W = world.width - LX0 * 2, H = ABOVE + BELOW;
    const ox = -LX0, oy = ABOVE - gy;
    const r = PL.Pixel.rng(world.width * 31 + th.style.length * 7 + (o.seed || 0));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const put = (img, x, y) => g.drawImage(img, Math.round(x) + ox, Math.round(y) + oy);
    const dyn = [];

    // big trees behind the play area (fewer in the village and meadows)
    const density = th.style === 'mist' ? 1 : th.style === 'storm' ? 0.8 : th.style === 'dusk' ? 0.45 : th.style === 'quarry' ? 0.2 : th.style === 'void' ? 0.3 : th.style === 'peaks' ? 0.25 : 0.35;
    for (let x = LX0 + 10; x < world.width - LX0; x += (60 + r() * 70) / density) {
      if (o.clearings && o.clearings.some(([a, b]) => x > a && x < b)) continue;
      const th2 = Math.round(110 + r() * 110);
      const t = (r() < (th.style === 'mist' ? 0.55 : 0.6) ? spruce(th2, S.near, r) : leafy(th2, S.near, r)).toCanvas();
      put(t, x - t.width / 2, gy - t.height + 2);
    }
    // buildings and props from the location description
    const doors = {};
    for (const bld of o.buildings || []) {
      if (bld.kind === 'windmill') { const m = windmill(); put(m, bld.x - 38, gy - m.height + 2); continue; }
      if (bld.kind === 'crypt') { const m = mausoleum(); put(m, bld.x - m.width / 2, gy - m.height + 1); continue; }
      if (bld.kind === 'cathedral') { const m = cathedralFront(); put(m, bld.x - m.width / 2, gy - m.height + 1); continue; }
      if (bld.kind === 'mine') { const m = mineEntrance(); put(m, bld.x - m.width / 2, gy - m.height + 1); continue; }
      const hs = house(bld.kind, r);
      put(hs.img, bld.x - hs.doorX, gy - hs.img.height + 1);
      doors[bld.kind] = bld.x;
    }
    for (const p of o.props || []) {
      const img = p.kind === 'fence' ? fence(p.len || 60) : p.kind === 'well' ? well() : p.kind === 'stall' ? stall() : p.kind === 'bush' ? bush(r) : p.kind === 'stone' ? stone(r, th.style === 'mist')
        : p.kind === 'ruin' ? ruinColumn(r, th.style === 'void' ? ['#4a3e5a', '#5e5070', '#2e2638'] : ['#b8c0cc', '#d4dae2', '#8a929e'])
        : p.kind === 'voidcrystal' ? voidCrystal(r)
        : p.kind === 'grave' ? grave(r) : p.kind === 'deadtree' ? deadTree(r) : p.kind === 'minecart' ? mineCart() : p.kind === 'rocks' ? rockPile(r) : p.kind === 'torch' ? torchPost() : null;
      if (img) put(img, p.x - img.width / 2, gy - img.height + 1);
      if (p.kind === 'torch') dyn.push({ type: 'torch', x: p.x - 3, y: gy - 38 });
      if (p.kind === 'voidcrystal') dyn.push({ type: 'glow', x: p.x, y: gy - 10, color: '#b04aff', r: 46, i: 0.5 });
      if (p.kind === 'campfire') { put(campfire(), p.x - 13, gy - 8); dyn.push({ type: 'campfire', x: p.x, y: gy - 9 }); }
    }
    if (!o.noBushes) for (let x = 40 + r() * 80; x < world.width - 40; x += 90 + r() * 160) { if (!(o.clearings || []).some(([a, b]) => x > a && x < b)) { const k = bush(r); put(k, x - k.width / 2, gy - k.height + 2); } }
    ground(g, ox, oy, W, gy, S, r, o.road || (S.road ? [[-200, world.width + 200]] : []));

    world._layer = c;
    world._dyn = dyn;
    world._out = {
      style: th.style, S,
      far: strip(480, 110, Object.assign({ trunk: S.far.dark }, S.far), 41 + th.style.length, 40, 80, 14, th.style === 'mist' ? 0.3 : 0.6),
      mid: strip(560, 150, Object.assign({ trunk: S.mid.dark }, S.mid), 57 + th.style.length, 60, 130, 22, th.style === 'mist' ? 0.35 : 0.6),
      sky: null, skyKey: '', flash: 0
    };
  }

  // ---- part 2 art: graveyard, mausoleum, mine entrance, quarry props ----
  function grave(r) {
    const tall = r() < 0.5, w = tall ? 12 : 14, h = tall ? 20 : 14, b = new (Buf())(w + 2, h + 2);
    if (r() < 0.25) { b.rect(5, 2, 3, h, '#7a7e86'); b.rect(1, 6, 11, 3, '#7a7e86'); b.rect(5, 2, 1, h, '#9aa0a8'); } // cross
    else {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const nx = (x - w / 2) / (w / 2), ny = y < 5 ? (5 - y) / 5 : 0; if (nx * nx + ny * ny > 1) continue; b.put(x + 1, y + 2, nx < -0.3 ? '#9aa0a8' : nx > 0.5 ? '#5e626a' : '#7a7e86'); }
      b.rect(4, 8, w - 6, 1, '#4a4e56'); b.rect(5, 11, w - 8, 1, '#4a4e56');
    }
    b.put(2, h + 1, '#3e4a34'); b.put(w - 1, h + 1, '#3e4a34');
    b.outline(-0.7); return b.toCanvas();
  }
  function deadTree(r) {
    const h = 70 + Math.floor(r() * 50), b = new (Buf())(60, h), cx = 30;
    b.rect(cx - 2, 20, 4, h - 20, '#3a2e28'); b.rect(cx - 2, 20, 1, h - 20, '#4e3e34');
    const branch = (x, y, len, dir, depth) => {
      const ex = x + dir * len * 0.8, ey = y - len * 0.6;
      b.line(x, y, ex, ey, '#3a2e28', depth > 1 ? 2 : 1);
      if (depth > 0) { branch(ex, ey, len * 0.6, dir, depth - 1); branch(ex, ey, len * 0.5, -dir, depth - 1); }
    };
    branch(cx, 40, 18, -1, 2); branch(cx, 30, 16, 1, 2); branch(cx, 22, 12, -1, 1);
    b.outline(-0.6); return b.toCanvas();
  }
  function mausoleum() {
    const W = 104, H = 96, b = new (Buf())(W, H);
    for (let y = 30; y < H; y++) for (let x = 8; x < W - 8; x++) {
      const row = Math.floor(y / 6), off = row % 2 ? 5 : 0;
      b.put(x, y, (y % 6 === 5 || (x + off) % 11 === 10) ? '#3e3a46' : PL.U.hashNoise(x, y, 4) > 0.85 ? '#7a7684' : '#625e6e');
    }
    b.polygon([[0, 32], [W / 2, 2], [W, 32]], '#4e4a5a'); b.line(0, 32, W / 2, 2, '#6e6a7a', 2);
    for (const px of [16, W - 24]) { b.rect(px, 34, 8, H - 34, '#7a7684'); b.rect(px, 34, 2, H - 34, '#9a96a4'); b.rect(px - 2, 32, 12, 3, '#8a8694'); }
    b.rect(W / 2 - 14, H - 44, 28, 44, '#1a1620'); b.rect(W / 2 - 16, H - 46, 32, 3, '#8a8694');
    b.rect(W / 2 - 1, H - 44, 2, 44, '#0e0c12');
    b.rect(W / 2 - 6, 12, 12, 12, '#3a3646'); b.put(W / 2 - 2, 16, '#c8d0ff'); b.put(W / 2 + 1, 16, '#c8d0ff'); // skull relief eyes
    b.outline(-0.75); return b.toCanvas();
  }
  function mineEntrance() {
    const W = 110, H = 90, b = new (Buf())(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const nx = (x - W / 2) / (W / 2), ny = (H - y) / H;
      if (nx * nx * 0.9 + (1 - ny) * 0 > 1 || ny > 1 - Math.abs(nx) * 0.35) continue;
      b.put(x, y, PL.U.hashNoise(x >> 1, y >> 1, 3) > 0.7 ? '#8a7e70' : nx < -0.2 ? '#7a6e62' : '#6a5e54');
    }
    b.rect(W / 2 - 22, H - 50, 44, 50, '#120c0a');
    b.rect(W / 2 - 26, H - 54, 6, 54, '#7a5434'); b.rect(W / 2 + 20, H - 54, 6, 54, '#7a5434'); b.rect(W / 2 - 28, H - 58, 56, 6, '#8a6440');
    b.rect(W / 2 - 26, H - 54, 2, 54, '#9a7450'); b.rect(W / 2 - 28, H - 58, 56, 1, '#a8845a');
    b.outline(-0.75); return b.toCanvas();
  }
  function mineCart() {
    const b = new (Buf())(30, 18);
    b.polygon([[0, 2], [30, 2], [26, 13], [4, 13]], '#5e626a'); b.rect(2, 2, 26, 2, '#7a7e86');
    for (let x = 4; x < 27; x += 4) b.rect(x, 5, 1, 7, '#4a4e56');
    b.rect(5, 0, 6, 3, '#e07a2a'); b.rect(12, 0, 7, 2, '#8a6a4a'); b.rect(20, 0, 5, 3, '#e07a2a');
    for (const cx of [8, 22]) { b.rect(cx - 3, 13, 6, 5, '#2e2e34'); b.put(cx, 15, '#8a8e96'); }
    b.outline(-0.7); return b.toCanvas();
  }
  function rockPile(r) {
    const b = new (Buf())(40, 20);
    for (let i = 0; i < 6; i++) {
      const cx = 6 + r() * 28, cy = 12 + r() * 6, rr = 4 + r() * 5;
      for (let y = Math.floor(cy - rr); y < 20; y++) for (let x = Math.floor(cx - rr); x <= cx + rr; x++) {
        const dx = (x - cx) / rr, dy = (y - cy) / rr; if (dx * dx + dy * dy > 1) continue;
        b.put(x, y, dx < -0.3 && dy < 0 ? '#a49a8e' : dx > 0.4 ? '#6e665c' : '#8a8074');
      }
    }
    b.outline(-0.65); return b.toCanvas();
  }
  function ruinColumn(r, pal) {
    const h = 40 + Math.floor(r() * 40), b = new (Buf())(20, h + 4), broken = r() < 0.6;
    for (let x = 4; x < 16; x++) {
      const top = broken ? 4 + Math.floor(PL.U.hashNoise(x >> 1, h, 5) * 9) : 4;
      b.rect(x, top, 1, h + 4 - top, x < 7 ? pal[1] : x > 12 ? pal[2] : pal[0]);
    }
    for (let y = 14; y < h; y += 9) b.rect(4, y, 12, 1, pal[2]);
    if (!broken) b.rect(2, 2, 16, 3, pal[1]);
    b.rect(1, h + 1, 18, 3, pal[2]);
    b.outline(-0.7); return b.toCanvas();
  }
  function voidCrystal(r) {
    const h = 16 + Math.floor(r() * 14), b = new (Buf())(14, h);
    b.polygon([[7, 0], [12, h * 0.45], [9, h], [4, h], [2, h * 0.45]], '#8a3ad0');
    b.polygon([[7, 0], [7, h], [4, h], [2, h * 0.45]], '#c070ff');
    b.put(6, 3, '#f0d0ff'); b.put(6, 4, '#f0d0ff');
    b.outline(-0.6); return b.toCanvas();
  }
  function cathedralFront() {
    const W = 170, H = 190, b = new (Buf())(W, H), cx = W / 2;
    const stoneAt = (x, y) => { const row = Math.floor(y / 6), off = row % 2 ? 6 : 0; return (y % 6 === 5 || (x + off) % 13 === 12) ? '#4a4658' : PL.U.hashNoise(x >> 1, y >> 1, 8) > 0.82 ? '#7e7a8e' : '#6a6678'; };
    for (let y = 70; y < H; y++) for (let x = 12; x < W - 12; x++) b.put(x, y, stoneAt(x, y));
    // central tower and spire
    for (let y = 30; y < 70; y++) for (let x = cx - 24; x < cx + 24; x++) b.put(x, y, stoneAt(x, y));
    b.polygon([[cx - 28, 32], [cx, 0], [cx + 28, 32]], '#3e3a4c'); b.line(cx - 28, 32, cx, 0, '#5e5a6e', 2); b.rect(cx - 1, 0, 2, 8, '#c8a040');
    // side gables
    b.polygon([[8, 72], [cx - 30, 46], [cx - 30, 72]], '#3e3a4c'); b.polygon([[W - 8, 72], [cx + 30, 46], [cx + 30, 72]], '#3e3a4c');
    // rose window
    for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) {
      const d = Math.hypot(x, y); if (d > 14) continue;
      const a = Math.atan2(y, x), seg = Math.floor((a + Math.PI) / (Math.PI / 4));
      b.put(cx + x, 52 + y, d > 12.5 ? '#3a3646' : d < 3 ? '#ffd870' : ['#c83a5a', '#3a6ad0', '#e0b040', '#2a9a7a', '#8a3ad0', '#c83a5a', '#3a6ad0', '#e0b040'][seg]);
    }
    // tall windows and the portal
    for (const wx of [30, W - 44]) { b.rect(wx, 96, 14, 40, '#2a2636'); b.rect(wx + 2, 100, 10, 34, '#6a4ab0'); b.rect(wx + 6, 100, 2, 34, '#2a2636'); b.polygon([[wx, 96], [wx + 7, 88], [wx + 14, 96]], '#2a2636'); }
    b.rect(cx - 20, H - 58, 40, 58, '#2a1e18'); b.polygon([[cx - 20, H - 58], [cx, H - 76], [cx + 20, H - 58]], '#2a1e18');
    b.rect(cx - 17, H - 56, 34, 56, '#5a3a22'); b.rect(cx - 1, H - 56, 2, 56, '#2a1e18'); b.rect(cx - 6, H - 30, 3, 3, '#e0b040'); b.rect(cx + 3, H - 30, 3, 3, '#e0b040');
    b.rect(cx - 26, H - 4, 52, 4, '#8a8694');
    b.outline(-0.75); return b.toCanvas();
  }
  function torchPost() {
    const b = new (Buf())(8, 34);
    b.rect(3, 6, 2, 28, '#5a3a22'); b.rect(1, 4, 6, 3, '#4a4e56');
    b.outline(-0.6); return b.toCanvas();
  }

  function campfire() {
    const b = new (Buf())(26, 9);
    for (const [x, y] of [[0, 5], [4, 6], [9, 7], [15, 7], [20, 6], [23, 5]]) b.rect(x, y - 1, 4, 3, '#7d8794');
    b.line(6, 6, 18, 2, '#5a3a22', 2); b.line(6, 2, 19, 6, '#6a4428', 2);
    b.rect(10, 5, 6, 2, '#2a1a12'); b.put(12, 5, '#ff8a2a'); b.put(14, 6, '#ffd04a');
    b.outline(-0.6);
    return b.toCanvas();
  }

  function renderBackdrop(ctx, camX, world) {
    const T = world._out, S = T.S, gy = world.groundY;
    const top = gy + 48 - PL.VIEW_H - 8;
    const key = PL.VIEW_W + 'x' + (gy - top);
    if (T.skyKey !== key) { T.sky = skyCanvas(S.sky, PL.VIEW_W, gy - top); T.skyKey = key; }
    ctx.drawImage(T.sky, 0, top);
    if (T.style === 'storm' && T.flash > 0) { ctx.globalAlpha = Math.min(0.7, T.flash); ctx.fillStyle = '#c8d4ff'; ctx.fillRect(0, top, PL.VIEW_W, gy - top); ctx.globalAlpha = 1; }
    const lay = (img, f, bottom) => { const w = img.width, off = -Math.round(camX * f) % w; for (let x = off - w; x < PL.VIEW_W + w; x += w) ctx.drawImage(img, x, bottom - img.height); };
    const haze = (y0, h, a) => { ctx.fillStyle = S.haze; for (let i = 0; i < h; i += 2) { ctx.globalAlpha = a * (i / h); ctx.fillRect(0, y0 + i, PL.VIEW_W, 2); } ctx.globalAlpha = 1; };
    if (S.rift) {
      // a glowing crack across the night sky: the Rift seen from the Void Ruins
      if (!T.riftImg) {
        // pixel-art crack: a dark violet halo, a bright edge and a white-hot core, all hard-edged
        const rb = new (Buf())(900, 120), rr = PL.Pixel.rng(99), pts = [];
        let x = 0, y = 60;
        while (x < 900) { pts.push([Math.round(x), Math.round(y)]); x += 10 + rr() * 22; y = PL.U.clamp(y + (rr() - 0.5) * 34, 14, 106); }
        pts.push([900, 60]);
        for (const [w, c] of [[5, '#3a1a5a'], [3, '#9a50e8'], [1, '#f4e0ff']]) for (let i = 0; i + 1 < pts.length; i++) rb.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
        T.riftImg = rb.toCanvas();
      }
      const off = -Math.round(camX * 0.04) % 900;
      for (let x = off - 900; x < PL.VIEW_W + 900; x += 900) ctx.drawImage(T.riftImg, x, top + 20);
    }
    lay(T.far, 0.2, gy - 22);
    haze(gy - 80, 70, T.style === 'mist' ? 0.55 : 0.3);
    lay(T.mid, 0.5, gy - 4);
    haze(gy - 50, 50, T.style === 'mist' ? 0.45 : 0.15);
  }

  // Low drifting fog banks for the Misty Forest: a soft dithered strip, drawn twice at different speeds.
  let fogImg = null;
  function fogStrip() {
    const w = 400, h = 46, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), r = PL.Pixel.rng(77);
    g.fillStyle = '#e6ece8';
    for (let i = 0; i < 26; i++) {
      const bx = r() * w, by = 18 + r() * 22, rx = 30 + r() * 50, ry = 6 + r() * 8;
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
        const d = (x * x) / (rx * rx) + (y * y) / (ry * ry);
        if (d > 1) continue;
        if (d > 0.55 && ((Math.round(bx + x) + Math.round(by + y)) & 1)) continue; // dithered soft edge
        const px = ((Math.round(bx + x) % w) + w) % w;
        g.fillRect(px, Math.round(by + y), 1, 1);
      }
    }
    return c;
  }
  function renderFog(ctx, camX, world) {
    if (!fogImg) fogImg = fogStrip();
    const gy = world.groundY, t = world._time || 0;
    const band = (f, drift, y, a) => {
      const w = fogImg.width, off = -Math.round(camX * f + t * drift) % w;
      ctx.globalAlpha = a;
      for (let x = off - w; x < PL.VIEW_W + w; x += w) ctx.drawImage(fogImg, x, y);
    };
    band(0.7, 6, gy - 44, 0.22);
    band(1.15, 11, gy - 30, PL.Quality.low ? 0.18 : 0.26);
    ctx.globalAlpha = 1;
  }

  // Lightning for the storm road: brightens the sky for a moment (the story scene triggers it).
  function lightning(world) { if (world._out) world._out.flash = 1; }
  function update(world, dt) {
    if (!world._out) return;
    if (world._out.flash > 0) world._out.flash = Math.max(0, world._out.flash - dt * 3);
    if (world._out.style === 'storm' && Math.random() < dt * 0.12) world._out.flash = 0.8;
  }

  return { build, renderBackdrop, renderFog, lightning, update, STYLES };
})();
