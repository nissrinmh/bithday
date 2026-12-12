import * as THREE from 'three';
import royalCakeUrl from '../assets/royal-cake.png';

const IMG_W = 736;
const IMG_H = 1024;
const CAKE_H = 4.22;
const CAKE_W = CAKE_H * (IMG_W / IMG_H);

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Computes physical cylindrical depth Z(u, v) aligned with the tiers,
 * crimson bow, crown, and circular marble stand of royal-cake.png.
 */
function getCakeSurfaceZ(u, v) {
  const nx = (u - 0.5) * 2; // -1..1 across texture width

  let tierHalfNorm = 0.92;
  let maxDepth = 0.54;

  if (v < 0.25) {
    // Circular marble platter & pedestal foot
    tierHalfNorm = 0.96;
    maxDepth = 0.62;
  } else if (v < 0.48) {
    // Bottom tier + satin bow zone
    tierHalfNorm = 0.74;
    maxDepth = 0.52;
  } else if (v < 0.68) {
    // Middle tier + 'S' monogram zone
    tierHalfNorm = 0.56;
    maxDepth = 0.42;
  } else if (v < 0.85) {
    // Top tier + pearl swags
    tierHalfNorm = 0.44;
    maxDepth = 0.34;
  } else {
    // Crown & flanking taper candles
    tierHalfNorm = 0.34;
    maxDepth = 0.24;
  }

  const ratio = clamp(Math.abs(nx) / tierHalfNorm, 0, 1);
  let z = maxDepth * Math.sqrt(Math.max(0.02, 1 - ratio * ratio * 0.92));

  // Soft forward relief for the crimson satin bow (center of tier 1)
  if (v >= 0.20 && v <= 0.44 && Math.abs(nx) < 0.36) {
    const bowMask = Math.cos((Math.abs(nx) / 0.36) * Math.PI * 0.5) *
      Math.sin(((v - 0.20) / 0.24) * Math.PI);
    z += 0.08 * bowMask;
  }

  // Subtle forward relief for the embossed gold 'S' medallion (center of tier 2)
  if (v >= 0.48 && v <= 0.64 && Math.abs(nx) < 0.16) {
    const sMask = Math.cos((Math.abs(nx) / 0.16) * Math.PI * 0.5) *
      Math.sin(((v - 0.48) / 0.16) * Math.PI);
    z += 0.035 * sMask;
  }

  return z;
}

