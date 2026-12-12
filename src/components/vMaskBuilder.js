import * as THREE from 'three';
import maskPhotoUrl from '../assets/vendetta-mask.jpg';

const IMG_W = 987;
const IMG_H = 1024;
const PX_MID = 497;
const PY_ORIGIN = 532;
const PX_PER_UNIT = 385;

const TOP_CROWN_Y = (PY_ORIGIN - 138) / PX_PER_UNIT; // ~ +1.023
const CHIN_TIP_Y = (PY_ORIGIN - 968) / PX_PER_UNIT; // ~ -1.132
const EYE_CENTER_X = (675 - PX_MID) / PX_PER_UNIT; // ~ +0.462
const EYE_CENTER_Y = (PY_ORIGIN - 390) / PX_PER_UNIT; // ~ +0.369
const WALL_THICKNESS = 0.056;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function gaussian(d, sigma = 1) {
  const q = d / sigma;
  return Math.exp(-0.5 * q * q);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Maps frontal world coordinates (xSigned, y) to exact UV in vendetta-mask.jpg.
 */
export function getPhotoUv(xSigned, y) {
  const px = PX_MID + xSigned * PX_PER_UNIT;
  const py = PY_ORIGIN - y * PX_PER_UNIT;
  return [clamp(px / IMG_W, 0, 1), clamp(1 - py / IMG_H, 0, 1)];
}

/**
 * Computes sculpted 3D depth Z at (ax >= 0, y) aligned to the exact facial
 * landmarks of vendetta-mask.jpg (nose, recessed eye sockets, brows, cheeks, chin).
 */
export function getPhotoMaskZ(ax, y) {
  const yc = clamp(y, CHIN_TIP_Y, TOP_CROWN_Y);
  const r2 = (ax / 0.94) ** 2 + ((yc + 0.04) / 1.15) ** 2;
  let z = 0.48 * Math.sqrt(Math.max(0.05, 1 - 0.85 * r2));
  z -= 0.19 * Math.pow(clamp(ax / 0.89, 0, 1), 2.2);

  // Forehead & brow ridge (y ~ +0.52..+0.64)
  z += 0.035 * gaussian(ax / 0.56) * smoothstep(0.45, 0.92, yc);
  const browY = 0.52 + 0.11 * Math.sin(clamp((ax - 0.12) / 0.60, 0, 1) * Math.PI * 0.82);
  z += 0.048 * gaussian((yc - browY) / 0.095) * smoothstep(0.82, 0.06, ax);

  // Recessed orbital eye sockets centered on (0.462, 0.369)
  const dxE = ax - EYE_CENTER_X;
  const dyE = yc - EYE_CENTER_Y;
  const eyeDist = Math.hypot(dxE / 0.22, dyE / 0.115);
  z -= 0.088 * gaussian(eyeDist / 0.78);
  z += 0.024 * Math.exp(-Math.pow((eyeDist - 0.84) / 0.16, 2));

  // Prominent nose bridge & sculpted tip (tip around y = -0.02, py = 540)
  const noseProfile = smoothstep(0.46, 0.06, yc) * smoothstep(-0.18, -0.01, yc);
  const noseHeight = (0.08 + 0.185 * smoothstep(0.42, -0.02, yc)) * noseProfile;
  const noseWidth = 0.062 + 0.032 * smoothstep(0.28, -0.04, yc);
  z += noseHeight * gaussian(ax / (noseWidth * 0.86));
  z += 0.072 * gaussian(ax / 0.078) * gaussian((yc + 0.02) / 0.08);
  z += 0.062 * gaussian((ax - 0.115) / 0.055) * gaussian((yc + 0.06) / 0.055);
  z -= 0.022 * gaussian((ax - 0.065) / 0.028) * gaussian((yc + 0.12) / 0.025);

  // High cheekbones
  z += 0.096 * gaussian((ax - 0.54) / 0.20) * gaussian((yc - 0.08) / 0.18);
  z -= 0.045 * gaussian((ax - 0.56) / 0.16) * gaussian((yc + 0.28) / 0.18);

  // Mustache ridge (y ~ -0.23) & smiling lips (y ~ -0.42)
  const smileT = clamp(ax / 0.42, 0, 1);
  const ySmile = -0.415 + 0.105 * Math.pow(smileT, 1.7);
  const mouthMask = smoothstep(0.48, 0.28, ax);
  z += 0.058 * gaussian((yc - (ySmile + 0.14)) / 0.065) * smoothstep(0.68, 0.10, ax);
  z += 0.052 * gaussian((yc - (ySmile + 0.045)) / 0.045) * mouthMask;
  z += 0.055 * gaussian((yc - (ySmile - 0.05)) / 0.048) * mouthMask;
  z -= 0.022 * gaussian((yc - ySmile) / 0.022) * smoothstep(0.44, 0.30, ax);

  // Pointed chin projection (y ~ -0.82)
  z -= 0.032 * gaussian(ax / 0.18) * gaussian((yc + 0.55) / 0.08);
  z += 0.105 * gaussian(ax / 0.20) * gaussian((yc + 0.82) / 0.22);

  return z;
}

/**
 * Exact right-half outer contour points matching vendetta-mask.jpg bezel rim.
 */
function buildPhotoMaskRightRim(samples = 180) {
  const ctrl = [
    new THREE.Vector2(-0.34, TOP_CROWN_Y), // ghost left mirror for flat top brow tangent
    new THREE.Vector2(0.0, TOP_CROWN_Y),
    new THREE.Vector2(0.36, 1.020),
    new THREE.Vector2(0.66, 1.012),
    new THREE.Vector2(0.81, 0.960),
    new THREE.Vector2(0.878, 0.875),
    new THREE.Vector2(0.888, 0.706),
    new THREE.Vector2(0.888, 0.560),
    new THREE.Vector2(0.882, 0.400),
    new THREE.Vector2(0.870, 0.240),
    new THREE.Vector2(0.844, 0.083),
    new THREE.Vector2(0.810, -0.073),
    new THREE.Vector2(0.764, -0.229),
    new THREE.Vector2(0.704, -0.384),
    new THREE.Vector2(0.622, -0.540),
    new THREE.Vector2(0.504, -0.696),
    new THREE.Vector2(0.345, -0.852),
    new THREE.Vector2(0.195, -0.982),
    new THREE.Vector2(0.082, -1.073),
    new THREE.Vector2(0.0, CHIN_TIP_Y),
    new THREE.Vector2(-0.082, -1.073),
  ];

  const spline = new THREE.SplineCurve(ctrl);
  const segCount = ctrl.length - 1;
  const tStart = 1 / segCount;
  const tEnd = (ctrl.length - 2) / segCount;

  const points = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const pt = spline.getPoint(lerp(tStart, tEnd, u));
    if (i === 0) {
      points.push(new THREE.Vector2(0, TOP_CROWN_Y));
    } else if (i === samples) {
      points.push(new THREE.Vector2(0, CHIN_TIP_Y));
    } else {
      points.push(new THREE.Vector2(Math.max(0.001, pt.x), pt.y));
    }
  }
  return points;
}

