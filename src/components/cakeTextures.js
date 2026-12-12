import * as THREE from 'three';

/**
 * Generates high-resolution Carrara marble color & bump maps for the cake pedestal.
 */
export function createCarraraMarbleTextures() {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  // Cool pearl-alabaster marble base (prevents warm lighting from turning it peach)
  const baseGrad = ctx.createRadialGradient(size * 0.45, size * 0.45, 60, size * 0.5, size * 0.5, size * 0.65);
  baseGrad.addColorStop(0, '#fcfaf7');
  baseGrad.addColorStop(0.55, '#ede7e0');
  baseGrad.addColorStop(1, '#d7cec4');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Clouded mineral mottling
  for (let i = 0; i < 42; i++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const r = 70 + Math.random() * 140;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(195, 185, 176, 0.14)' : 'rgba(255, 252, 248, 0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Natural branching stone veins + subtle gold mineral fissures
  ctx.lineCap = 'round';
  bCtx.lineCap = 'round';
  for (let v = 0; v < 26; v++) {
    const isGold = v % 5 === 0;
    let x = Math.random() * size;
    let y = Math.random() * size;
    const angle = (Math.random() - 0.5) * 1.1;

    ctx.beginPath();
    bCtx.beginPath();
    ctx.moveTo(x, y);
    bCtx.moveTo(x, y);

    for (let s = 0; s < 14; s++) {
      x += Math.cos(angle + (Math.random() - 0.5) * 1.1) * 44;
      y += Math.sin(angle + (Math.random() - 0.5) * 1.1) * 44;
      ctx.lineTo(x, y);
      bCtx.lineTo(x, y);
    }

    ctx.strokeStyle = isGold ? 'rgba(186, 150, 88, 0.34)' : 'rgba(98, 96, 102, 0.30)';
    ctx.lineWidth = isGold ? 1.5 : 1.2 + Math.random() * 2.4;
    ctx.stroke();

    bCtx.strokeStyle = 'rgba(70, 70, 70, 0.35)';
    bCtx.lineWidth = ctx.lineWidth;
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Generates quilted ivory-cream patisserie fondant textures with subtle royal
 * diamond matelasse embossing and delicate golden shimmer micro-beading.
 */
export function createCoutureFondantTextures() {
  const w = 1024;
  const h = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');

  // Smooth warm pearl-ivory buttercream base
  const bodyGrad = ctx.createLinearGradient(0, 0, 0, h);
  bodyGrad.addColorStop(0, '#f2e8da');
  bodyGrad.addColorStop(0.14, '#fcf7ef');
  bodyGrad.addColorStop(0.55, '#fffaf3');
  bodyGrad.addColorStop(0.88, '#f6ecdf');
  bodyGrad.addColorStop(1, '#eadbc8');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#929292';
  bCtx.fillRect(0, 0, w, h);

  rCtx.fillStyle = '#969696';
  rCtx.fillRect(0, 0, w, h);

  // Subtle royal diamond quilting (matelasse) across the tier
  const cols = 16;
  const rows = 4;
  const dx = w / cols;
  const dy = h / rows;

  ctx.lineWidth = 1.6;
  bCtx.lineWidth = 3.2;
  rCtx.lineWidth = 2.5;

  for (let c = -rows; c <= cols + rows; c++) {
    const x0 = c * dx;
    // Diagonal line down-right
    ctx.strokeStyle = 'rgba(205, 178, 142, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + h * (dx / dy), h);
    ctx.stroke();

    // Diagonal line down-left
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 - h * (dx / dy), h);
    ctx.stroke();

    // Recessed crease in bump map for genuine pillowy 3D quilting
    bCtx.strokeStyle = 'rgba(40, 40, 40, 0.45)';
    bCtx.beginPath();
    bCtx.moveTo(x0, 0);
    bCtx.lineTo(x0 + h * (dx / dy), h);
    bCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(x0, 0);
    bCtx.lineTo(x0 - h * (dx / dy), h);
    bCtx.stroke();
  }

  // Tiny shimmering gold sugar pearls at quilted diamond intersections
  for (let r = 1; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = (c + (r % 2 === 0 ? 0 : 0.5)) * dx;
      const py = r * dy;

      const dotG = ctx.createRadialGradient(px - 1, py - 1, 0, px, py, 4.5);
      dotG.addColorStop(0, '#fff7db');
      dotG.addColorStop(0.55, '#dfc07c');
      dotG.addColorStop(1, 'rgba(200, 165, 102, 0)');
      ctx.fillStyle = dotG;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = '#ffffff';
      bCtx.beginPath();
      bCtx.arc(px, py, 3.2, 0, Math.PI * 2);
      bCtx.fill();

      rCtx.fillStyle = '#303030';
      rCtx.beginPath();
      rCtx.arc(px, py, 3.8, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  // Delicate double gold piping border near top & bottom rim
  [18, h - 18].forEach((ry) => {
    ctx.strokeStyle = 'rgba(216, 178, 102, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(w, ry);
    ctx.stroke();
  });

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

/**
 * Generates luxury crimson silk satin weave & crease shading textures for the bow.
 */
export function createSilkRibbonTextures() {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  // Deep garnet-crimson silk gradient with luminous center sheen and dark folded edges
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#2e0109');
  grad.addColorStop(0.16, '#6e061b');
  grad.addColorStop(0.38, '#a61230');
  grad.addColorStop(0.52, '#bc1a3b');
  grad.addColorStop(0.68, '#75071e');
  grad.addColorStop(0.86, '#920e28');
  grad.addColorStop(1, '#260107');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Fine horizontal silk warp threads & subtle longitudinal satin sheen waves
  for (let y = 0; y < h; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255, 200, 210, 0.055)' : 'rgba(18, 0, 4, 0.075)';
    ctx.fillRect(0, y, w, 1);
    bCtx.fillStyle = y % 4 === 0 ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.16)';
    bCtx.fillRect(0, y, w, 1);
  }

  // Subtle dark shadow band at the folded inner loop center (u ~ 0.5) for 3D loop depth
  const foldShadow = ctx.createLinearGradient(w * 0.35, 0, w * 0.72, 0);
  foldShadow.addColorStop(0, 'rgba(0,0,0,0)');
  foldShadow.addColorStop(0.55, 'rgba(18, 0, 4, 0.38)');
  foldShadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = foldShadow;
  ctx.fillRect(0, 0, w, h);

  // Soft golden-rose stitched selvedge shimmer along ribbon edges
  ctx.fillStyle = 'rgba(255, 198, 204, 0.26)';
  ctx.fillRect(0, 7, w, 2.5);
  ctx.fillRect(0, h - 9.5, w, 2.5);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Generates deep ruby-velvet petal color texture with botanical veins & crisp edge sheen.
 */
export function createVelvetRosePetalTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Vertical UV gradient: bottom (y=size, uv.y=0) is deep garnet core; top (y=0, uv.y=1) is luminous rose lip
  const g = ctx.createLinearGradient(0, size, 0, 0);
  g.addColorStop(0, '#1c0106');
  g.addColorStop(0.32, '#5a0415');
  g.addColorStop(0.70, '#9c0d29');
  g.addColorStop(0.92, '#cf1f43');
  g.addColorStop(1, '#eb4c6d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Radial core depth so petal edges stay soft and velvety
  const sideShade = ctx.createRadialGradient(size * 0.5, size * 0.42, 18, size * 0.5, size * 0.5, size * 0.65);
  sideShade.addColorStop(0, 'rgba(255, 120, 145, 0.08)');
  sideShade.addColorStop(0.75, 'rgba(40, 2, 10, 0.12)');
  sideShade.addColorStop(1, 'rgba(18, 0, 5, 0.42)');
  ctx.fillStyle = sideShade;
  ctx.fillRect(0, 0, size, size);

  ctx.lineCap = 'round';
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(size * 0.5 + i * 4, size);
    ctx.quadraticCurveTo(size * 0.5 + i * 16, size * 0.48, size * 0.5 + i * 22, 10);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(28, 0, 6, 0.32)' : 'rgba(255, 165, 180, 0.14)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
