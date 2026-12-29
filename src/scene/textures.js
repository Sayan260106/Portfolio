import * as THREE from 'three';

// Procedural CanvasTexture generators so the gallery looks crisp, rich, and museum-grade
// with zero external image loading failures and fast initial transfer size.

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

export function getMarbleFloorTexture() {
  if (textureCache.has('marble-floor')) return textureCache.get('marble-floor');

  const size = 512;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(42);

  // Warm ivory Carrara base
  ctx.fillStyle = '#f3f0ea';
  ctx.fillRect(0, 0, size, size);

  // Soft tonal clouds
  for (let i = 0; i < 40; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 40 + rng() * 140;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(225,220,210,0.35)' : 'rgba(255,253,249,0.4)');
    grad.addColorStop(1, 'rgba(243,240,234,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  // Subtle grey/gold marble veins
  for (let v = 0; v < 18; v++) {
    ctx.beginPath();
    let x = rng() * size;
    let y = rng() * size;
    ctx.moveTo(x, y);
    const steps = 16;
    for (let s = 0; s < steps; s++) {
      x += (rng() - 0.25) * 48;
      y += (rng() - 0.5) * 32;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      v % 5 === 0
        ? `rgba(195, 165, 110, ${0.14 + rng() * 0.1})`
        : `rgba(145, 142, 138, ${0.12 + rng() * 0.12})`;
    ctx.lineWidth = 0.8 + rng() * 2.1;
    ctx.stroke();
  }

  // Large palace tile grid with delicate gold-tinted grout lines
  ctx.strokeStyle = 'rgba(182, 166, 138, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  // Tiny corner brass diamond inlay
  const drawDiamond = (cx, cy, r) => {
    ctx.fillStyle = 'rgba(198, 162, 92, 0.65)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fill();
  };
  drawDiamond(size / 2, size / 2, 7);
  drawDiamond(0, 0, 7);
  drawDiamond(size, 0, 7);
  drawDiamond(0, size, 7);
  drawDiamond(size, size, 7);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set('marble-floor', tex);
  return tex;
}

export function getWallPlasterTexture() {
  if (textureCache.has('wall-plaster')) return textureCache.get('wall-plaster');

  const size = 256;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(99);

  ctx.fillStyle = '#ede7dc';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 4 + rng() * 18;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,245,0.08)' : 'rgba(180,168,148,0.07)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set('wall-plaster', tex);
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

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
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
    // Orbiting rings & glowing nodes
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
    // Botanical lotus / blooming petals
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
    // Classical arch & gilded columns silhouette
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
    // Radiant sunrise over minimalist horizon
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
    // Connected constellation / lattice graph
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
    // Emblematic medallion / academic seal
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
    // Stylized star / crest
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
    // Dynamic arcs / compass / spark motif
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

  // Bottom gallery title plate painted subtly into the composition
  const plateGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
  plateGrad.addColorStop(0, 'rgba(10, 10, 14, 0)');
  plateGrad.addColorStop(1, 'rgba(10, 10, 14, 0.82)');
  ctx.fillStyle = plateGrad;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  // Delicate inner border
  ctx.strokeStyle = 'rgba(222, 190, 120, 0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Category & Title text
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