function buildPerimeterLoop(curveSteps = 180, midlineSteps = 96) {
  const rimCurve = buildPhotoMaskRightRim(curveSteps);
  const pts = [];
  for (let i = 0; i < midlineSteps; i++) {
    const t = i / midlineSteps;
    pts.push(new THREE.Vector2(0, lerp(TOP_CROWN_Y, CHIN_TIP_Y, t)));
  }
  for (let i = curveSteps; i >= 1; i--) {
    pts.push(rimCurve[i]);
  }
  return { pts, rimCurve };
}

function pushTri(indices, a, b, c, flip) {
  if (flip) {
    indices.push(a, c, b);
  } else {
    indices.push(a, b, c);
  }
}

/**
 * Evaluates whether pixel (px, py) lies inside the sculpted mask shell silhouette
 * so the outer halo layer cleanly removes interior overlap while preserving
 * the outer halo ring, spilling top-right filigree, lower-left sprig, and sparks.
 */
function buildInsideMaskChecker(rimCurve) {
  // Sample halfWidth(y) lookup table along rimCurve (y descends from TOP_CROWN_Y to CHIN_TIP_Y)
  const yTable = rimCurve.map((p) => p.y);
  const xTable = rimCurve.map((p) => p.x);

  const halfWidthAtY = (y) => {
    if (y >= yTable[0] || y <= yTable[yTable.length - 1]) return 0;
    for (let i = 0; i < yTable.length - 1; i++) {
      if (y <= yTable[i] && y >= yTable[i + 1]) {
        const span = yTable[i] - yTable[i + 1] || 1;
        const t = (yTable[i] - y) / span;
        return lerp(xTable[i], xTable[i + 1], t);
      }
    }
    return 0;
  };

  return (px, py) => {
    const xSigned = (px - PX_MID) / PX_PER_UNIT;
    const y = (PY_ORIGIN - py) / PX_PER_UNIT;
    const ax = Math.abs(xSigned);
    const hw = halfWidthAtY(y);
    // Keep slight 5px margin inside the rim so outer bezel & spilling leaves never show a seam
    return ax < hw - 0.015 && y < TOP_CROWN_Y - 0.014 && y > CHIN_TIP_Y + 0.014;
  };
}

