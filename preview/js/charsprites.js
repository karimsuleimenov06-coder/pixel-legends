// Pixel character sprite engine. Specs (pixel grids + palettes) live in spritedata.js.
// Humanoids: hand-authored head/torso grids, limbs + held weapons placed per pose on integer pixels,
// each layer outlined separately. Also blobs (slimes), quadrupeds and the dragon.
// Composed frames are cached per pose; drawing is one drawImage.
window.PL = window.PL || {};

PL.CharSprites = (function () {
  const STEPS = 40;
  const sh = (c, a) => PL.U.shade(c, a);
  const mk = (w, h) => new PL.Pixel.Buf(w, h);

  // Leg frames: [knee, foot] offsets from the hip for back (b) and front (f) leg, facing right.
  const LEGS = {
    stand: { b: [[0, 5], [0, 11]], f: [[0, 5], [0, 11]] },
    run0: { b: [[-1, 6], [-4, 9]], f: [[3, 4], [4, 10]] },
    run1: { b: [[2, 4], [0, 8]], f: [[1, 5], [0, 11]] },
    run2: { b: [[3, 4], [4, 10]], f: [[-1, 6], [-4, 9]] },
    run3: { b: [[1, 5], [0, 11]], f: [[2, 4], [0, 8]] },
    jump: { b: [[0, 5], [-2, 10]], f: [[3, 3], [2, 8]] },
    fall: { b: [[-1, 5], [-2, 10]], f: [[2, 5], [1, 10]] },
    crouch: { b: [[-2, 3], [-3, 8]], f: [[3, 2], [1, 8]] },
    // breathing: knees soften so the whole upper body sinks one pixel
    standB: { b: [[1, 5], [0, 10]], f: [[1, 5], [0, 10]] },
    kick: { b: [[-1, 6], [-2, 11]], f: [[5, 2], [10, 1]] },
    // 6-frame run cycle: contact, down, passing, contact (other leg), down, passing
    r0: { b: [[-1, 6], [-4, 9]], f: [[3, 4], [4, 10]] },
    r1: { b: [[-2, 5], [-4, 7]], f: [[2, 5], [1, 11]] },
    r2: { b: [[2, 4], [1, 8]], f: [[0, 6], [-1, 11]] },
    r3: { b: [[3, 4], [4, 10]], f: [[-1, 6], [-4, 9]] },
    r4: { b: [[2, 5], [1, 11]], f: [[-2, 5], [-4, 7]] },
    r5: { b: [[0, 6], [-1, 11]], f: [[2, 4], [1, 8]] }
  };

  // Weapons are authored pointing UP with the pivot at the grip.
  const WEAPONS = {
    greatsword: {
      pal: { W: '#eef2f6', M: '#bcc6d2', m: '#7c8796', G: '#e8b84a', g: '#a87a22', h: '#6a4424', H: '#8a5c32' },
      rows: ['...W...', '..WMm..', '..WMm..', '..WMm..', '..WMm..', '..WMm..', '..WMm..', '..WMm..', '..WMm..', '..WMm..',
        '..WMm..', '..WMm..', '..WMm..', '..WMm..', '.gGGGg.', 'gGGGGGg', '..hHh..', '..hHh..', '..hHh..', '...g...'],
      px: 3, py: 17
    },
    sword: {
      pal: { W: '#e6eaf0', M: '#b0b8c4', m: '#6c7482', G: '#c8a040', g: '#8a6a20', h: '#5a3a1e' },
      rows: ['..W..', '.WMm.', '.WMm.', '.WMm.', '.WMm.', '.WMm.', '.WMm.', '.WMm.', '.WMm.', 'gGGGg', '..h..', '..h..', '..g..'],
      px: 2, py: 11
    },
    dagger: {
      pal: { W: '#eef2f6', M: '#b0b8c4', m: '#6c7482', G: '#8a6a3a', h: '#4a3020' },
      rows: ['.W.', 'WMm', 'WMm', 'WMm', 'WMm', 'GGG', '.h.', '.h.', '.G.'],
      px: 1, py: 6
    },
    staff: {
      pal: { B: '#6ad9ff', W: '#ffffff', g: '#c8a040', H: '#8a5a30', h: '#6a4424' },
      rows: ['.gBg.', 'gBWBg', 'gBBBg', '.gBg.', '..h..', '..H..', '..h..', '..H..', '..h..', '..H..', '..h..',
        '..H..', '..h..', '..H..', '..h..', '..H..', '..h..', '..H..', '..h..', '..g..'],
      px: 2, py: 14
    },
    spear: {
      pal: { W: '#f4f6fa', M: '#c8d0dc', m: '#7c8796', R: '#d03030', r: '#8a1a1a', H: '#9a6a38', h: '#6a4424', g: '#4e535c' },
      rows: ['..W..', '.WMm.', '.WMm.', 'WWMmm', '.WMm.', '..m..', '.RRR.', '.RrR.', '..R..', '..h..', '..H..', '..h..', '..H..',
        '..h..', '..H..', '..h..', '..H..', '..h..', '..H..', '..h..', '..H..', '..h..', '..H..', '..h..', '..H..', '..g..'],
      px: 2, py: 19
    },
    skullStaff: {
      pal: { T: '#ece6d4', t: '#a89e88', E: '#6aff8a', d: '#1a1420', H: '#4a3a4a', h: '#2e2232', g: '#8a7aa0' },
      rows: ['.tTTt.', 'tTTTTt', 'TEdTEd', 'tTTTTt', '.tdTd.', '..gg..', '..hH..', '..Hh..', '..hH..', '..Hh..', '..hH..',
        '..Hh..', '..hH..', '..Hh..', '..hH..', '..Hh..', '..hH..', '..Hh..', '..hH..', '..gg..'],
      px: 2, py: 14
    },
    bow: {
      pal: { h: '#6a4424', H: '#8a5a30', G: '#c8a040', w: '#e8e4d8' },
      rows: ['......GGG......', '....hHGGGHh....', '..hHH.....HHh..', '.hH.........Hh.', 'hH...........Hh', 'hwwwwwwwwwwwwwh'],
      px: 7, py: 1
    },
    bowDrawn: {
      pal: { h: '#6a4424', H: '#8a5a30', G: '#c8a040', w: '#e8e4d8', W: '#eef2f6', I: '#a8723e', F: '#d03030' },
      rows: ['.......W.......', '......GWG......', '....hHGIGHh....', '..hHH..I..HHh..', '.hH....I....Hh.',
        'hH.w...I...w.Hh', 'h...w..I..w...h', '.....w.I.w.....', '......wFw......'],
      px: 7, py: 2
    },
    axe: {
      pal: { M: '#aab4c0', W: '#e6eaf0', m: '#6c7482', H: '#8a5a30', h: '#5a3a1e', G: '#4e535c' },
      rows: ['..mMMM..', '.hHMWWMm', '.hHMMMMm', '.hHmMMm.', '.hH.mm..', '.hH.....', '.hH.....', '.hH.....', '.hH.....',
        '.hH.....', '.hH.....', '.hH.....', '.hH.....', '.hH.....', '.GG.....'],
      px: 2, py: 11
    },
    greataxe: {
      pal: { M: '#9aa2ae', W: '#d6dae2', m: '#5c6470', H: '#6a4424', h: '#4a2e16', G: '#4e535c' },
      rows: ['mMM..hH..MMm', 'MWMMmhHmMMWM', 'MWMMMhHMMMWM', 'MMMMmhHmMMMM', 'mMMm.hH.mMMm', '.mm..hH..mm.',
        '.....hH.....', '.....hH.....', '.....hH.....', '.....hH.....', '.....hH.....', '.....hH.....', '.....hH.....',
        '.....hH.....', '.....hH.....', '.....hH.....', '.....GG.....'],
      px: 6, py: 13
    }
  };

  // Resting pose (arm + weapon angle) per weapon; 0 = arm down, PI/2 = forward, PI = up.
  const REST = {
    greatsword: { front: 0.45, weapon: 2.4 }, sword: { front: 0.45, weapon: 2.3 }, axe: { front: 0.45, weapon: 2.2 },
    greataxe: { front: 0.45, weapon: 2.3 }, dagger: { front: 0.5, weapon: 1.3 }, staff: { front: 0.5, weapon: 3.1 }, skullStaff: { front: 0.5, weapon: 3.1 }, spear: { front: 0.55, weapon: 2.05 },
    bow: { front: 0.55, weapon: 1.0 }, none: { front: 0.3, weapon: null }
  };

  // Composed frames live in an LRU cache (Map keeps insertion order; touching a frame re-inserts it).
  const frames = new Map(), weapons = {}, meta = {};
  const FRAME_CAP = 1400;
  let budget = 99;                 // new compositions allowed this rendered frame (reset by beginFrame)
  const lastByGroup = {};          // id|legs -> last frame key built, used as a stand-in while over budget
  const warmQueue = [], warmed = new Set();
  function spec(id) { const s = PL.SPRITE_SPECS[id]; if (s && !s.id) s.id = id; return s; }
  function qi(a) { const s = Math.PI * 2 / STEPS; let i = Math.round(a / s) % STEPS; if (i < 0) i += STEPS; return i; }
  function qa(i) { return i * Math.PI * 2 / STEPS; }
  function dims(s) { const F = s.frame || 64; return { F, AX: F >> 1, FOOT: F - 12 }; }

  function rotatedWeapon(s, name, idx) {
    const key = s.id + '|' + name + '|' + idx;
    if (weapons[key]) return weapons[key];
    const w = WEAPONS[name];
    const b = mk(w.rows[0].length, w.rows.length);
    b.grid(w.rows, Object.assign({}, w.pal, s.weaponPal || {}), 0, 0);
    return (weapons[key] = PL.Pixel.rotate(b, Math.PI - qa(idx), w.px, w.py));
  }

  function drawLeg(b, hx, hy, frame, ls, thick, pants, boot) {
    const kx = hx + Math.round(frame[0][0] * ls), ky = hy + Math.round(frame[0][1] * ls);
    const fx = hx + Math.round(frame[1][0] * ls), fy = hy + Math.round(frame[1][1] * ls);
    b.line(hx, hy, kx, ky, pants, thick);
    b.line(kx, ky, fx, fy - 1, pants, thick);
    b.rect(fx - 1, fy - 2, thick + 1, 3, boot);
    b.put(fx - 1, fy - 2, sh(boot, 0.3));
  }

  function drawArm(b, sx, sy, a, sleeve, hand, thick, len) {
    const dx = Math.sin(a), dy = Math.cos(a);
    b.line(sx, sy, sx + dx * (len - 2), sy + dy * (len - 2), sleeve, thick);
    const hx = Math.round(sx + dx * len), hy = Math.round(sy + dy * len);
    const hs = thick >= 5 ? 4 : 3;
    b.rect(hx - (hs >> 1), hy - (hs >> 1), hs, hs, hand);
  }

  function drawBack(b, back, g, extra) {
    if (back.type === 'cape') {
      const top = g.shY - 1, bottom = g.hipY + (back.len || 8);
      for (let y = top; y <= bottom; y++) {
        const k = y - top;
        const x0 = g.backSh - 2 - Math.floor(k * 0.3) - ((extra && (k >> 1) % 2) ? 1 : 0);
        for (let x = x0; x <= g.AX + 1; x++) b.put(x, y, x === x0 ? sh(back.color, -0.3) : x === x0 + 1 ? sh(back.color, 0.15) : back.color);
      }
      const x0 = g.backSh - 2 - Math.floor((bottom - top) * 0.3);
      for (let x = x0 + (extra ? 1 : 0); x <= g.AX + 1; x += 3) b.put(x, bottom + 1, sh(back.color, -0.2));
    } else if (back.type === 'wings') {
      const rx = g.backSh - 1, ry = g.shY + 1;
      const dirs = extra ? [[-1, 0.15], [-1, 0.55], [-0.6, 0.95], [-1, -0.25]] : [[-1, -0.95], [-1, -0.45], [-0.55, -1.15], [-1, 0.05]];
      dirs.forEach(([dx, dy], i) => {
        const len = 14 - i, m = Math.hypot(dx, dy);
        const ex = rx + dx / m * len, ey = ry + dy / m * len;
        b.line(rx, ry, ex, ey, i % 2 ? back.color : sh(back.color, 0.15), 3);
        b.line(rx, ry, ex, ey, back.light, 1);
      });
    } else if (back.type === 'grid') {
      b.grid(back.rows, back.pal, g.backSh + (back.dx || 0), g.torsoTop + (back.dy || 0));
    }
  }

  function composeHumanoid(s, p) {
    const { F, AX, FOOT } = dims(s);
    const legs = LEGS[p.legs] || LEGS.stand;
    const ls = s.legScale || 1;
    const hipY = FOOT - Math.round(Math.max(legs.b[1][1], legs.f[1][1]) * ls);
    const tw = s.torso[0].length;
    const torsoTop = hipY - (s.torsoAbove || s.torso.length);
    const hw = s.head[0].length, hh = s.head.length;
    const BX = AX + (p.lean || 0); // upper body leans forward/back over the hips
    const headX = BX - (hw >> 1) + (s.headDx || 0), headTop = torsoTop - hh + 1 + (s.headDy || 0);
    const shY = torsoTop + 2;
    const frontSh = BX + (tw >> 1) - 3, backSh = BX - (tw >> 1) + 2;
    const L = s.limbs, armT = s.armThick || 3, armLen = s.armLen || 7, hs = s.hipSpread || 2;
    const out = mk(F, F);

    if (s.back) {
      const b = mk(F, F);
      drawBack(b, s.back, { AX: BX, torsoTop, hipY, shY, backSh }, p.extra);
      b.volume(0.18, 0.2).outline();
      out.stamp(b, 0, 0);
    }

    const ba = mk(F, F);
    const bang = qa(p.bi), bl = p.backLen || armLen;
    if (s.backWeapon && p.bwi != null) {
      const rw = rotatedWeapon(s, s.backWeapon, p.bwi);
      ba.stamp(rw.buf, Math.round(backSh + Math.sin(bang) * bl) - rw.cx, Math.round(shY + Math.cos(bang) * bl) - rw.cy);
    }
    drawArm(ba, backSh, shY, bang, sh(L.sleeve, -0.3), sh(L.hand, -0.3), armT, bl);
    ba.volume(0.2, 0.18).outline();
    out.stamp(ba, 0, 0);

    const body = mk(F, F);
    drawLeg(body, AX - hs, hipY, legs.b, ls, s.legThick || 4, sh(L.pants, -0.28), sh(L.boot, -0.25));
    drawLeg(body, AX + hs, hipY, legs.f, ls, s.legThick || 4, L.pants, L.boot);
    body.grid(s.torso, s.pal, BX - (tw >> 1), torsoTop);
    body.grid(s.head, s.pal, headX, headTop);
    for (const o of s.headOver || []) body.grid(o.rows, s.pal, headX + o.dx, headTop + o.dy);
    body.volume(0.22, 0.2).outline();
    out.stamp(body, 0, 0);

    const fr = mk(F, F);
    if (s.shield) {
      // Held shield: drawn in front of the body, centred on the back arm's hand.
      const sh0 = s.shield, hx = Math.round(backSh + Math.sin(bang) * bl), hy = Math.round(shY + Math.cos(bang) * bl);
      const sb = mk(sh0.rows[0].length, sh0.rows.length);
      sb.grid(sh0.rows, sh0.pal, 0, 0);
      sb.volume(0.2, 0.2).outline();
      fr.stamp(sb, hx - (sb.w >> 1) + 1, hy - (sb.h >> 1));
    }
    const fang = qa(p.fi);
    if (s.weapon && p.wi != null) {
      const rw = rotatedWeapon(s, p.weaponName || s.weapon, p.wi);
      fr.stamp(rw.buf, Math.round(frontSh + Math.sin(fang) * armLen) - rw.cx, Math.round(shY + Math.cos(fang) * armLen) - rw.cy);
    }
    drawArm(fr, frontSh, shY, fang, L.sleeve, L.hand, armT, armLen);
    fr.volume(0.25, 0.2).outline();
    out.stamp(fr, 0, 0);
    return out;
  }

  const BLOB_SHAPES = { idle0: [7, 5.5], idle1: [7.5, 5], jump: [5.5, 7], squash: [8.5, 4] };
  function composeBlob(s, p) {
    const { F, AX, FOOT } = dims(s);
    const [rx, ry] = BLOB_SHAPES[p.frame] || BLOB_SHAPES.idle0;
    const P = s.pal, b = mk(F, F);
    const cy = FOOT + 1 - ry;
    for (let y = Math.floor(cy - ry) - 1; y <= FOOT; y++) for (let x = Math.floor(AX - rx) - 1; x <= AX + rx + 1; x++) {
      const nx = (x + 0.5 - AX) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) continue;
      let c = ny > 0.45 ? P.a : P.A;
      if (nx < -0.15 && ny < -0.25 && d > 0.25) c = P.L;
      if (d < 0.16 && ny > -0.15) c = P.d;
      b.put(x, y, c);
    }
    const ey = Math.round(cy - ry * 0.25);
    b.rect(AX + 1, ey, 1, 2, P.E); b.rect(AX + 4, ey, 1, 2, P.E);
    b.put(AX - 3, Math.round(cy - ry * 0.6), '#ffffff');
    b.outline();
    return b;
  }

  const QLEGS = {
    stand: { bf: [[0, 4], [1, 7]], bn: [[0, 4], [0, 7]], ff: [[0, 4], [1, 7]], fn: [[0, 4], [0, 7]] },
    run0: { bf: [[-1, 3], [-3, 7]], bn: [[-2, 3], [-4, 6]], ff: [[2, 3], [4, 7]], fn: [[3, 3], [5, 6]] },
    run1: { bf: [[1, 4], [1, 7]], bn: [[0, 4], [-1, 7]], ff: [[0, 4], [-1, 7]], fn: [[1, 4], [1, 7]] },
    run2: { bf: [[2, 3], [3, 7]], bn: [[3, 3], [4, 6]], ff: [[-1, 3], [-3, 7]], fn: [[-2, 3], [-4, 6]] },
    run3: { bf: [[0, 4], [-1, 7]], bn: [[1, 4], [1, 7]], ff: [[1, 4], [1, 7]], fn: [[0, 4], [-1, 7]] }
  };
  function qleg(b, hx, hy, fr, col) {
    const kx = hx + fr[0][0], ky = hy + fr[0][1], fx = hx + fr[1][0], fy = hy + fr[1][1];
    b.line(hx, hy, kx, ky, col, 2);
    b.line(kx, ky, fx, fy, col, 2);
    b.rect(fx - 1, fy, 3, 1, sh(col, -0.2));
  }
  function composeQuad(s, p) {
    const { F, AX, FOOT } = dims(s);
    const lg = QLEGS[p.frame] || QLEGS.stand, P = s.pal;
    const bodyTop = FOOT - 14 - ((p.frame === 'run0' || p.frame === 'run2') ? 1 : 0);
    const bx = AX - 9, legY = bodyTop + 6;
    const far = mk(F, F);
    qleg(far, AX - 5, legY, lg.bf, sh(P.A, -0.35));
    qleg(far, AX + 6, legY, lg.ff, sh(P.A, -0.35));
    far.outline();
    const body = mk(F, F);
    const wag = p.frame === 'run1' || p.frame === 'run3' ? 2 : 0;
    body.line(bx + 1, bodyTop + 2, bx - 5, bodyTop - 3 + wag, P.A, 3);
    body.put(bx - 6, bodyTop - 4 + wag, P.L);
    body.grid(s.body, P, bx, bodyTop);
    body.grid(p.mouth ? s.headOpen : s.head, P, AX + 5, bodyTop - 4);
    qleg(body, AX - 6, legY, lg.bn, P.A);
    qleg(body, AX + 5, legY, lg.fn, P.A);
    body.volume(0.22, 0.2).outline();
    const out = mk(F, F);
    out.stamp(far, 0, 0);
    out.stamp(body, 0, 0);
    return out;
  }

  function dragonWing(b, rx, ry, up, membrane, bone) {
    const pts = up ? [[rx, ry], [rx - 12, ry - 24], [rx - 25, ry - 17], [rx - 24, ry - 7], [rx - 12, ry + 1]]
      : [[rx, ry], [rx - 15, ry + 10], [rx - 27, ry + 3], [rx - 25, ry - 7], [rx - 12, ry - 4]];
    b.polygon(pts, membrane);
    for (let i = 1; i < pts.length - 1; i++) b.line(rx, ry, pts[i][0], pts[i][1], bone, i === 1 ? 2 : 1);
  }
  function composeDragon(s, p) {
    const { F, AX, FOOT } = dims(s);
    const P = s.pal, cx = AX - 2, by = FOOT - 12;
    const step = p.legs === 'walk1' ? 2 : p.legs === 'walk0' ? -2 : 0;
    const out = mk(F, F);
    const farW = mk(F, F);
    dragonWing(farW, cx + 3, by - 8, !p.wing, sh(P.M, -0.35), sh(P.A, -0.35));
    farW.outline();
    out.stamp(farW, 0, 0);
    const farL = mk(F, F);
    farL.line(cx - 6, by + 4, cx - 6 + step, FOOT - 1, sh(P.A, -0.3), 4);
    farL.line(cx + 9, by + 4, cx + 10 - step, FOOT - 1, sh(P.A, -0.3), 4);
    farL.outline();
    out.stamp(farL, 0, 0);

    const body = mk(F, F);
    const tail = [[cx - 10, by + 1, 6], [cx - 20, by + 4, 5], [cx - 28, by, 4], [cx - 33, by - 6, 3]];
    for (let i = 0; i < tail.length - 1; i++) body.line(tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], P.A, tail[i][2]);
    body.polygon([[cx - 33, by - 6], [cx - 38, by - 10], [cx - 34, by - 2]], P.h);
    for (let y = by - 9; y <= by + 8; y++) for (let x = cx - 14; x <= cx + 14; x++) {
      const nx = (x + 0.5 - cx) / 14, ny = (y + 0.5 - by) / 8.5, d = nx * nx + ny * ny;
      if (d > 1) continue;
      body.put(x, y, ny > 0.35 ? P.B : ny < -0.55 ? P.L : P.A);
    }
    for (let x = cx - 10; x <= cx + 8; x += 4) body.polygon([[x, by - 8], [x + 2, by - 12], [x + 3, by - 8]], P.h);
    body.line(cx + 9, by - 3, cx + 16, by - 13, P.A, 6);
    body.line(cx + 10, by - 1, cx + 16, by - 10, P.B, 2);
    body.grid(p.mouth ? s.headOpen : s.head, P, cx + 11, by - 20);
    body.line(cx - 8, by + 4, cx - 8 - step, FOOT - 1, P.A, 4);
    body.line(cx + 7, by + 4, cx + 8 + step, FOOT - 1, P.A, 4);
    body.rect(cx - 10 - step, FOOT - 1, 5, 1, P.h);
    body.rect(cx + 7 + step, FOOT - 1, 5, 1, P.h);
    body.volume(0.2, 0.2).outline();
    out.stamp(body, 0, 0);

    const nearW = mk(F, F);
    dragonWing(nearW, cx + 1, by - 7, !!p.wing, P.M, P.A);
    nearW.volume(0.2, 0.15).outline();
    out.stamp(nearW, 0, 0);
    return out;
  }

  function composeBat(s, p) {
    const { F, AX, FOOT } = dims(s);
    const P = s.pal, cy = FOOT - 6, b = mk(F, F);
    const wing = p.frame === 'up'
      ? [[AX - 2, cy - 1], [AX - 9, cy - 8], [AX - 13, cy - 4], [AX - 10, cy - 1], [AX - 7, cy + 1]]
      : [[AX - 2, cy], [AX - 9, cy + 5], [AX - 13, cy + 1], [AX - 10, cy + 2], [AX - 6, cy + 3]];
    b.polygon(wing, P.M);
    b.polygon(wing.map(([x, y]) => [2 * AX - x, y]), P.M);
    b.line(AX - 2, cy, wing[2][0], wing[2][1], P.a, 1);
    b.line(AX + 2, cy, 2 * AX - wing[2][0], wing[2][1], P.a, 1);
    for (let y = cy - 4; y <= cy + 4; y++) for (let x = AX - 4; x <= AX + 4; x++) {
      const nx = (x - AX) / 3.6, ny = (y - cy) / 4.2;
      if (nx * nx + ny * ny <= 1) b.put(x, y, ny > 0.3 ? P.L : P.A);
    }
    b.put(AX - 2, cy - 5, P.A); b.put(AX - 2, cy - 6, P.A); b.put(AX + 2, cy - 5, P.A); b.put(AX + 2, cy - 6, P.A);
    b.put(AX + 1, cy - 1, P.E); b.put(AX + 3, cy - 1, P.E);
    b.put(AX + 1, cy + 2, P.T); b.put(AX + 3, cy + 2, P.T);
    b.volume(0.2, 0.2).outline();
    return b;
  }

  function composeEye(s, p) {
    const { F, AX, FOOT } = dims(s);
    const P = s.pal, cx = AX + 2, cy = FOOT - 8, R = 6.5, b = mk(F, F);
    for (let i = 0; i < 3; i++) {
      const y0 = cy - 3 + i * 3, w = p.frame ? (i % 2 ? 2 : -2) : (i % 2 ? -2 : 2);
      b.line(cx - 5, y0, cx - 10, y0 + w, P.r, 2);
      b.line(cx - 10, y0 + w, cx - 15, y0 - w, P.r, 1);
    }
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= R) b.put(x, y, (x < cx - 2 && y > cy + 1) ? P.w : P.W);
    }
    for (const [vx, vy] of [[-5, -2], [-4, -3], [-5, 2], [-4, 3], [-3, 4], [0, 6], [-1, -6]]) b.put(cx + vx, cy + vy, P.r);
    for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx; x <= cx + 6; x++) {
      if (Math.hypot(x - (cx + 3), y - cy) <= 3) b.put(x, y, Math.hypot(x - (cx + 4), y - cy) <= 1.6 ? P.d : P.I);
    }
    b.put(cx + 2, cy - 2, '#ffffff');
    b.volume(0.15, 0.2).outline();
    return b;
  }

  // ---------------- Ancient white bear (boss) ----------------
  // Authored at 1x facing right, displayed at 2x. Frames: stand, standB, walk0-3, swipeUp, swipe, rear, slam,
  // crouch, charge0/1, roarPre, roar. Old broken spears stick out of its back: it has outlived many hunters.
  function composeBear(s, p) {
    const { F, AX, FOOT } = dims(s);
    const P = s.pal, b = mk(F, F);
    const fr = p.frame || 'stand';
    const fur = (x, y, cx, cy, rx, ry) => { // light from upper-left
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (ny < -0.55 && nx < 0.3) return P.L;
      if (ny > 0.45) return P.S;
      if (nx > 0.75 && ny > 0) return P.S;
      return P.W;
    };
    const ell = (cx, cy, rx, ry, colorFn) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) b.put(x, y, colorFn ? colorFn(x, y, cx, cy, rx, ry) : P.W);
      }
    };
    const leg = (hx, hy, kx, ky, fx, fy, back) => {
      const c1 = back ? P.S : P.W, c2 = back ? P.D : P.S;
      b.line(hx, hy, kx, ky, c1, 7);
      b.line(kx, ky, fx, fy - 2, c2, 6);
      b.rect(fx - 3, fy - 3, 8, 3, back ? P.D : P.S);              // paw
      for (let k = 0; k < 3; k++) b.put(fx + 2 + k, fy - 1, P.K);   // claws
    };
    const head = (hx, hy, open, raised) => {
      ell(hx, hy, 9, 7, (x, y, cx, cy, rx, ry) => fur(x, y, cx, cy, rx, ry));
      ell(hx - 5, hy - 7, 3, 3, () => P.W); b.put(hx - 5, hy - 7, P.S);         // ear
      const sy = hy + (raised ? -3 : 1);
      b.rect(hx + 5, sy - 3, 9, 6, P.W); b.rect(hx + 5, sy + 2, 9, 1, P.S);       // snout
      b.rect(hx + 13, sy - 3, 2, 3, P.N);                                         // nose
      b.put(hx + 2, hy - 2, P.E); b.put(hx + 3, hy - 2, P.E); b.put(hx + 2, hy - 3, '#ffffff');
      b.put(hx - 1, hy - 4, P.C); b.put(hx, hy - 3, P.C); b.put(hx + 1, hy - 2, P.C); // old scar over the eye
      if (open) {
        b.polygon([[hx + 4, sy + 3], [hx + 15, sy + 3], [hx + 13, sy + 9], [hx + 5, sy + 7]], P.M);
        for (let x = hx + 6; x <= hx + 13; x += 2) { b.put(x, sy + 3, P.T); b.put(x - 1, sy + 7, P.T); }
        b.rect(hx + 5, sy + 8, 8, 2, P.S);                                          // lower jaw
      }
    };
    const spears = (pts) => { for (const [x0, y0, x1, y1] of pts) { b.line(x0, y0, x1, y1, P.H, 1); b.put(x1, y1, P.h); b.put(x1 + 1, y1, P.h); } };

    if (fr === 'rear' || fr === 'roarPre' || fr === 'roar') {
      // up on the hind legs (rear = before a slam, roar = mouth wide open)
      const cx = AX - 4, cy = FOOT - 30;
      leg(cx - 6, FOOT - 14, cx - 8, FOOT - 7, cx - 6, FOOT, true);
      leg(cx + 2, FOOT - 14, cx + 3, FOOT - 7, cx + 5, FOOT, false);
      ell(cx, cy, 13, 22, fur);
      ell(cx + 3, cy - 18, 11, 9, fur);
      spears([[cx - 9, cy - 6, cx - 18, cy - 14], [cx - 7, cy + 2, cx - 17, cy - 1]]);
      const up = fr === 'rear' ? 0 : 1;
      b.line(cx + 6, cy - 12, cx + 15, cy - 26 + up * 6, P.W, 6); b.rect(cx + 13, cy - 29 + up * 6, 6, 4, P.S);
      for (let k = 0; k < 3; k++) b.put(cx + 17 + k, cy - 30 + up * 6 + k, P.K);
      b.line(cx + 2, cy - 10, cx + 9, cy - 22 + up * 8, P.S, 6);
      head(cx + 8, cy - 30, fr === 'roar', fr !== 'rear');
    } else {
      let bodyY = FOOT - 22, lean = 0, frontLift = null, open = false, headDy = 0;
      let legs = [[-18, 0], [-12, 0], [10, 0], [16, 0]]; // foot x offsets per leg (back far, back near, front far, front near)
      if (fr === 'standB') bodyY += 1;
      if (fr.startsWith('walk')) {
        const k = +fr.slice(4), sw = [[4, -4, -4, 4], [2, -2, -2, 2], [-4, 4, 4, -4], [-2, 2, 2, -2]][k];
        legs = legs.map((l, i) => [l[0] + sw[i], 0]);
        bodyY += (k % 2) ? 1 : 0;
      }
      if (fr === 'crouch') { bodyY += 4; headDy = 4; }
      if (fr === 'charge0' || fr === 'charge1') {
        bodyY += 2; headDy = 5;
        legs = fr === 'charge0' ? [[-26, 0], [-22, 0], [22, 0], [26, 0]] : [[-10, 0], [-6, 0], [4, 0], [8, 0]];
      }
      if (fr === 'slam') { bodyY += 5; headDy = 5; legs = [[-18, 0], [-12, 0], [22, 0], [28, 0]]; open = true; }
      if (fr === 'swipeUp') { frontLift = 'up'; lean = -2; }
      if (fr === 'swipe') { frontLift = 'out'; lean = 2; open = true; }
      const cx = AX - 2 + lean;
      // far legs first (darker), then body, then near legs
      leg(cx - 16, bodyY + 6, cx - 18 + legs[0][0] / 2, FOOT - 7, AX + legs[0][0] - 2, FOOT, true);
      if (frontLift !== 'out') leg(cx + 12, bodyY + 6, cx + 12 + legs[2][0] / 3, FOOT - 7, AX + legs[2][0], FOOT, true);
      ell(cx, bodyY, 24, 12, fur);
      ell(cx + 10, bodyY - 7, 11, 8, fur);                     // shoulder hump
      ell(cx - 18, bodyY + 1, 7, 9, fur);                     // haunch
      spears([[cx - 4, bodyY - 9, cx - 12, bodyY - 20], [cx + 4, bodyY - 12, cx + 1, bodyY - 24], [cx - 12, bodyY - 6, cx - 22, bodyY - 13]]);
      for (const [x, y] of [[cx - 6, bodyY - 2], [cx - 5, bodyY - 1], [cx - 4, bodyY], [cx + 2, bodyY + 3], [cx + 3, bodyY + 4]]) b.put(x, y, P.C); // scars
      leg(cx - 12, bodyY + 7, cx - 12 + legs[1][0] / 2, FOOT - 7, AX + legs[1][0] - 2, FOOT, false);
      if (frontLift === 'up') {
        // raised paw is drawn after the head (below) so it reads in front of the face
      } else if (frontLift === 'out') {
        b.line(cx + 16, bodyY + 2, cx + 32, bodyY + 10, P.W, 7); b.rect(cx + 30, bodyY + 8, 7, 4, P.S);
        for (let k = 0; k < 3; k++) b.put(cx + 36, bodyY + 9 + k, P.K);
        leg(cx + 12, bodyY + 6, cx + 12, FOOT - 7, AX + 10, FOOT, true);
      } else {
        leg(cx + 16, bodyY + 6, cx + 16 + legs[3][0] / 3, FOOT - 7, AX + legs[3][0], FOOT, false);
      }
      head(cx + 30, bodyY - 6 + headDy, open, false);
      if (frontLift === 'up') {
        b.line(cx + 16, bodyY + 2, cx + 30, bodyY - 20, P.W, 7);
        b.line(cx + 17, bodyY + 4, cx + 30, bodyY - 16, P.S, 2);
        b.rect(cx + 27, bodyY - 25, 8, 5, P.S);
        for (let k = 0; k < 3; k++) { b.put(cx + 34 + k, bodyY - 25 + k * 2, P.K); b.put(cx + 35 + k, bodyY - 25 + k * 2, P.K); }
      }
    }
    b.volume(0.12, 0.15).outline(-0.78);
    return b;
  }

  function normalize(s, pose) {
    if (s.kind === 'bat' || s.kind === 'eye') return { key: 'x|' + pose.frame, p: pose };
    if (s.kind === 'bear') return { key: 'br|' + pose.frame, p: pose };
    if (s.kind === 'blob') return { key: 'b|' + pose.frame, p: pose };
    if (s.kind === 'quad') return { key: 'q|' + pose.frame + '|' + (pose.mouth ? 1 : 0), p: pose };
    if (s.kind === 'dragon') return { key: 'd|' + pose.legs + '|' + (pose.wing ? 1 : 0) + '|' + (pose.mouth ? 1 : 0), p: pose };
    const p = {
      legs: pose.legs || 'stand', fi: qi(pose.front || 0), bi: qi(pose.back || 0),
      wi: pose.weapon == null ? null : qi(pose.weapon), bwi: pose.backWeapon == null ? null : qi(pose.backWeapon),
      backLen: pose.backLen || 0, extra: pose.extra ? 1 : 0, weaponName: pose.weaponName || '', lean: pose.lean || 0
    };
    return { key: [p.legs, p.fi, p.bi, p.wi, p.bwi, p.backLen, p.extra, p.weaponName, p.lean].join('|'), p };
  }

  // allowStandIn: while this frame's composition budget is spent, return a recent frame of the same sprite
  // (same leg pose) instead of composing a new one — avoids the burst of work at the start of big fights.
  function frame(id, pose, allowStandIn) {
    const s = spec(id);
    const n = normalize(s, pose);
    const key = id + '|' + n.key;
    const group = id + '|' + (n.p.legs || '');
    let f = frames.get(key);
    if (f) { frames.delete(key); frames.set(key, f); lastByGroup[group] = key; return f; }
    if (allowStandIn && budget <= 0) {
      const stand = frames.get(lastByGroup[group]) || frames.get(lastByGroup[id + '|*']);
      if (stand) return stand;
    }
    budget--;
    let buf = s.kind === 'blob' ? composeBlob(s, n.p) : s.kind === 'quad' ? composeQuad(s, n.p)
      : s.kind === 'dragon' ? composeDragon(s, n.p) : s.kind === 'bat' ? composeBat(s, n.p)
        : s.kind === 'eye' ? composeEye(s, n.p) : s.kind === 'bear' ? composeBear(s, n.p) : composeHumanoid(s, n.p);
    if ((s.pixelScale || 1) > 1) buf = buf.upscale(s.pixelScale);
    f = { buf, right: buf.toCanvas(), fx: {} };
    frames.set(key, f);
    lastByGroup[group] = key; lastByGroup[id + '|*'] = key;
    if (frames.size > FRAME_CAP) frames.delete(frames.keys().next().value);
    return f;
  }

  // Budget of new compositions per rendered frame, then spend what's left on queued warm-up poses.
  function beginFrame() { budget = PL.Quality && PL.Quality.low ? 3 : 4; }
  function endFrame() {
    while (budget > 0 && warmQueue.length) { const w = warmQueue.shift(); frame(w.id, w.pose, false); }
  }
  // Queue the common poses of a sprite (idle, run cycle, jumps, hurt, given attack styles) for background composition.
  function prewarm(id, attackStyles, now) {
    if (!spec(id)) return;
    const tag = id + '|' + (attackStyles || []).map(a => a.style).join(',');
    if (warmed.has(tag)) return;
    warmed.add(tag);
    const states = [{ move: 'idle', time: 0 }, { move: 'idle', time: 0.6 }, { move: 'jump' }, { move: 'fall' }, { move: 'crouch' }, { move: 'idle', hurt: true }];
    for (let k = 0; k < 8; k++) states.push({ move: 'run', phase: k * Math.PI / 4 + 0.1, time: k * 0.1 });
    for (const a of attackStyles || []) {
      for (const stage of ['windup', 'active', 'recover']) for (const u of [0, 0.34, 0.67, 1]) states.push({ move: 'idle', time: 0, attack: Object.assign({}, a, { stage, u }) });
    }
    const list = states.map(st => ({ id, pose: poseFor(id, st) }));
    if (now) { const b = budget; budget = 99; for (const w of list.slice(0, 3)) frame(w.id, w.pose, false); budget = b; warmQueue.push(...list.slice(3)); }
    else warmQueue.push(...list);
  }

  function idlePose(s) {
    if (s.kind === 'blob') return { frame: 'idle0' };
    if (s.kind === 'quad') return { frame: 'stand' };
    if (s.kind === 'dragon') return { legs: 'stand', wing: 0 };
    if (s.kind === 'bat') return { frame: 'up' };
    if (s.kind === 'eye') return { frame: 0 };
    if (s.kind === 'bear') return { frame: 'stand' };
    return { legs: 'stand', front: 0.4, back: 0.15 };
  }

  function info(id) {
    if (meta[id]) return meta[id];
    const s = spec(id), k = s.pixelScale || 1, { FOOT } = dims(s);
    const bb = frame(id, idlePose(s)).buf.bbox();
    const h = (FOOT + 1) * k - bb.y0;
    const w = s.hitW || (s.torso ? (s.torso[0].length + 4) * k : bb.x1 - bb.x0 + 1);
    return (meta[id] = { h, w });
  }

  // flash: false | true (white) | '#rrggbb' silhouette colour.
  // Facing left is drawn by mirroring the canvas transform (no second, flipped copy of every frame).
  function draw(ctx, id, sx, sy, facing, pose, flash) {
    const s = spec(id);
    const f = frame(id, pose, true);
    let img = f.right;
    if (flash) {
      const col = flash === true ? '#ffffff' : flash;
      img = f.fx[col] || (f.fx[col] = f.buf.silhouette(col).toCanvas());
    }
    const k = s.pixelScale || 1, { F, AX, FOOT } = dims(s);
    const y = Math.round(sy) - (FOOT + 1) * k;
    if (facing >= 0) { ctx.drawImage(img, Math.round(sx) - AX * k, y); return; }
    const x = Math.round(sx) - (F * k - 1 - AX * k);
    ctx.save();
    ctx.translate(x + img.width, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }

  // Shared animation logic: turns a simple state description into a pose for any sprite kind.
  // st = { move: idle|run|jump|fall|crouch, phase, time, hurt, attack: { style, stage, u, from, to } }
  function poseFor(id, st) {
    const s = spec(id);
    const a = st.attack;
    const runFrame = 'run' + (Math.floor((st.phase || 0) / (Math.PI / 2)) % 4);
    if (s.kind === 'blob') {
      let fr = Math.floor((st.time || 0) * 3) % 2 ? 'idle1' : 'idle0';
      if (st.move === 'jump') fr = 'jump';
      if (a) fr = a.stage === 'windup' ? 'squash' : a.stage === 'active' ? 'jump' : 'idle1';
      return { frame: fr };
    }
    if (s.kind === 'quad') {
      let fr = st.move === 'run' ? runFrame : (st.move === 'jump' || st.move === 'fall') ? 'run0' : 'stand';
      if (a) fr = a.stage === 'windup' ? 'run1' : 'run0';
      return { frame: fr, mouth: !!(a && a.stage !== 'recover') };
    }
    if (s.kind === 'bat') return { frame: Math.floor((st.time || 0) * (a ? 16 : 10)) % 2 ? 'up' : 'down' };
    if (s.kind === 'eye') return { frame: Math.floor((st.time || 0) * (a ? 10 : 5)) % 2 };
    if (s.kind === 'bear') {
      let fr = st.move === 'run' ? 'walk' + (Math.floor((st.phase || 0) / (Math.PI / 2)) % 4) : (Math.floor((st.time || 0) * 1.2) % 2 ? 'standB' : 'stand');
      if (a) {
        const fast = Math.floor((st.time || 0) * 12) % 2;
        switch (a.style) {
          case 'slam': fr = a.stage === 'windup' ? 'rear' : 'slam'; break;
          case 'thrust': fr = a.stage === 'windup' ? 'crouch' : a.stage === 'active' ? (fast ? 'charge0' : 'charge1') : 'stand'; break;
          case 'roar': fr = a.stage === 'windup' ? 'roarPre' : 'roar'; break;
          case 'maul': fr = a.stage === 'windup' ? 'swipeUp' : a.stage === 'active' ? (Math.floor((a.u || 0) * 4) % 2 ? 'swipeUp' : 'swipe') : 'stand'; break;
          default: fr = a.stage === 'windup' ? 'swipeUp' : a.stage === 'active' ? 'swipe' : (a.u < 0.4 ? 'swipe' : 'stand');
        }
      }
      return { frame: fr };
    }
    if (s.kind === 'dragon') {
      const walk = st.move === 'run' ? (Math.floor((st.phase || 0) / Math.PI) % 2 ? 'walk1' : 'walk0') : 'stand';
      return { legs: walk, wing: Math.floor((st.time || 0) * (a ? 9 : 4)) % 2, mouth: !!(a && (a.stage === 'active' || a.style === 'breath' && a.stage !== 'windup')) };
    }

    const R = Object.assign({ back: 0.15 }, REST[s.weapon || 'none'], s.rest || {});
    const hasW = !!s.weapon;
    const p = { legs: 'stand', front: R.front, back: R.back, weapon: hasW ? R.weapon : null, extra: Math.floor((st.time || 0) * (s.back && s.back.type === 'wings' ? 8 : 2)) % 2 };
    if (st.move === 'jump' || st.move === 'fall') {
      p.legs = st.move; p.front = 1.2; p.back = -0.7; if (hasW) p.weapon = R.weapon + 0.2;
    } else if (st.move === 'crouch') {
      p.legs = 'crouch'; p.front = 1.3; p.back = -0.4; if (hasW) p.weapon = 1.6;
    } else if (st.move === 'run') {
      const sn = Math.sin(st.phase || 0);
      p.legs = 'r' + (Math.floor((st.phase || 0) / (Math.PI / 3)) % 6); // 6-frame run cycle
      p.front = R.front + sn * 0.35; p.back = R.back - 0.05 - sn * (s.rest ? 0.2 : 0.6); if (hasW) p.weapon = R.weapon + sn * 0.2;
      p.lean = 1; // lean into the run
    } else if (!a) {
      // idle breathing: knees soften every ~0.7s and the upper body sinks a pixel
      if (Math.floor((st.time || 0) * 1.4) % 2) { p.legs = 'standB'; if (hasW) p.weapon = R.weapon + 0.12; }
    }
    if (st.hurt) { p.front = -0.3; p.back = -0.5; p.lean = -1; if (hasW) p.weapon = (R.weapon || 0) + 0.5; }

    if (a) {
      const u = PL.U.clamp(a.u || 0, 0, 1);
      const ease = 1 - (1 - u) * (1 - u);
      const ground = st.move !== 'jump' && st.move !== 'fall';
      const restW = R.weapon == null ? R.front : R.weapon;
      let f, w;
      switch (a.style) {
        case 'swing': {
          const from = a.from != null ? a.from : 3.3, to = a.to != null ? a.to : 0.45;
          const over = to + (to < from ? -0.3 : 0.3); // follow-through carries the blade past the target
          if (a.stage === 'windup') f = PL.U.lerp(restW, from, ease);
          else if (a.stage === 'active') f = PL.U.lerp(from, to, ease);
          else f = u < 0.35 ? PL.U.lerp(to, over, u / 0.35) : PL.U.lerp(over, restW, (u - 0.35) / 0.65);
          w = f; p.back = 0.3;
          if (ground) p.legs = a.stage === 'windup' ? 'crouch' : 'run0';
          break;
        }
        case 'cast2': // rising backhand cast
          if (a.stage === 'windup') { f = PL.U.lerp(R.front, 0.2, ease); w = 1.2; }
          else if (a.stage === 'active') { f = 2.2; w = 2.4; }
          else { f = 1.4; w = 2.6; }
          p.back = 0.3;
          if (ground && st.move !== 'run') p.legs = 'run0';
          break;
        case 'castBig': // both hands up, then thrust forward
          if (a.stage === 'windup') { f = PL.U.lerp(R.front, 3.0, ease); w = 3.1; p.back = PL.U.lerp(0.15, 2.9, ease); }
          else if (a.stage === 'active') { f = 1.6; w = 1.7; p.back = 1.5; }
          else { f = 1.2; w = 2.2; p.back = 0.6; }
          if (ground) p.legs = a.stage === 'windup' ? 'crouch' : 'run0';
          break;
        case 'slam':
          if (a.stage === 'windup') { f = PL.U.lerp(restW, 3.3, ease); }
          else { f = a.stage === 'active' ? PL.U.lerp(3.3, 0.3, Math.min(1, u * 2)) : 0.3; if (ground) p.legs = 'crouch'; }
          w = f; p.back = a.stage === 'windup' ? 2.9 : 0.5;
          break;
        case 'thrust':
          if (a.stage === 'windup') { f = 2.6; w = 2.9; if (ground) p.legs = 'crouch'; }
          else if (a.stage === 'active') { f = 1.55; w = 1.57; if (ground) p.legs = 'run0'; }
          else { f = 0.9; w = 1.2; }
          p.back = a.stage === 'active' ? -0.4 : 0.4;
          break;
        case 'cast':
          if (a.stage === 'windup') { f = PL.U.lerp(R.front, 2.6, ease); w = 3.0; }
          else if (a.stage === 'active') { f = 1.6; w = 1.75; }
          else { f = 1.1; w = 2.4; }
          p.back = a.stage === 'windup' ? 1.4 : 0.5;
          if (ground && st.move !== 'run') p.legs = 'run0';
          break;
        case 'shoot': case 'shootUp': {
          const aim = a.style === 'shootUp' ? 2.5 : 1.57;
          f = aim; w = aim;
          if (a.stage === 'windup') { p.back = aim; p.backLen = 3; p.weaponName = 'bowDrawn'; }
          else if (a.stage === 'active') { p.back = aim - 0.4; p.backLen = 6; }
          else { f = aim - 0.25; w = aim - 0.25; p.back = 0.4; }
          if (ground && st.move !== 'run') p.legs = 'run0';
          break;
        }
        case 'raise':
          f = PL.U.lerp(R.front, 3.0, ease); w = 3.1; p.back = PL.U.lerp(0.15, 2.9, ease);
          if (ground && a.stage === 'active') p.legs = 'crouch';
          break;
        case 'jab': // back-hand straight punch
          if (a.stage === 'windup') { f = 0.9; p.back = 0.2; if (ground) p.legs = 'crouch'; }
          else if (a.stage === 'active') { f = -0.2; p.back = 1.57; p.backLen = 11; if (ground) p.legs = 'run0'; }
          else { f = 0.6; p.back = 0.9; p.backLen = 8; }
          w = f;
          break;
        case 'kick':
          if (a.stage === 'windup') { f = 1.2; p.back = -0.4; if (ground) p.legs = 'crouch'; }
          else if (a.stage === 'active') { f = 0.9; p.back = -0.8; if (ground) p.legs = 'kick'; }
          else { f = 0.6; p.back = 0; if (ground) p.legs = u < 0.5 ? 'kick' : 'stand'; }
          w = f;
          break;
        case 'parry': // forearms crossed up in front of the face
          f = 2.3; p.back = 2.0; w = f;
          if (ground) p.legs = 'crouch';
          break;
        case 'dive': // plunging down with the weapon pointed at the ground
          f = 0.35; w = 0.05; p.back = 2.6;
          break;
        case 'guard':
          f = 0.7; w = 2.0; p.back = 1.5; p.backLen = 6;
          if (ground && st.move !== 'run') p.legs = 'crouch';
          break;
        case 'bash':
          if (a.stage === 'windup') { f = 0.4; w = 2.6; p.back = 0.9; p.backLen = 5; if (ground) p.legs = 'crouch'; }
          else if (a.stage === 'active') { f = 0.5; w = 2.5; p.back = 1.57; p.backLen = 9; if (ground) p.legs = 'run0'; }
          else { f = 0.5; w = 2.4; p.back = 1.3; }
          break;
        case 'punch':
          if (a.stage === 'windup') { f = -0.7; p.back = 1.0; if (ground) p.legs = 'crouch'; }
          else if (a.stage === 'active') { f = 1.57; p.back = -0.5; if (ground) p.legs = 'run0'; }
          else { f = 1.0; p.back = 0.2; }
          w = f;
          break;
        default:
          f = 1.57; w = 1.57;
      }
      p.front = f;
      if (hasW) p.weapon = w;
      // Body language: pull back on the wind-up, commit forward on the hit, settle during recovery.
      const melee = a.style === 'swing' || a.style === 'slam' || a.style === 'thrust' || a.style === 'punch' || a.style === 'bash' || a.style === 'jab' || a.style === 'kick';
      if (a.stage === 'windup') p.lean = melee ? -1 : (a.style === 'shoot' || a.style === 'shootUp') ? -1 : 0;
      else if (a.stage === 'active') p.lean = (melee || a.style === 'cast' || a.style === 'cast2' || a.style === 'castBig') ? 1 : 0;
      else p.lean = u < 0.5 && melee ? 1 : 0;
      if (a.crouch && ground) p.legs = 'crouch';
      if (st.hurt) p.lean = -1;
      // Shield bearers keep the shield up through ordinary swings.
      if (s.shield && (a.style === 'swing' || a.style === 'thrust')) p.back = Math.max(p.back, 1.1);
    }
    if (s.backWeapon) p.backWeapon = a ? p.back + 0.6 : 1.3 + p.back * 0.2;
    return p;
  }

  // Opaque pixels of the current frame relative to the feet anchor (used for the death "shatter").
  function pixels(id, pose, facing, maxCount) {
    const s = spec(id), k = s.pixelScale || 1, { AX, FOOT } = dims(s);
    const buf = frame(id, pose).buf;
    let count = 0;
    for (let i = 0; i < buf.px.length; i += k) if (buf.px[i]) count++;
    const step = k * Math.max(1, Math.ceil(Math.sqrt(count / (maxCount || 400))));
    const out = [];
    for (let y = 0; y < buf.h; y += step) for (let x = 0; x < buf.w; x += step) {
      const c = buf.px[y * buf.w + x];
      if (!c) continue;
      const dx = x - AX * k;
      out.push({ dx: facing >= 0 ? dx : -dx, dy: y - (FOOT + 1) * k, c });
    }
    return { list: out, size: step };
  }

  const shadowCache = {};
  function drawShadow(ctx, sx, sy, width) {
    const w = Math.max(8, Math.round(width)) | 1;
    let img = shadowCache[w];
    if (!img) {
      const b = new PL.Pixel.Buf(w, 3);
      for (let x = 0; x < w; x++) {
        const t = Math.abs(x - (w >> 1)) / (w / 2);
        if (t < 0.95) b.put(x, 1, '#000000');
        if (t < 0.7) { b.put(x, 0, '#000000'); b.put(x, 2, '#000000'); }
      }
      img = shadowCache[w] = b.toCanvas();
    }
    ctx.globalAlpha = 0.32;
    ctx.drawImage(img, Math.round(sx - w / 2), Math.round(sy - 2));
    ctx.globalAlpha = 1;
  }

  function portrait(id) {
    const s = spec(id);
    const R = REST[s.weapon || 'none'];
    const pose = s.kind && s.kind !== 'humanoid' ? idlePose(s) : { legs: 'stand', front: R.front, back: 0.15, weapon: s.weapon ? R.weapon : null, backWeapon: s.backWeapon ? 1.3 : null };
    const buf = frame(id, pose).buf;
    const bb = buf.bbox();
    const c = document.createElement('canvas');
    c.width = bb.x1 - bb.x0 + 1; c.height = bb.y1 - bb.y0 + 1;
    c.getContext('2d').drawImage(buf.toCanvas(), -bb.x0, -bb.y0);
    return c;
  }

  return {
    has: (id) => !!(PL.SPRITE_SPECS && PL.SPRITE_SPECS[id]),
    draw, poseFor, portrait, pixels, drawShadow, beginFrame, endFrame, prewarm,
    cacheSize: () => frames.size,
    height: (id) => info(id).h,
    width: (id) => info(id).w
  };
})();
