import * as THREE from 'three';

// Procedural CanvasTexture PBR generators so the gallery looks rich, differentiated,
// and museum-grade with zero external image loading failures and tiny bundle size.

const textureCache = new Map();

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

// Deterministic pseudo-random helper
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, isColor = true, anisotropy = 4 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

// Differentiated PBR marble floor (albedo + roughnessMap + bumpMap)
// Rich cream Calacatta tiles framed with darker taupe border bands & brass corner inlays.
export function getMarbleFloorPBR(repeatX = 9, repeatY = 10) {
  const key = `marble-floor-pbr-${repeatX}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 512;
  const albedoC = createCanvas(size, size);
  const roughC = createCanvas(size, size);
  const bumpC = createCanvas(size, size);
  const aCtx = albedoC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rng = mulberry32(42);

  // Albedo base — warm cream-taupe marble (darker than columns so pillars pop)
  aCtx.fillStyle = '#ddd4c4';
  aCtx.fillRect(0, 0, size, size);
  // Roughness base — polished marble stone (low value = glossy)
  rCtx.fillStyle = '#2d2d2d';
  rCtx.fillRect(0, 0, size, size);
  // Bump base
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, size, size);

  // Alternating slight checkerboard stone variation for rich palace depth
  const half = size / 2;
  const quadTones = ['rgba(202, 190, 170, 0.42)', 'rgba(232, 224, 210, 0.36)'];
  for (let gy = 0; gy < 2; gy++) {
    for (let gx = 0; gx < 2; gx++) {
      aCtx.fillStyle = quadTones[(gx + gy) % 2];
      aCtx.fillRect(gx * half, gy * half, half, half);
      // Slight per-tile sheen variation
      rCtx.fillStyle = (gx + gy) % 2 === 0 ? 'rgba(65,65,65,0.28)' : 'rgba(30,30,30,0.22)';
      rCtx.fillRect(gx * half, gy * half, half, half);
    }
  }

  // Soft tonal mineral clouds across the slab
  for (let i = 0; i < 48; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 36 + rng() * 130;
    const grad = aCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(176,162,140,0.3)' : 'rgba(250,245,235,0.36)');
    grad.addColorStop(1, 'rgba(221,212,196,0)');
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, size, size);

    const rGrad = rCtx.createRadialGradient(x, y, 0, x, y, r);
    rGrad.addColorStop(0, i % 2 === 0 ? 'rgba(85,85,85,0.2)' : 'rgba(25,25,25,0.18)');
    rGrad.addColorStop(1, 'rgba(45,45,45,0)');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(0, 0, size, size);
  }

  // Rich slate & antique-gold marble veins
  for (let v = 0; v < 26; v++) {
    let x = rng() * size;
    let y = rng() * size;
    const isGold = v % 4 === 0;
    const alpha = isGold ? 0.22 + rng() * 0.14 : 0.18 + rng() * 0.16;
    const lw = 0.8 + rng() * 2.4;

    aCtx.beginPath();
    bCtx.beginPath();
    rCtx.beginPath();
    aCtx.moveTo(x, y);
    bCtx.moveTo(x, y);
    rCtx.moveTo(x, y);

    for (let s = 0; s < 16; s++) {
      x += (rng() - 0.25) * 44;
      y += (rng() - 0.5) * 32;
      aCtx.lineTo(x, y);
      bCtx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }

    aCtx.strokeStyle = isGold
      ? `rgba(186, 148, 82, ${alpha})`
      : `rgba(110, 102, 92, ${alpha})`;
    aCtx.lineWidth = lw;
    aCtx.stroke();

    bCtx.strokeStyle = `rgba(95, 95, 95, ${alpha * 0.7})`;
    bCtx.lineWidth = lw * 0.85;
    bCtx.stroke();

    rCtx.strokeStyle = isGold ? 'rgba(130, 130, 130, 0.28)' : 'rgba(95, 95, 95, 0.24)';
    rCtx.lineWidth = lw;
    rCtx.stroke();
  }

  // Darker stone framing borders inside each tile
  const borderW = 14;
  aCtx.strokeStyle = 'rgba(116, 102, 86, 0.52)';
  aCtx.lineWidth = borderW;
  aCtx.strokeRect(borderW / 2, borderW / 2, size - borderW, size - borderW);

  // Recessed grout lines (higher roughness, darker bump)
  const drawGrout = (ctx, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.strokeRect(1, 1, size - 2, size - 2);
    ctx.beginPath();
    ctx.moveTo(half, 0);
    ctx.lineTo(half, size);
    ctx.moveTo(0, half);
    ctx.lineTo(size, half);
    ctx.stroke();
  };
  drawGrout(aCtx, 'rgba(96, 84, 68, 0.65)', 3);
  drawGrout(rCtx, '#a8a8a8', 4);
  drawGrout(bCtx, '#3a3a3a', 4);

  // Brass diamond inlays at tile intersections
  const drawDiamond = (cx, cy, r) => {
    aCtx.fillStyle = 'rgba(196, 154, 76, 0.92)';
    aCtx.beginPath();
    aCtx.moveTo(cx, cy - r);
    aCtx.lineTo(cx + r, cy);
    aCtx.lineTo(cx, cy + r);
    aCtx.lineTo(cx - r, cy);
    aCtx.closePath();
    aCtx.fill();

    rCtx.fillStyle = '#383838';
    rCtx.beginPath();
    rCtx.moveTo(cx, cy - r);
    rCtx.lineTo(cx + r, cy);
    rCtx.lineTo(cx, cy + r);
    rCtx.lineTo(cx - r, cy);
    rCtx.closePath();
    rCtx.fill();
  };
  drawDiamond(half, half, 9);
  drawDiamond(0, 0, 9);
  drawDiamond(size, 0, 9);
  drawDiamond(0, size, 9);
  drawDiamond(size, size, 9);

  const pbr = {
    map: finalizeTexture(albedoC, { repeatX, repeatY, isColor: true }),
    roughnessMap: finalizeTexture(roughC, { repeatX, repeatY, isColor: false }),
    bumpMap: finalizeTexture(bumpC, { repeatX, repeatY, isColor: false }),
  };
  textureCache.set(key, pbr);
  return pbr;
}

export function getMarbleFloorTexture() {
  return getMarbleFloorPBR().map;
}

// Warm matte Venetian plaster / limestone walls — noticeably warmer & darker than marble columns
export function getWallPlasterPBR(repeatX = 4, repeatY = 2) {
  const key = `wall-plaster-pbr-${repeatX}-${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 512;
  const albedoC = createCanvas(size, size);
  const roughC = createCanvas(size, size);
  const bumpC = createCanvas(size, size);
  const aCtx = albedoC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rng = mulberry32(99);

  aCtx.fillStyle = '#cec2ae';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#c8c8c8';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Broad warm plaster tonal washes
  for (let i = 0; i < 60; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 30 + rng() * 100;
    const grad = aCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(222,211,192,0.18)' : 'rgba(164,148,125,0.16)');
    grad.addColorStop(1, 'rgba(206,194,174,0)');
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, size, size);
  }

  // Fine mineral plaster trowel speckle for realistic light catch
  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 2 + rng() * 8;
    aCtx.fillStyle = i % 2 === 0 ? 'rgba(248,240,224,0.06)' : 'rgba(130,115,95,0.07)';
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();

    const gVal = i % 2 === 0 ? 150 : 105;
    bCtx.fillStyle = `rgba(${gVal},${gVal},${gVal},0.16)`;
    bCtx.fillRect(x, y, r * 0.8, r * 0.5);

    const rVal = i % 2 === 0 ? 190 : 225;
    rCtx.fillStyle = `rgba(${rVal},${rVal},${rVal},0.18)`;
    rCtx.fillRect(x, y, r, r);
  }

  // Subtle architectural stone ashlar seam lines
  aCtx.strokeStyle = 'rgba(132, 118, 98, 0.14)';
  aCtx.lineWidth = 2;
  bCtx.strokeStyle = 'rgba(65, 65, 65, 0.35)';
  bCtx.lineWidth = 2;
  for (let y = 128; y < size; y += 128) {
    aCtx.beginPath();
    aCtx.moveTo(0, y);
    aCtx.lineTo(size, y);
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  const pbr = {
    map: finalizeTexture(albedoC, { repeatX, repeatY, isColor: true }),
    roughnessMap: finalizeTexture(roughC, { repeatX, repeatY, isColor: false }),
    bumpMap: finalizeTexture(bumpC, { repeatX, repeatY, isColor: false }),
  };
  textureCache.set(key, pbr);
  return pbr;
}