/**
 * Loads vendetta-mask.jpg and generates:
 * - photoTexture: untouched original image texture
 * - bumpTexture: grayscale micro-relief map for 3D specular highlights
 * - haloTexture: RGBA texture for outer glowing halo ring, spilling filigree & sparks
 */
export function createPhotoMaskTextures() {
  const blankCanvas = document.createElement('canvas');
  blankCanvas.width = 2;
  blankCanvas.height = 2;

  const photoTexture = new THREE.CanvasTexture(blankCanvas);
  photoTexture.colorSpace = THREE.SRGBColorSpace;

  const bumpTexture = new THREE.CanvasTexture(blankCanvas);
  const haloTexture = new THREE.CanvasTexture(blankCanvas);
  haloTexture.colorSpace = THREE.SRGBColorSpace;

  let disposed = false;
  const { rimCurve } = buildPerimeterLoop(180, 96);
  const isInsideMask = buildInsideMaskChecker(rimCurve);

  const img = new Image();
  img.onload = () => {
    if (disposed) return;

    // 1. Untouched photo texture
    const pCanvas = document.createElement('canvas');
    pCanvas.width = IMG_W;
    pCanvas.height = IMG_H;
    const pCtx = pCanvas.getContext('2d');
    pCtx.drawImage(img, 0, 0, IMG_W, IMG_H);

    const srcData = pCtx.getImageData(0, 0, IMG_W, IMG_H).data;

    photoTexture.image = pCanvas;
    photoTexture.anisotropy = 4;
    photoTexture.needsUpdate = true;

    // 2. Micro-relief bump map from photo contrast & gold filigree brilliance
    const bCanvas = document.createElement('canvas');
    bCanvas.width = IMG_W;
    bCanvas.height = IMG_H;
    const bCtx = bCanvas.getContext('2d');
    const bImg = bCtx.createImageData(IMG_W, IMG_H);
    const bData = bImg.data;

    // 3. Outer halo / spilling acanthus / golden sparks RGBA cutout
    const hCanvas = document.createElement('canvas');
    hCanvas.width = IMG_W;
    hCanvas.height = IMG_H;
    const hCtx = hCanvas.getContext('2d');
    const hImg = hCtx.createImageData(IMG_W, IMG_H);
    const hData = hImg.data;

    for (let py = 0; py < IMG_H; py++) {
      for (let px = 0; px < IMG_W; px++) {
        const idx = (py * IMG_W + px) * 4;
        const r = srcData[idx];
        const g = srcData[idx + 1];
        const b = srcData[idx + 2];

        // Bump height: warm gold filigree & highlights protrude slightly
        const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const warmth = clamp((r - b) / 140, 0, 1);
        const hVal = Math.round(clamp(luma * 0.65 + warmth * 0.35, 0, 1) * 255);
        bData[idx] = hVal;
        bData[idx + 1] = hVal;
        bData[idx + 2] = hVal;
        bData[idx + 3] = 255;

        // Halo & sparks outside the solid mask shell
        if (isInsideMask(px, py)) {
          hData[idx] = 0;
          hData[idx + 1] = 0;
          hData[idx + 2] = 0;
          hData[idx + 3] = 0;
        } else {
          const maxC = Math.max(r, g, b);
          const alphaNorm = smoothstep(10, 44, maxC);
          if (alphaNorm <= 0.005) {
            hData[idx] = 0;
            hData[idx + 1] = 0;
            hData[idx + 2] = 0;
            hData[idx + 3] = 0;
          } else {
            // Un-premultiply dark anti-aliased fringe against black background
            const boost = 1 / Math.max(0.28, alphaNorm);
            hData[idx] = Math.min(255, Math.round(r * boost));
            hData[idx + 1] = Math.min(255, Math.round(g * boost));
            hData[idx + 2] = Math.min(255, Math.round(b * boost));
            hData[idx + 3] = Math.round(alphaNorm * 255);
          }
        }
      }
    }

    bCtx.putImageData(bImg, 0, 0);
    bumpTexture.image = bCanvas;
    bumpTexture.needsUpdate = true;

    hCtx.putImageData(hImg, 0, 0);
    haloTexture.image = hCanvas;
    haloTexture.anisotropy = 4;
    haloTexture.needsUpdate = true;
  };
  img.src = maskPhotoUrl;

  return {
    photoTexture,
    bumpTexture,
    haloTexture,
    dispose: () => {
      disposed = true;
      photoTexture.dispose();
      bumpTexture.dispose();
      haloTexture.dispose();
    },
  };
}

