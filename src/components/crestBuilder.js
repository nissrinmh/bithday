import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const CROWN_RADIUS = 0.78;
const BASE_Y = -0.16;

function placeOnCrown(theta, y, radialOffset = 0) {
  const r = CROWN_RADIUS + radialOffset;
  return new THREE.Vector3(r * Math.sin(theta), y, r * Math.cos(theta));
}

function normalizeGeoForMerge(geo) {
  const nonIndexed = geo.index ? geo.toNonIndexed() : geo;
  if (nonIndexed.attributes.uv) {
    nonIndexed.deleteAttribute('uv');
  }
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

function pushTransformed(list, geo, matrix) {
  const g = normalizeGeoForMerge(geo.clone());
  if (matrix) g.applyMatrix4(matrix);
  list.push(g);
}

function addCurvedTube(list, thetaYPairs, radius, tubularSegments = 16, radialSegments = 7, radialOffset = 0) {
  const pts = thetaYPairs.map(([th, y, ro]) => placeOnCrown(th, y, radialOffset + (ro || 0)));
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  list.push(normalizeGeoForMerge(tube));
}

/**
 * Creates a studio reflection map tailored for dark obsidian-chrome metalwork
 * and faceted crimson rubies so gothic edges gleam sharply against dark space.
 */
export function createCrownEnvTexture() {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#eef1f6');
  bg.addColorStop(0.24, '#7d828f');
  bg.addColorStop(0.50, '#2a0811');
  bg.addColorStop(0.75, '#6e1624');
  bg.addColorStop(1, '#0c080a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Crisp studio light strips for razor-sharp black-chrome highlights
  const strips = [
    [w * 0.18, h * 0.18, 44, 'rgba(255, 255, 255, 0.95)'],
    [w * 0.56, h * 0.22, 52, 'rgba(255, 235, 225, 0.90)'],
    [w * 0.84, h * 0.28, 38, 'rgba(220, 230, 245, 0.88)'],
    [w * 0.35, h * 0.62, 48, 'rgba(220, 40, 68, 0.72)'],
    [w * 0.72, h * 0.68, 44, 'rgba(240, 175, 110, 0.60)'],
  ];
  strips.forEach(([sx, sy, sr, col]) => {
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds an intricate openwork gothic black-chrome and crimson-ruby crown
 * with a deep crimson-amber backlight aura and rising birthday sparks.
 */
export function buildAristocratCrest(materials, flameTexture) {
  const { crownMetal, crownRuby, crownProngs } = materials;
  const crestGroup = new THREE.Group();
  const crown = new THREE.Group();

  const metalGeos = [];
  const rubyGeos = [];
  const prongGeos = [];

  // 1. Sleek lower band & beaded circlet rim
  const lowerTorus = new THREE.TorusGeometry(CROWN_RADIUS, 0.018, 10, 80);
  lowerTorus.rotateX(Math.PI / 2);
  lowerTorus.translate(0, BASE_Y, 0);
  pushTransformed(metalGeos, lowerTorus);

  const upperBandTorus = new THREE.TorusGeometry(CROWN_RADIUS, 0.011, 8, 80);
  upperBandTorus.rotateX(Math.PI / 2);
  upperBandTorus.translate(0, BASE_Y + 0.048, 0);
  pushTransformed(metalGeos, upperBandTorus);

  const beadGeo = new THREE.SphereGeometry(0.013, 6, 6);
  const beadCount = 88;
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < beadCount; i++) {
    const a = (i / beadCount) * Math.PI * 2;
    m4.makeTranslation(CROWN_RADIUS * Math.sin(a), BASE_Y - 0.015, CROWN_RADIUS * Math.cos(a));
    pushTransformed(metalGeos, beadGeo, m4);
  }

  // Reusable small geometries
  const ringGeoSm = new THREE.TorusGeometry(0.021, 0.0065, 6, 16);
  const ringGeoMd = new THREE.TorusGeometry(0.025, 0.007, 6, 16);
  const ovalRubyGeo = new THREE.OctahedronGeometry(1, 1); // rich faceted gem
  const dropRubyGeo = new THREE.OctahedronGeometry(1, 0);
  const prongGeo = new THREE.SphereGeometry(0.012, 6, 6);
  const studGeo = new THREE.SphereGeometry(0.016, 7, 7);

  const addTangentRing = (theta, y, geo, radialOffset = 0.002) => {
    const p = placeOnCrown(theta, y, radialOffset);
    const mat = new THREE.Matrix4()
      .makeRotationY(theta)
      .setPosition(p);
    pushTransformed(metalGeos, geo, mat);
  };

  // 2. Build 8 repeating gothic spire + fleur-de-lis sectors around the circle
  const sectors = 8;
  for (let s = 0; s < sectors; s++) {
    const a0 = (s / sectors) * Math.PI * 2;
    const mid = a0 + Math.PI / sectors;

    // --- A. Tall Pointed Gothic Openwork Spire centered at a0 ---
    // Outer gothic V-ribs
    addCurvedTube(metalGeos, [[a0 - 0.195, BASE_Y + 0.04], [a0 - 0.11, 0.16], [a0, 0.44]], 0.015, 16, 7);
    addCurvedTube(metalGeos, [[a0 + 0.195, BASE_Y + 0.04], [a0 + 0.11, 0.16], [a0, 0.44]], 0.015, 16, 7);

    // Inner double filigree V-ribs
    addCurvedTube(metalGeos, [[a0 - 0.145, BASE_Y + 0.04], [a0 - 0.075, 0.14], [a0, 0.35]], 0.010, 14, 6);
    addCurvedTube(metalGeos, [[a0 + 0.145, BASE_Y + 0.04], [a0 + 0.075, 0.14], [a0, 0.35]], 0.010, 14, 6);

    // Inner spade/fleuron arch framing the large oval ruby
    addCurvedTube(
      metalGeos,
      [
        [a0 - 0.072, BASE_Y + 0.04],
        [a0 - 0.105, -0.01],
        [a0 - 0.068, 0.09],
        [a0, 0.145],
        [a0 + 0.068, 0.09],
        [a0 + 0.105, -0.01],
        [a0 + 0.072, BASE_Y + 0.04],
      ],
      0.011,
      20,
      6
    );

    // Openwork filigree circles inside the tall triangle
    addTangentRing(a0, 0.315, ringGeoSm);
    addTangentRing(a0 - 0.068, 0.21, ringGeoSm);
    addTangentRing(a0 + 0.068, 0.21, ringGeoSm);
    addTangentRing(a0 - 0.098, 0.10, ringGeoMd);
    addTangentRing(a0 + 0.098, 0.10, ringGeoMd);
    addTangentRing(a0 - 0.125, -0.02, ringGeoMd);
    addTangentRing(a0 + 0.125, -0.02, ringGeoMd);

    // Large Oval Faceted Crimson Ruby + 4 Silver Prongs
    const bigPos = placeOnCrown(a0, -0.015, 0.016);
    const bigRubyMat = new THREE.Matrix4()
      .makeRotationY(a0)
      .scale(new THREE.Vector3(0.056, 0.082, 0.036))
      .setPosition(bigPos);
    pushTransformed(rubyGeos, ovalRubyGeo, bigRubyMat);

    [
      [-0.048, 0.052],
      [0.048, 0.052],
      [-0.048, -0.052],
      [0.048, -0.052],
    ].forEach(([dTh, dy]) => {
      const pPos = placeOnCrown(a0 + dTh, -0.015 + dy, 0.028);
      m4.makeTranslation(pPos.x, pPos.y, pPos.z);
      pushTransformed(prongGeos, prongGeo, m4);
    });

    // Upper Teardrop Crimson Ruby + 3 Silver Prongs
    const topPos = placeOnCrown(a0, 0.215, 0.014);
    const topRubyMat = new THREE.Matrix4()
      .makeRotationY(a0)
      .scale(new THREE.Vector3(0.035, 0.052, 0.025))
      .setPosition(topPos);
    pushTransformed(rubyGeos, dropRubyGeo, topRubyMat);

    [
      [-0.030, 0.028],
      [0.030, 0.028],
      [0, -0.036],
    ].forEach(([dTh, dy]) => {
      const pPos = placeOnCrown(a0 + dTh, 0.215 + dy, 0.024);
      m4.makeTranslation(pPos.x, pPos.y, pPos.z);
      pushTransformed(prongGeos, prongGeo, m4);
    });

    // --- B. Intermediate Gothic Fleur-de-Lis & Rosette Crest centered at mid ---
    // Lower 4-petal gothic diamond rosette
    addCurvedTube(
      metalGeos,
      [
        [mid, BASE_Y + 0.04],
        [mid - 0.068, -0.045],
        [mid, 0.04],
        [mid + 0.068, -0.045],
        [mid, BASE_Y + 0.04],
      ],
      0.011,
      18,
      6,
      0.008
    );
    const sPos = placeOnCrown(mid, -0.045, 0.018);
    m4.makeTranslation(sPos.x, sPos.y, sPos.z);
    pushTransformed(metalGeos, studGeo, m4);

    // Central fleur-de-lis spire rising between the tall gothic peaks
    addCurvedTube(
      metalGeos,
      [
        [mid, 0.04],
        [mid - 0.020, 0.14],
        [mid, 0.275],
      ],
      0.014,
      10,
      6
    );
    addCurvedTube(
      metalGeos,
      [
        [mid, 0.04],
        [mid + 0.020, 0.14],
        [mid, 0.275],
      ],
      0.014,
      10,
      6
    );
    // Fleur-de-lis curling side petals
    addCurvedTube(
      metalGeos,
      [
        [mid, 0.075],
        [mid - 0.055, 0.14],
        [mid - 0.088, 0.17],
        [mid - 0.075, 0.095],
      ],
      0.012,
      12,
      6
    );
    addCurvedTube(
      metalGeos,
      [
        [mid, 0.075],
        [mid + 0.055, 0.14],
        [mid + 0.088, 0.17],
        [mid + 0.075, 0.095],
      ],
      0.012,
      12,
      6
    );
    // Delicate filigree bridge curls to neighboring tall spires
    addTangentRing(mid - 0.068, 0.05, ringGeoSm);
    addTangentRing(mid + 0.068, 0.05, ringGeoSm);
  }

  const mergedMetal = mergeGeometries(metalGeos, false);
  const mergedRubies = mergeGeometries(rubyGeos, false);
  const mergedProngs = mergeGeometries(prongGeos, false);
  metalGeos.forEach((g) => g.dispose());
  rubyGeos.forEach((g) => g.dispose());
  prongGeos.forEach((g) => g.dispose());

  crown.add(
    new THREE.Mesh(mergedMetal, crownMetal),
    new THREE.Mesh(mergedRubies, crownRuby),
    new THREE.Mesh(mergedProngs, crownProngs)
  );
  crestGroup.add(crown);

  // Subtle deep crimson-amber backlight aura so black gothic lacework silhouettes dramatically
  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: flameTexture,
      color: 0xc82b44,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  aura.scale.setScalar(3.8);
  aura.position.z = -0.55;
  crestGroup.add(aura);

  // Rising golden & ruby birthday embers
  const sparkCount = 110;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.random() - 0.5) * 9.5;
    sparkPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
    sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 3.5 - 1.5;
    sparkVel[i] = 0.25 + Math.random() * 0.45;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      size: 0.1,
      map: flameTexture,
      color: 0xffc670,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );

  crestGroup.visible = false;
  sparks.visible = false;

  return { crestGroup, crown, aura, sparks, sparkVel };
}
