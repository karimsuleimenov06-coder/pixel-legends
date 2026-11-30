// Coloured light map. Each frame lights are accumulated into a low-res RGB map (one texel per 4x4
// screen pixels) which is multiplied over the scene with bilinear filtering for soft falloff, plus an
// additive glow map that blooms around strong light sources (torches, crystals, magic).
window.PL = window.PL || {};

PL.Lighting = (function () {
  const lights = [];
  const colorCache = {};
  let cell = 4, mapC, mapG, mapImg, glowC, glowG, glowImg, cols = 0, rows = 0, acc = null, gacc = null;
  let frameNo = 0, lastCamX = 0, lastOffY = 0, haveMap = false;

  const WARM = [1.0, 0.62, 0.3], COOL = [0.62, 0.76, 1.0];

  function rgb(hex) {
    if (colorCache[hex]) return colorCache[hex];
    const c = PL.Pixel.hexToRgb(hex);
    return (colorCache[hex] = [c[0] / 255, c[1] / 255, c[2] / 255]);
  }

  function ensure(c, r) {
    if (c === cols && r === rows) return;
    cols = c; rows = r;
    mapC = document.createElement('canvas'); mapC.width = c; mapC.height = r;
    glowC = document.createElement('canvas'); glowC.width = c; glowC.height = r;
    mapG = mapC.getContext('2d'); glowG = glowC.getContext('2d');
    mapImg = mapG.createImageData(c, r); glowImg = glowG.createImageData(c, r);
    acc = new Float32Array(c * r * 3); gacc = new Float32Array(c * r * 3);
    haveMap = false;
  }

  function begin() { lights.length = 0; }

  // color: '#rrggbb' or omitted (warm=true -> firelight, otherwise cool neutral light).
  function add(x, y, radius, intensity, warm, color) {
    lights.push({ x, y, r: radius, i: intensity, c: color ? rgb(color) : warm ? WARM : COOL, glow: !!(warm || color) });
  }

  // Each light only touches the cells inside its own radius (instead of every cell x every light).
  function compute(camX, offY, ambient, low) {
    const c = cols, r = rows, C = cell;
    const [ar, ag, ab] = ambient;
    for (let k = 0; k < c * r * 3; k += 3) { acc[k] = ar; acc[k + 1] = ag; acc[k + 2] = ab; }
    gacc.fill(0);
    for (const l of lights) {
      const x0 = Math.max(0, Math.floor((l.x - l.r - camX) / C)), x1 = Math.min(c - 1, Math.ceil((l.x + l.r - camX) / C));
      const y0 = Math.max(0, Math.floor((l.y - l.r + offY) / C)), y1 = Math.min(r - 1, Math.ceil((l.y + l.r + offY) / C));
      if (x0 > x1 || y0 > y1) continue;
      const r2 = l.r * l.r, inv = 1 / l.r, cr = l.c[0], cg = l.c[1], cb = l.c[2], glow = l.glow && !low;
      for (let y = y0; y <= y1; y++) {
        const dy = y * C - offY - l.y, dy2 = dy * dy;
        if (dy2 >= r2) continue;
        let k = (y * c + x0) * 3;
        for (let x = x0; x <= x1; x++, k += 3) {
          const dx = x * C + camX - l.x, d2 = dx * dx + dy2;
          if (d2 >= r2) continue;
          const f = 1 - Math.sqrt(d2) * inv;
          const sh = f * f * (3 - 2 * f) * l.i;
          acc[k] += cr * sh; acc[k + 1] += cg * sh; acc[k + 2] += cb * sh;
          if (glow) { const q = sh * f; gacc[k] += cr * q; gacc[k + 1] += cg * q; gacc[k + 2] += cb * q; }
        }
      }
    }
    const md = mapImg.data, gd = glowImg.data;
    for (let i = 0, k = 0; i < c * r; i++, k += 3) {
      const o = i * 4;
      md[o] = acc[k] * 255; md[o + 1] = acc[k + 1] * 255; md[o + 2] = acc[k + 2] * 255; md[o + 3] = 255;
      if (!low) { gd[o] = gacc[k] * 255; gd[o + 1] = gacc[k + 1] * 255; gd[o + 2] = gacc[k + 2] * 255; gd[o + 3] = 255; }
    }
    mapG.putImageData(mapImg, 0, 0);
    if (!low) glowG.putImageData(glowImg, 0, 0);
  }

  function render(ctx, camX, offY, ambient) {
    const low = PL.Quality && PL.Quality.low;
    const want = low ? 8 : 4;
    if (want !== cell) { cell = want; cols = 0; }
    const c = Math.ceil(PL.VIEW_W / cell) + 2, r = Math.ceil(PL.VIEW_H / cell) + 2;
    ensure(c, r);
    frameNo++;
    // Low quality recomputes the map every other frame and shifts the previous one by the camera delta.
    if (!low || !haveMap || frameNo % 2 === 0) { compute(camX, offY, ambient, low); lastCamX = camX; lastOffY = offY; haveMap = true; }
    const sx = lastCamX - camX, sy = offY - lastOffY;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(mapC, sx, sy, c * cell, r * cell);
    if (!low) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.42;
      ctx.drawImage(glowC, sx, sy, c * cell, r * cell);
    }
    ctx.restore();
  }

  return { begin, add, render };
})();