function createMaskShellMeshes(side, materials) {
  const flip = side < 0;
  const { pts: outerLoop2D } = buildPerimeterLoop(180, 96);
  const nTheta = outerLoop2D.length;
  const nRings = 48;

  // Center point inside the half-face disk
  const centerX = 0.38;
  const centerY = 0.05;

  // 1. Front sculpted 3D surface mapped 1:1 to vendetta-mask.jpg
  const frontPositions = [];
  const frontNormals = [];
  const frontUvs = [];
  const frontIndices = [];
  const eps = 0.0025;

  // Center vertex at index 0
  const centerZ = getPhotoMaskZ(centerX, centerY);
  const czdx = (getPhotoMaskZ(centerX + eps, centerY) - getPhotoMaskZ(centerX - eps, centerY)) / (2 * eps);
  const czdy = (getPhotoMaskZ(centerX, centerY + eps) - getPhotoMaskZ(centerX, centerY - eps)) / (2 * eps);
  const cLen = Math.hypot(-side * czdx, -czdy, 1) || 1;
  frontPositions.push(side * centerX, centerY, centerZ);
  frontNormals.push((-side * czdx) / cLen, -czdy / cLen, 1 / cLen);
  const [cu, cv] = getPhotoUv(side * centerX, centerY);
  frontUvs.push(cu, cv);

  for (let j = 1; j <= nRings; j++) {
    const s = j / nRings;
    for (let i = 0; i < nTheta; i++) {
      const oPt = outerLoop2D[i];
      const x2 = lerp(centerX, oPt.x, s);
      const y2 = lerp(centerY, oPt.y, s);
      const z = getPhotoMaskZ(x2, y2);

      frontPositions.push(side * x2, y2, z);

      let dzdx = 0;
      if (x2 > 1e-4) {
        const xMinus = Math.max(0, x2 - eps);
        dzdx = (getPhotoMaskZ(x2 + eps, y2) - getPhotoMaskZ(xMinus, y2)) / (x2 + eps - xMinus);
      }
      const dzdy = (getPhotoMaskZ(x2, y2 + eps) - getPhotoMaskZ(x2, y2 - eps)) / (2 * eps);
      const nx = -side * dzdx;
      const ny = -dzdy;
      const nz = 1;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      frontNormals.push(nx / nLen, ny / nLen, nz / nLen);

      const [u, v] = getPhotoUv(side * x2, y2);
      frontUvs.push(u, v);
    }
  }

  // Center fan triangles
  for (let i = 0; i < nTheta; i++) {
    const ni = (i + 1) % nTheta;
    pushTri(frontIndices, 0, 1 + i, 1 + ni, flip);
  }

  // Radial ring quads
  for (let j = 1; j < nRings; j++) {
    const ring0 = 1 + (j - 1) * nTheta;
    const ring1 = 1 + j * nTheta;
    for (let i = 0; i < nTheta; i++) {
      const ni = (i + 1) % nTheta;
      const a = ring0 + i;
      const b = ring0 + ni;
      const c = ring1 + ni;
      const d = ring1 + i;
      pushTri(frontIndices, a, d, c, flip);
      pushTri(frontIndices, a, c, b, flip);
    }
  }

  const frontGeo = new THREE.BufferGeometry();
  frontGeo.setAttribute('position', new THREE.Float32BufferAttribute(frontPositions, 3));
  frontGeo.setAttribute('normal', new THREE.Float32BufferAttribute(frontNormals, 3));
  frontGeo.setAttribute('uv', new THREE.Float32BufferAttribute(frontUvs, 2));
  frontGeo.setIndex(frontIndices);

  // 2. Solid wall thickness around outer rim and along x = 0 midline cut
  const edgePositions = [];
  const edgeIndices = [];
  for (let i = 0; i < nTheta; i++) {
    const oPt = outerLoop2D[i];
    const zF = getPhotoMaskZ(oPt.x, oPt.y);
    const thickness = oPt.x < 1e-4 ? WALL_THICKNESS : WALL_THICKNESS * 0.72;
    edgePositions.push(side * oPt.x, oPt.y, zF);
    edgePositions.push(side * oPt.x, oPt.y, zF - thickness);
  }
  for (let i = 0; i < nTheta; i++) {
    const ni = (i + 1) % nTheta;
    const f0 = i * 2;
    const b0 = i * 2 + 1;
    const f1 = ni * 2;
    const b1 = ni * 2 + 1;
    pushTri(edgeIndices, f0, b0, b1, flip);
    pushTri(edgeIndices, f0, b1, f1, flip);
  }
  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
  edgeGeo.setIndex(edgeIndices);
  edgeGeo.computeVertexNormals();

  // 3. Concave dark inner backing visible when mask splits open
  const innerPositions = [];
  const innerIndices = [];
  const backRingCount = 16;
  const centerBackZ = getPhotoMaskZ(centerX, centerY) - WALL_THICKNESS;
  innerPositions.push(side * centerX, centerY, centerBackZ);

  for (let j = 1; j <= backRingCount; j++) {
    const s = j / backRingCount;
    for (let i = 0; i < nTheta; i++) {
      const oPt = outerLoop2D[i];
      const x2 = lerp(centerX, oPt.x, s);
      const y2 = lerp(centerY, oPt.y, s);
      const zF = getPhotoMaskZ(x2, y2);
      const thickness = lerp(WALL_THICKNESS, x2 < 1e-4 ? WALL_THICKNESS : WALL_THICKNESS * 0.72, s);
      innerPositions.push(side * x2, y2, zF - thickness);
    }
  }

  for (let i = 0; i < nTheta; i++) {
    const ni = (i + 1) % nTheta;
    pushTri(innerIndices, 0, 1 + ni, 1 + i, flip);
  }
  for (let j = 1; j < backRingCount; j++) {
    const ring0 = 1 + (j - 1) * nTheta;
    const ring1 = 1 + j * nTheta;
    for (let i = 0; i < nTheta; i++) {
      const ni = (i + 1) % nTheta;
      const a = ring0 + i;
      const b = ring0 + ni;
      const c = ring1 + ni;
      const d = ring1 + i;
      pushTri(innerIndices, a, b, c, flip);
      pushTri(innerIndices, a, c, d, flip);
    }
  }

  const innerGeo = new THREE.BufferGeometry();
  innerGeo.setAttribute('position', new THREE.Float32BufferAttribute(innerPositions, 3));
  innerGeo.setIndex(innerIndices);
  innerGeo.computeVertexNormals();

  // 4. Outer golden halo ring, spilling filigree spray, lower-left branch & sparks
  const haloCols = 32;
  const haloRows = 64;
  const haloXMin = side < 0 ? (0 - PX_MID) / PX_PER_UNIT : 0;
  const haloXMax = side < 0 ? 0 : (IMG_W - PX_MID) / PX_PER_UNIT;
  const haloYMin = (PY_ORIGIN - IMG_H) / PX_PER_UNIT;
  const haloYMax = PY_ORIGIN / PX_PER_UNIT;

  const haloPositions = [];
  const haloUvs = [];
  const haloIndices = [];

  for (let r = 0; r <= haloRows; r++) {
    const vNorm = r / haloRows;
    const y = lerp(haloYMin, haloYMax, vNorm);

    for (let c = 0; c <= haloCols; c++) {
      const uNorm = c / haloCols;
      const xSigned = lerp(haloXMin, haloXMax, uNorm);
      const ax = Math.abs(xSigned);

      // Gently curve halo from mask rim Z smoothly backward into space
      const rimZ = getPhotoMaskZ(clamp(ax, 0, 0.88), clamp(y, CHIN_TIP_Y, TOP_CROWN_Y));
      const distOut = Math.max(0, Math.hypot(ax / 0.88, y / 1.05) - 0.85);
      const zHalo = rimZ * Math.exp(-distOut * 2.2) - 0.08 * smoothstep(0, 0.4, distOut);

      haloPositions.push(xSigned, y, zHalo);
      const [u, v] = getPhotoUv(xSigned, y);
      haloUvs.push(u, v);
    }
  }

  const stride = haloCols + 1;
  for (let r = 0; r < haloRows; r++) {
    for (let c = 0; c < haloCols; c++) {
      const a = r * stride + c;
      const b = r * stride + (c + 1);
      const cIdx = (r + 1) * stride + (c + 1);
      const d = (r + 1) * stride + c;
      haloIndices.push(a, b, cIdx);
      haloIndices.push(a, cIdx, d);
    }
  }

  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.Float32BufferAttribute(haloPositions, 3));
  haloGeo.setAttribute('uv', new THREE.Float32BufferAttribute(haloUvs, 2));
  haloGeo.setIndex(haloIndices);
  haloGeo.computeVertexNormals();

  const haloMesh = new THREE.Mesh(haloGeo, materials.maskHalo);
  // Keep raycasting strictly on the solid 3D mask shell, not transparent halo corners
  haloMesh.raycast = () => {};

  return [
    new THREE.Mesh(frontGeo, materials.maskPhoto),
    new THREE.Mesh(edgeGeo, materials.maskEdge),
    new THREE.Mesh(innerGeo, materials.maskInner),
    haloMesh,
  ];
}

/**
 * Builds one symmetric half (`side = -1` left or `side = 1` right) of the
 * photo-textured 3D V for Vendetta mask so both halves part cleanly along x = 0.
 */
export function createVendettaMaskHalf(side, materials) {
  const group = new THREE.Group();
  group.add(...createMaskShellMeshes(side, materials));
  return group;
}