export function getWallPlasterTexture() {
  return getWallPlasterPBR().map;
}

// Fluted Carrara ivory marble PBR for columns — bright crisp highlights that stand out against warmer walls
export function getColumnMarblePBR() {
  const key = 'column-marble-pbr';
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 512;
  const h = 512;
  const albedoC = createCanvas(w, h);
  const roughC = createCanvas(w, h);
  const bumpC = createCanvas(w, h);
  const aCtx = albedoC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rng = mulberry32(137);

  aCtx.fillStyle = '#f2ece2';
  aCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#525252';
  rCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#c0c0c0';
  bCtx.fillRect(0, 0, w, h);

  // Subtle vertical Carrara veins
  for (let v = 0; v < 20; v++) {
    let x = rng() * w;
    let y = 0;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    while (y < h) {
      x += (rng() - 0.5) * 18;
      y += 28 + rng() * 34;
      aCtx.lineTo(x, y);
    }
    aCtx.strokeStyle =
      v % 4 === 0 ? 'rgba(182, 148, 86, 0.16)' : 'rgba(148, 142, 134, 0.18)';
    aCtx.lineWidth = 1 + rng() * 2;
    aCtx.stroke();
  }

  // Classical vertical fluting shading (baked micro-AO + crisp bump map)
  const flutes = 20;
  const fw = w / flutes;
  for (let i = 0; i < flutes; i++) {
    const x0 = i * fw;
    const gradA = aCtx.createLinearGradient(x0, 0, x0 + fw, 0);
    gradA.addColorStop(0, 'rgba(255,252,246,0.22)');
    gradA.addColorStop(0.25, 'rgba(140,128,112,0.16)');
    gradA.addColorStop(0.5, 'rgba(115,104,90,0.24)');
    gradA.addColorStop(0.75, 'rgba(140,128,112,0.14)');
    gradA.addColorStop(1, 'rgba(255,252,246,0.22)');
    aCtx.fillStyle = gradA;
    aCtx.fillRect(x0, 0, fw, h);

    const gradB = bCtx.createLinearGradient(x0, 0, x0 + fw, 0);
    gradB.addColorStop(0, '#f2f2f2');
    gradB.addColorStop(0.2, '#b0b0b0');
    gradB.addColorStop(0.5, '#3a3a3a');
    gradB.addColorStop(0.8, '#b0b0b0');
    gradB.addColorStop(1, '#f2f2f2');
    bCtx.fillStyle = gradB;
    bCtx.fillRect(x0, 0, fw, h);

    const gradR = rCtx.createLinearGradient(x0, 0, x0 + fw, 0);
    gradR.addColorStop(0, '#3d3d3d');
    gradR.addColorStop(0.5, '#7c7c7c');
    gradR.addColorStop(1, '#3d3d3d');
    rCtx.fillStyle = gradR;
    rCtx.fillRect(x0, 0, fw, h);
  }

  const pbr = {
    map: finalizeTexture(albedoC, { repeatX: 1, repeatY: 1, isColor: true }),
    roughnessMap: finalizeTexture(roughC, { repeatX: 1, repeatY: 1, isColor: false }),
    bumpMap: finalizeTexture(bumpC, { repeatX: 1, repeatY: 1, isColor: false }),
  };
  textureCache.set(key, pbr);
  return pbr;
}