function createCurvedCakeGeometry() {
  const segX = 64;
  const segY = 80;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const y = (v - 0.5) * CAKE_H;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const x = (u - 0.5) * CAKE_W;
      const z = getCakeSurfaceZ(u, v);

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = segX + 1;
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * stride + ix;
      const b = iy * stride + (ix + 1);
      const c = (iy + 1) * stride + (ix + 1);
      const d = (iy + 1) * stride + ix;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createGoldenStardustSpiral(flameTexture) {
  const spiralGroup = new THREE.Group();
  const ribbonGeos = [];
  const ribbonMats = [];

  // Two sleek luminous golden ribbons orbiting smoothly around the 3D cake volume
  [0, Math.PI].forEach((phaseOffset, idx) => {
    const pts = [];
    const steps = 72;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const theta = u * Math.PI * 3.2 + phaseOffset;
      const rX = 1.92 - u * 0.56;
      const rZ = 1.02 - u * 0.28;
      const y = -1.36 + u * 2.86;
      pts.push(new THREE.Vector3(Math.cos(theta) * rX, y, Math.sin(theta) * rZ + 0.16));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 96, idx === 0 ? 0.0075 : 0.005, 6, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: idx === 0 ? 0xffe4a3 : 0xffbe66,
      transparent: true,
      opacity: idx === 0 ? 0.56 : 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    ribbonGeos.push(tubeGeo);
    ribbonMats.push(tubeMat);
    spiralGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
  });

  // Fine shimmering micro-starlight sparkles hugging the golden curves
  const totalPoints = 150;
  const positions = new Float32Array(totalPoints * 3);
  const colors = new Float32Array(totalPoints * 3);
  const cGold = new THREE.Color(0xffe7aa);
  const cWhite = new THREE.Color(0xfffaf0);

  for (let i = 0; i < totalPoints; i++) {
    const strand = i % 2;
    const u = Math.floor(i / 2) / (totalPoints / 2);
    const theta = u * Math.PI * 3.2 + strand * Math.PI;
    const rX = 1.92 - u * 0.56 + (Math.random() - 0.5) * 0.1;
    const rZ = 1.02 - u * 0.28 + (Math.random() - 0.5) * 0.07;
    const y = -1.36 + u * 2.86 + (Math.random() - 0.5) * 0.08;

    positions[i * 3] = Math.cos(theta) * rX;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(theta) * rZ + 0.16;

    const c = i % 3 === 0 ? cWhite : cGold;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  sparkGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const sparkMat = new THREE.PointsMaterial({
    size: 0.062,
    map: flameTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  spiralGroup.add(new THREE.Points(sparkGeo, sparkMat));

  return {
    spiralGroup,
    disposeSpiral: () => {
      ribbonGeos.forEach((g) => g.dispose());
      ribbonMats.forEach((m) => m.dispose());
      sparkGeo.dispose();
      sparkMat.dispose();
    },
  };
}

export function buildRoyalBirthdayCake(_materials, flameTexture, envTexture) {
  const cake = new THREE.Group();

  const cakeTex = new THREE.TextureLoader().load(royalCakeUrl);
  cakeTex.colorSpace = THREE.SRGBColorSpace;
  cakeTex.anisotropy = 8;

  const cakeGeo = createCurvedCakeGeometry();
  const cakeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: cakeTex,
    bumpMap: cakeTex,
    bumpScale: 0.014,
    emissive: 0xffffff,
    emissiveMap: cakeTex,
    emissiveIntensity: 0.62,
    roughness: 0.36,
    metalness: 0.08,
    envMap: envTexture,
    envMapIntensity: 0.45,
    transparent: true,
    alphaTest: 0.06,
    side: THREE.DoubleSide,
  });

  const cakeMesh = new THREE.Mesh(cakeGeo, cakeMat);
  cake.add(cakeMesh);

  // Exact UV positions of the 6 candle wicks in royal-cake.png
  const candleWicksUv = [
    [0.3288, 0.969],
    [0.3505, 0.969],
    [0.3709, 0.969],
    [0.6291, 0.969],
    [0.6495, 0.969],
    [0.6712, 0.969],
  ];

  const candles = candleWicksUv.map(([u, v], idx) => {
    const x = (u - 0.5) * CAKE_W;
    const y = (v - 0.5) * CAKE_H + 0.068;
    const z = getCakeSurfaceZ(u, v) + 0.035;

    const flame = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flameTexture,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      })
    );
    flame.position.set(x, y, z);
    flame.scale.set(0.24, 0.40, 1);
    cake.add(flame);

    return { f: flame, lit: true, ph: idx * 1.4 + Math.random() * 2 };
  });

  // Warm ambient glow behind crown & interactive candle point light
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: flameTexture,
      color: 0xffa64d,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  halo.scale.setScalar(8.5);
  halo.position.set(0, 0.85, -1.8);
  cake.add(halo);

  const candleLight = new THREE.PointLight(0xffb45a, 1.35 * Math.PI, 8.5, 1);
  candleLight.position.set(0, 1.85, 1.1);
  cake.add(candleLight);

  const { spiralGroup, disposeSpiral } = createGoldenStardustSpiral(flameTexture);
  cake.add(spiralGroup);

  // Center enlarged cake cleanly above the bottom action pills
  cake.position.y = 0.16;
  cake.visible = false;

  const dispose = () => {
    cakeTex.dispose();
    cakeGeo.dispose();
    cakeMat.dispose();
    disposeSpiral();
  };

  return {
    cake,
    candles,
    candleLight,
    spiralGroup,
    dispose,
  };
}
