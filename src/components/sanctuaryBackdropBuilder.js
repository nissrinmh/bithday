import * as THREE from 'three';
import sanctuaryBgUrl from '../assets/sanctuary-bg.jpg';

function createRosePetalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 256, 256);

  // Realistic rounded-heart rose petal silhouette with subtle pinched stem claw at bottom
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(128, 246);
  ctx.bezierCurveTo(108, 238, 96, 224, 72, 198);
  ctx.bezierCurveTo(32, 158, 24, 102, 42, 56);
  ctx.bezierCurveTo(56, 24, 90, 14, 114, 18);
  ctx.bezierCurveTo(122, 20, 126, 26, 128, 28);
  ctx.bezierCurveTo(130, 26, 134, 20, 142, 18);
  ctx.bezierCurveTo(166, 14, 200, 24, 214, 56);
  ctx.bezierCurveTo(232, 102, 224, 158, 184, 198);
  ctx.bezierCurveTo(160, 224, 148, 238, 128, 246);
  ctx.closePath();
  ctx.clip();

  // Deep ruby-garnet velvet gradient matching the sanctuary roses
  const bodyGrad = ctx.createRadialGradient(128, 206, 14, 128, 124, 178);
  bodyGrad.addColorStop(0, '#220108');
  bodyGrad.addColorStop(0.28, '#530414');
  bodyGrad.addColorStop(0.68, '#950c27');
  bodyGrad.addColorStop(0.92, '#c81c3e');
  bodyGrad.addColorStop(1, '#ea4262');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Fine botanical petal veins
  ctx.lineCap = 'round';
  for (let i = -7; i <= 7; i++) {
    const spread = i / 7;
    ctx.beginPath();
    ctx.moveTo(128 + spread * 10, 244);
    ctx.quadraticCurveTo(
      128 + spread * 52,
      142,
      128 + spread * 92,
      24 + Math.abs(spread) * 28
    );
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(36, 1, 8, 0.36)' : 'rgba(255, 130, 150, 0.14)';
    ctx.lineWidth = i === 0 ? 2.0 : 1.15;
    ctx.stroke();
  }

  // Luminous upper edge rim sheen
  const rimGrad = ctx.createLinearGradient(0, 10, 0, 110);
  rimGrad.addColorStop(0, 'rgba(255, 182, 192, 0.36)');
  rimGrad.addColorStop(0.35, 'rgba(220, 42, 76, 0.08)');
  rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, 256, 110);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSoftGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 120, 140, 0.65)');
  grad.addColorStop(0.35, 'rgba(180, 24, 52, 0.28)');
  grad.addColorStop(0.75, 'rgba(80, 6, 22, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createDiamondStarTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  const core = ctx.createRadialGradient(32, 32, 0, 32, 32, 22);
  core.addColorStop(0, 'rgba(255, 250, 232, 1)');
  core.addColorStop(0.28, 'rgba(255, 212, 148, 0.62)');
  core.addColorStop(1, 'rgba(255, 150, 90, 0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, 64, 64);

  ctx.fillStyle = 'rgba(255, 244, 212, 0.94)';
  ctx.beginPath();
  ctx.moveTo(32, 2);
  ctx.quadraticCurveTo(34, 30, 62, 32);
  ctx.quadraticCurveTo(34, 34, 32, 62);
  ctx.quadraticCurveTo(30, 34, 2, 32);
  ctx.quadraticCurveTo(30, 30, 32, 2);
  ctx.closePath();
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Builds an anatomical 3D cupped and delicately asymmetric rose petal mesh.
 */
function createRosePetalGeometry(width = 0.38, height = 0.44, cup = 0.088, curl = 0.075) {
  const segX = 12;
  const segY = 14;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x0 = pos.getX(i);
    const y0 = pos.getY(i);
    const u = x0 / width; // -0.5 .. 0.5
    const v = y0 / height + 0.5; // 0 (claw) .. 1 (upper rim)

    const widthEnvelope = 0.34 + Math.sin(v * Math.PI * 0.86) * 0.66;
    const x = x0 * (0.64 + widthEnvelope * 0.46);
    const y = y0 + height * 0.32;

    const edgeSq = Math.pow(u * 2, 2);
    const bowl = Math.sin(v * Math.PI) * cup * (1 - edgeSq * 0.7);
    const tipReflex = Math.pow(Math.max(0, v - 0.56) / 0.44, 2) * (-curl);
    const organicTwist = u * v * 0.036;

    pos.setXYZ(i, x, y, bowl + tipReflex + organicTwist - edgeSq * Math.sin(v * Math.PI) * 0.024);
  }

  geo.computeVertexNormals();
  return geo;
}

export function buildSanctuaryBackdrop() {
  const root = new THREE.Group();
  root.visible = false;

  const petalTexture = createRosePetalTexture();
  const glowTexture = createSoftGlowTexture();
  const starTexture = createDiamondStarTexture();

  // 1. Exact user photorealistic Sanctuary Background mapped onto a curved 3D backdrop plane
  let imgAspect = 16 / 9;
  const bgGroup = new THREE.Group();
  const bgGeo = new THREE.PlaneGeometry(1, 1, 28, 18);
  const bgBasePos = Float32Array.from(bgGeo.attributes.position.array);

  const bgTexture = new THREE.TextureLoader().load(sanctuaryBgUrl, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    if (tex.image && tex.image.width && tex.image.height) {
      imgAspect = tex.image.width / tex.image.height;
    }
    if (lastCamera) {
      updateCoverPlacement(lastCamera);
    }
  });
  bgTexture.colorSpace = THREE.SRGBColorSpace;
  bgTexture.generateMipmaps = false;
  bgTexture.minFilter = THREE.LinearFilter;
  bgTexture.magFilter = THREE.LinearFilter;

  const bgMat = new THREE.MeshBasicMaterial({
    map: bgTexture,
    color: 0xffffff,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
  });
  const bgMesh = new THREE.Mesh(bgGeo, bgMat);
  bgMesh.renderOrder = -10;
  bgGroup.add(bgMesh);

  // Subtle breathing crimson aura over the top-center spotlight origin
  const spotGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xd82042,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  bgGroup.add(spotGlow);
  root.add(bgGroup);

  // 2. Foreground 3D Air Group (falling sculpted crimson rose petals + twinkle stars)
  const airGroup = new THREE.Group();
  root.add(airGroup);

  // Dedicated warm & ruby lighting for the 3D falling petals
  const petalSpotLight = new THREE.SpotLight(0xff4264, 5.2, 22, Math.PI * 0.42, 0.85, 1.0);
  petalSpotLight.position.set(0, 4.2, 2.4);
  petalSpotLight.target.position.set(0, -1.2, -0.8);
  airGroup.add(petalSpotLight, petalSpotLight.target);

  const petalWarmCatch = new THREE.PointLight(0xffc99e, 2.0, 14, 1.4);
  petalWarmCatch.position.set(-1.8, -1.6, 2.0);
  airGroup.add(petalWarmCatch);

  const fallingPetalGeo = createRosePetalGeometry(0.36, 0.43, 0.088, 0.075);
  const fallingPetalMat = new THREE.MeshPhysicalMaterial({
    map: petalTexture,
    color: 0xffffff,
    emissive: 0x8a0c26,
    emissiveMap: petalTexture,
    emissiveIntensity: 0.56,
    roughness: 0.4,
    metalness: 0.05,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xff6b8b),
    sheenRoughness: 0.3,
    clearcoat: 0.24,
    clearcoatRoughness: 0.34,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
  });

  const petalCount = 34;
  const petalsMesh = new THREE.InstancedMesh(fallingPetalGeo, fallingPetalMat, petalCount);
  petalsMesh.frustumCulled = false;

  const petalColors = [0xffffff, 0xffdde4, 0xf2a0b2, 0xd4566e, 0xffbac8];
  const petalDummy = new THREE.Object3D();
  const petalsData = [];

  for (let i = 0; i < petalCount; i++) {
    petalsMesh.setColorAt(i, new THREE.Color(petalColors[i % petalColors.length]));

    // Distribute more heavily around the cinematic framing lanes so text stays crisp
    const sidePick = i % 5 === 0 ? (Math.random() - 0.5) * 4.2 : (i % 2 === 0 ? -1 : 1) * (1.8 + Math.random() * 2.9);
    const startY = -2.6 + (i / petalCount) * 5.9;
    const baseZ = -2.6 + (i % 6) * 0.65 + (Math.random() - 0.5) * 0.35;
    const scale = 0.34 + Math.random() * 0.36;

    petalsData.push({
      x: sidePick,
      y: startY,
      z: baseZ,
      fallSpeed: 0.16 + Math.random() * 0.2,
      driftSpeed: 0.35 + Math.random() * 0.45,
      driftAmp: 0.18 + Math.random() * 0.28,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      vrx: (Math.random() - 0.5) * 0.72,
      vry: (Math.random() - 0.5) * 0.62,
      vrz: (Math.random() - 0.5) * 0.58,
      phase: Math.random() * Math.PI * 2,
      scale,
    });
  }
  if (petalsMesh.instanceColor) petalsMesh.instanceColor.needsUpdate = true;
  airGroup.add(petalsMesh);

  // Subtle 4-point diamond stars & drifting gold dust flecks over the scene
  const starCount = 34;
  const glintPositions = new Float32Array(starCount * 3);
  const glintData = [];
  for (let i = 0; i < starCount; i++) {
    const x = (Math.random() - 0.5) * 9.8;
    const y = (Math.random() - 0.5) * 5.2;
    const z = -2.4 - Math.random() * 1.4;
    glintPositions[i * 3] = x;
    glintPositions[i * 3 + 1] = y;
    glintPositions[i * 3 + 2] = z;
    glintData.push({ x, y, phase: Math.random() * Math.PI * 2, speed: 0.55 + Math.random() * 0.9 });
  }
  const glintGeo = new THREE.BufferGeometry();
  glintGeo.setAttribute('position', new THREE.BufferAttribute(glintPositions, 3));
  const glintStars = new THREE.Points(
    glintGeo,
    new THREE.PointsMaterial({
      size: 0.2,
      map: starTexture,
      color: 0xffe4b5,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  airGroup.add(glintStars);

  // Subtle golden stardust sparkles along the upper-left and lower-right silk curve areas
  const silkSparkCount = 48;
  const silkSparkPos = new Float32Array(silkSparkCount * 3);
  const silkSparkBase = [];
  for (let i = 0; i < silkSparkCount; i++) {
    const isTopLeft = i < silkSparkCount / 2;
    const u = (i % (silkSparkCount / 2)) / (silkSparkCount / 2);
    const x = isTopLeft ? -4.5 + u * 2.4 : 1.9 + u * 2.8;
    const y = isTopLeft
      ? 2.15 - Math.sin(u * Math.PI) * 0.4 + (Math.random() - 0.5) * 0.26
      : -1.95 + Math.sin(u * Math.PI) * 0.35 + (Math.random() - 0.5) * 0.22;
    const z = -1.2;
    silkSparkPos[i * 3] = x;
    silkSparkPos[i * 3 + 1] = y;
    silkSparkPos[i * 3 + 2] = z;
    silkSparkBase.push({ x, y, phase: Math.random() * Math.PI * 2 });
  }
  const silkSparkGeo = new THREE.BufferGeometry();
  silkSparkGeo.setAttribute('position', new THREE.BufferAttribute(silkSparkPos, 3));
  const silkSparks = new THREE.Points(
    silkSparkGeo,
    new THREE.PointsMaterial({
      size: 0.075,
      map: starTexture,
      color: 0xf4cc86,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  airGroup.add(silkSparks);

  let lastCamera = null;
  const camForward = new THREE.Vector3();

  const updateCoverPlacement = (camera) => {
    lastCamera = camera;
    camera.updateMatrixWorld();

    const dist = 11.4;
    camForward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    bgGroup.position.copy(camera.position).addScaledVector(camForward, dist);
    bgGroup.quaternion.copy(camera.quaternion);

    const viewH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) * 0.5);
    const viewW = viewH * camera.aspect;
    const overscan = 1.12;

    let w;
    let h;
    if (camera.aspect > imgAspect) {
      w = viewW * overscan;
      h = w / imgAspect;
    } else {
      h = viewH * overscan;
      w = h * imgAspect;
    }

    bgMesh.scale.set(w, h, 1);
    spotGlow.position.set(0, h * 0.44, 0.25);
    spotGlow.scale.set(w * 0.36, h * 0.34, 1);

    // Center airborne petals & glints cleanly around the active stage focus
    airGroup.position.set(0, camera.position.y > 0.5 ? 0.6 : 0, 0);
  };

  const update = (t, dt, pointer, camera = null) => {
    if (!root.visible) return;
    if (camera) {
      updateCoverPlacement(camera);
    }

    // Gentle 3D depth undulation on the backdrop silk & subtle pointer parallax
    const pos = bgGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = bgBasePos[i * 3]; // -0.5 .. 0.5
      const by = bgBasePos[i * 3 + 1]; // -0.5 .. 0.5
      const bowZ = (bx * bx + by * by) * 0.032; // slight concave theater wrap
      const topLeftSilkWeight = Math.max(0, 0.2 - bx) * Math.max(0, by + 0.1);
      const bottomRightSilkWeight = Math.max(0, bx + 0.05) * Math.max(0, 0.15 - by);
      const silkRipple =
        (topLeftSilkWeight + bottomRightSilkWeight) *
        Math.sin(bx * 6.5 + t * 0.72 + by * 4.2) *
        0.16;
      pos.setZ(i, bowZ + silkRipple);
    }
    pos.needsUpdate = true;

    bgMesh.position.x += (-pointer.x * 0.11 - bgMesh.position.x) * 0.06;
    bgMesh.position.y += (-pointer.y * 0.065 - bgMesh.position.y) * 0.06;
    spotGlow.material.opacity = 0.14 + Math.sin(t * 0.75) * 0.035;

    // Hero 3D aerodynamic falling & fluttering rose petals
    const breeze = pointer.x * 0.24;
    for (let i = 0; i < petalCount; i++) {
      const p = petalsData[i];
      p.y -= (p.fallSpeed + Math.sin(t * 0.85 + p.phase) * 0.035) * dt;
      p.x += (Math.sin(t * p.driftSpeed + p.phase) * p.driftAmp + breeze) * dt;
      p.z += Math.cos(t * (p.driftSpeed * 0.75) + p.phase) * 0.1 * dt;

      if (p.y < -2.75) {
        p.y = 3.15 + Math.random() * 0.55;
        p.x =
          i % 5 === 0
            ? (Math.random() - 0.5) * 4.2
            : (i % 2 === 0 ? -1 : 1) * (1.8 + Math.random() * 2.9);
        p.z = -2.6 + (i % 6) * 0.65;
      }
      if (p.x > 5.6) p.x = -5.6;
      if (p.x < -5.6) p.x = 5.6;

      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;
      p.rz += p.vrz * dt;

      petalDummy.position.set(p.x, p.y, p.z);
      petalDummy.rotation.set(
        p.rx + Math.sin(t * 1.25 + p.phase) * 0.22,
        p.ry,
        p.rz + Math.cos(t * 1.0 + p.phase) * 0.18
      );
      petalDummy.scale.setScalar(p.scale);
      petalDummy.updateMatrix();
      petalsMesh.setMatrixAt(i, petalDummy.matrix);
    }
    petalsMesh.instanceMatrix.needsUpdate = true;

    const sparkAttr = silkSparkGeo.attributes.position;
    for (let i = 0; i < silkSparkCount; i++) {
      const sb = silkSparkBase[i];
      sparkAttr.setY(i, sb.y + Math.sin(t * 0.85 + sb.phase) * 0.055);
      sparkAttr.setX(i, sb.x + Math.cos(t * 0.55 + sb.phase) * 0.04);
    }
    sparkAttr.needsUpdate = true;

    const gAttr = glintGeo.attributes.position;
    for (let i = 0; i < starCount; i++) {
      const gd = glintData[i];
      gAttr.setY(i, gd.y + Math.sin(t * gd.speed + gd.phase) * 0.045);
    }
    gAttr.needsUpdate = true;
    glintStars.rotation.y = pointer.x * 0.02;
    glintStars.rotation.x = pointer.y * 0.015;
  };

  const syncLayout = (stage, camera) => {
    const nextVisible = stage >= 1;
    root.visible = nextVisible;
    if (!nextVisible || !camera) return;
    updateCoverPlacement(camera);
  };

  const dispose = () => {
    bgTexture.dispose();
    petalTexture.dispose();
    glowTexture.dispose();
    starTexture.dispose();
  };

  return { group: root, update, syncLayout, dispose };
}