// Honed dark Emperador marble for plinths, baseboards & stair accents (contrast anchor)
export function getDarkMarbleTexture() {
  const key = 'dark-marble';
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 256;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(2026);

  ctx.fillStyle = '#3b332b';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 24; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 20 + rng() * 64;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(78, 66, 54, 0.35)' : 'rgba(32, 27, 22, 0.4)');
    grad.addColorStop(1, 'rgba(59, 51, 43, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  for (let v = 0; v < 14; v++) {
    let x = rng() * size;
    let y = rng() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 10; s++) {
      x += (rng() - 0.3) * 36;
      y += (rng() - 0.5) * 28;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      v % 3 === 0 ? 'rgba(204, 166, 98, 0.24)' : 'rgba(145, 130, 114, 0.22)';
    ctx.lineWidth = 0.8 + rng() * 1.4;
    ctx.stroke();
  }

  const tex = finalizeTexture(canvas, { repeatX: 2, repeatY: 1, isColor: true });
  textureCache.set(key, tex);
  return tex;
}

// Soft vertical baked ambient occlusion gradient (used along wall-floor, wall-ceiling & balcony edges)
export function getAOGradientTexture() {
  const key = 'ao-gradient';
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 16;
  const h = 128;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0, 'rgba(34, 26, 18, 0.56)');
  grad.addColorStop(0.32, 'rgba(34, 26, 18, 0.24)');
  grad.addColorStop(0.7, 'rgba(34, 26, 18, 0.06)');
  grad.addColorStop(1, 'rgba(34, 26, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

// Radial baked contact shadow disc for column plinths and pedestals
export function getRadialAOTexture() {
  const key = 'radial-ao';
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 128;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(26, 19, 12, 0.52)');
  grad.addColorStop(0.45, 'rgba(26, 19, 12, 0.26)');
  grad.addColorStop(0.8, 'rgba(26, 19, 12, 0.06)');
  grad.addColorStop(1, 'rgba(26, 19, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getGardenGrassTexture() {
  if (textureCache.has('garden-grass')) return textureCache.get('garden-grass');

  const size = 256;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(7);

  ctx.fillStyle = '#4f7a46';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(98, 145, 76, 0.35)'
        : i % 3 === 1
        ? 'rgba(60, 96, 52, 0.3)'
        : 'rgba(130, 168, 92, 0.22)';
    ctx.fillRect(rng() * size, rng() * size, 2 + rng() * 4, 4 + rng() * 8);
  }

  const tex = finalizeTexture(canvas, { repeatX: 16, repeatY: 16, isColor: true });
  textureCache.set('garden-grass', tex);
  return tex;
}

// Create a crisp, museum-quality architectural artwork texture for each painting
export function getPaintingArtworkTexture(painting) {
  const key = `painting-${painting.id}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 768;
  const h = 512;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const [c0, c1, c2, c3] = painting.palette;
  const rng = mulberry32(
    painting.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 13, 17)
  );

  // Rich painterly gradient background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, c0);
  bg.addColorStop(0.55, c1);
  bg.addColorStop(1, c0);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle canvas weave sheen
  for (let i = 0; i < 45; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 30 + rng() * 110;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `${c2}28`);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // Distinct geometric / expressive museum motif per painting
  ctx.save();
  ctx.translate(w * 0.5, h * 0.44);

  if (painting.motif === 'labzero') {
    for (let r = 55; r <= 170; r += 38) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.45, r * 0.72, -0.22, 0, Math.PI * 2);
      ctx.strokeStyle = `${c3}55`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fillStyle = c2;
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 185, Math.sin(a) * 85, 8 + (i % 3) * 3, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? c3 : c2;
      ctx.fill();
    }
  } else if (painting.motif === 'mindbloom') {
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(45, -80, 0, -145);
      ctx.quadraticCurveTo(-45, -80, 0, 0);
      ctx.fillStyle = i % 2 === 0 ? `${c2}aa` : `${c3}88`;
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fillStyle = c3;
    ctx.fill();
  } else if (painting.motif === 'gallery') {
    ctx.strokeStyle = c1;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 10, 118, Math.PI, 0);
    ctx.lineTo(118, 120);
    ctx.lineTo(-118, 120);
    ctx.closePath();
    ctx.stroke();
    for (let x = -80; x <= 80; x += 40) {
      ctx.fillStyle = `${c2}66`;
      ctx.fillRect(x - 7, -10, 14, 130);
    }
    ctx.beginPath();
    ctx.arc(0, -10, 34, 0, Math.PI * 2);
    ctx.fillStyle = `${c1}cc`;
    ctx.fill();
  } else if (painting.motif === 'vision') {
    const sunGrad = ctx.createRadialGradient(0, 20, 10, 0, 20, 150);
    sunGrad.addColorStop(0, c3);
    sunGrad.addColorStop(0.5, c2);
    sunGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(0, 20, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c0;
    ctx.fillRect(-w * 0.5, 58, w, 120);
    ctx.strokeStyle = `${c3}99`;
    ctx.lineWidth = 2;
    for (let y = 74; y < 140; y += 16) {
      ctx.beginPath();
      ctx.moveTo(-140 + (y - 74), y);
      ctx.lineTo(140 - (y - 74), y);
      ctx.stroke();
    }
  } else if (painting.motif === 'neural' || painting.motif === 'code') {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      pts.push([(rng() - 0.5) * 440, (rng() - 0.5) * 230]);
    }
    ctx.strokeStyle = `${c3}55`;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < 155) {
          ctx.beginPath();
          ctx.moveTo(pts[i][0], pts[i][1]);
          ctx.lineTo(pts[j][0], pts[j][1]);
          ctx.stroke();
        }
      }
    }
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fillStyle = c2;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = c3;
      ctx.fill();
    }
  } else if (painting.motif === 'academic' || painting.motif === 'laurel' || painting.motif === 'certificate') {
    ctx.strokeStyle = `${c3}cc`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -4, 108, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `${c2}aa`;
    ctx.beginPath();
    ctx.arc(0, -4, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c0;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 34 : 15;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, -4 + Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, -4 + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
      ctx.lineTo(Math.cos(a) * (i % 2 === 0 ? 150 : 95), Math.sin(a) * (i % 2 === 0 ? 150 : 95));
      ctx.strokeStyle = i % 2 === 0 ? `${c2}bb` : `${c3}66`;
      ctx.lineWidth = i % 2 === 0 ? 4 : 2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fillStyle = c3;
    ctx.fill();
  }
  ctx.restore();

  const plateGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
  plateGrad.addColorStop(0, 'rgba(10, 10, 14, 0)');
  plateGrad.addColorStop(1, 'rgba(10, 10, 14, 0.82)');
  ctx.fillStyle = plateGrad;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  ctx.strokeStyle = 'rgba(222, 190, 120, 0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.fillStyle = 'rgba(232, 204, 140, 0.95)';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${painting.code}  ·  ${painting.category.toUpperCase()}`, w / 2, h - 82);

  ctx.fillStyle = '#faf7f2';
  ctx.font = '600 34px Cinzel, Georgia, serif';
  ctx.fillText(painting.title, w / 2, h - 40);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

// Create a crisp sign plaque texture for the exterior facade & gallery wing headers
export function getSignTexture(text, subtitle = '', options = {}) {
  const key = `sign-${text}-${subtitle}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const w = options.width || 1024;
  const h = options.height || 220;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = options.bg || '#1c1814';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = options.border || '#c8a45e';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.fillStyle = options.textColor || '#f2e3c2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${options.fontSize || 58}px Cinzel, Georgia, serif`;
  ctx.fillText(text, w / 2, subtitle ? h * 0.42 : h * 0.5);

  if (subtitle) {
    ctx.fillStyle = '#c8a45e';
    ctx.font = '500 24px Inter, system-ui, sans-serif';
    ctx.fillText(subtitle.toUpperCase(), w / 2, h * 0.72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}
