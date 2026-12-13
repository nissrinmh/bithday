import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { audioEngine } from '../utils/audioEngine';
import { createPhotoMaskTextures, createVendettaMaskHalf } from './vMaskBuilder';
import { buildAristocratCrest, createCrownEnvTexture } from './crestBuilder';
import { buildSanctuaryBackdrop } from './sanctuaryBackdropBuilder';
import { buildRoyalBirthdayCake } from './cakeBuilder';

function createGlowTexture(colors) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, colors[0]);
  grad.addColorStop(0.35, colors[1]);
  grad.addColorStop(1, colors[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function createDiamondStarTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;

  const halo = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx * 0.72);
  halo.addColorStop(0, 'rgba(255, 252, 238, 0.95)');
  halo.addColorStop(0.22, 'rgba(250, 218, 146, 0.55)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Crisp 4-point royal diamond star glint
  ctx.fillStyle = '#fff9e6';
  ctx.beginPath();
  ctx.moveTo(cx, 8);
  ctx.quadraticCurveTo(cx + 3, cx - 3, size - 8, cx);
  ctx.quadraticCurveTo(cx + 3, cx + 3, cx, size - 8);
  ctx.quadraticCurveTo(cx - 3, cx + 3, 8, cx);
  ctx.quadraticCurveTo(cx - 3, cx - 3, cx, 8);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ThreeScene = forwardRef(function ThreeScene(
  { stage, sealBroken, onMaskClick, onUnlockComplete },
  ref
) {
  const canvasRef = useRef(null);
  const flashRef = useRef(null);
  const stageRef = useRef(stage);
  const sealBrokenRef = useRef(sealBroken);
  const micLevelRef = useRef(0);
  const callbacksRef = useRef({ onMaskClick, onUnlockComplete });
  const controllerRef = useRef(null);

  useEffect(() => {
    callbacksRef.current = { onMaskClick, onUnlockComplete };
  }, [onMaskClick, onUnlockComplete]);

  useEffect(() => {
    stageRef.current = stage;
    controllerRef.current?.syncStage(stage);
  }, [stage]);

  useEffect(() => {
    sealBrokenRef.current = sealBroken;
    controllerRef.current?.syncSeal?.(sealBroken);
  }, [sealBroken]);

  useImperativeHandle(
    ref,
    () => ({
      triggerUnlock: () => controllerRef.current?.triggerUnlock(),
      pulseChapter: () => controllerRef.current?.pulseChapter(),
      resetCake: () => controllerRef.current?.resetCake(),
      blowOutCandles: (onDone) => controllerRef.current?.blowOutCandles(onDone),
      setMicLevel: (level) => {
        micLevelRef.current = level;
      },
    }),
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);

    scene.add(new THREE.AmbientLight(0x442222, 0.6 * Math.PI));
    const keyLight = new THREE.DirectionalLight(0xffe2b0, 1.1 * Math.PI);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xb01030, 1.2 * Math.PI, 20, 1);
    rimLight.position.set(-4, 1, 3);
    scene.add(rimLight);

    const maskFillLight = new THREE.DirectionalLight(0xfff4e4, 0.38 * Math.PI);
    maskFillLight.position.set(-2.5, 0.8, 4.5);
    scene.add(maskFillLight);

    const crestLight = new THREE.PointLight(0xfff0e6, 2.2 * Math.PI, 16, 1);
    crestLight.position.set(1.6, 2.5, 3.6);
    scene.add(crestLight);

    const flameTexture = createGlowTexture([
      'rgba(255,255,230,1)',
      'rgba(255,170,50,.8)',
      'rgba(255,90,0,0)',
    ]);
    const smokeTexture = createGlowTexture([
      'rgba(200,200,200,.5)',
      'rgba(140,140,140,.25)',
      'rgba(100,100,100,0)',
    ]);

    const starCount = 700;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 30;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 4;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({
        size: 0.07,
        map: flameTexture,
        color: 0xffc870,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(stars);

    const maskTextures = createPhotoMaskTextures();
    const crownEnvTexture = createCrownEnvTexture();

    const materials = {
      maskPhoto: new THREE.MeshStandardMaterial({
        color: 0x6b6764,
        map: maskTextures.photoTexture,
        bumpMap: maskTextures.bumpTexture,
        bumpScale: 0.032,
        emissive: 0xffffff,
        emissiveMap: maskTextures.photoTexture,
        emissiveIntensity: 0.78,
        roughness: 0.28,
        metalness: 0.18,
      }),
      maskEdge: new THREE.MeshStandardMaterial({
        color: 0xb89668,
        roughness: 0.35,
        metalness: 0.45,
      }),
      maskInner: new THREE.MeshStandardMaterial({
        color: 0x10080a,
        roughness: 0.88,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
      maskHalo: new THREE.MeshBasicMaterial({
        map: maskTextures.haloTexture,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      gold: new THREE.MeshStandardMaterial({
        color: 0xd4af5f,
        metalness: 1,
        roughness: 0.3,
      }),
      crownMetal: new THREE.MeshPhysicalMaterial({
        color: 0x262934,
        envMap: crownEnvTexture,
        envMapIntensity: 2.8,
        metalness: 0.92,
        roughness: 0.17,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      }),
      crownRuby: new THREE.MeshPhysicalMaterial({
        color: 0xd80b26,
        emissive: 0x45030d,
        emissiveIntensity: 0.65,
        envMap: crownEnvTexture,
        envMapIntensity: 1.9,
        metalness: 0.1,
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
      crownProngs: new THREE.MeshStandardMaterial({
        color: 0xdcd8d2,
        envMap: crownEnvTexture,
        envMapIntensity: 1.6,
        metalness: 0.95,
        roughness: 0.16,
      }),
      rose: new THREE.MeshStandardMaterial({
        color: 0xb8334a,
        roughness: 0.5,
      }),
      cream: new THREE.MeshPhysicalMaterial({
        color: 0xf7e9d0,
        roughness: 0.45,
        clearcoat: 0.4,
      }),
      wine: new THREE.MeshPhysicalMaterial({
        color: 0x7a1228,
        roughness: 0.3,
        clearcoat: 0.8,
      }),
    };

    const mask = new THREE.Group();
    const maskLeft = createVendettaMaskHalf(-1, materials);
    const maskRight = createVendettaMaskHalf(1, materials);
    mask.add(maskLeft, maskRight);
    mask.position.y = 0.16;
    mask.scale.setScalar(1.24);
    scene.add(mask);

    const revealAuraTexture = createGlowTexture([
      'rgba(255, 224, 178, 0.42)',
      'rgba(116, 18, 44, 0.26)',
      'rgba(10, 4, 8, 0)',
    ]);

    const innerGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: revealAuraTexture,
        color: 0x7c1630,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    innerGlow.scale.setScalar(6);
    innerGlow.position.set(0, 0.16, -0.4);
    scene.add(innerGlow);

    const mistGroup = new THREE.Group();
    const mistSprites = [];
    for (let i = 0; i < 12; i++) {
      const tint = i % 3 === 0 ? 0x5c4625 : 0x2e2342;
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: smokeTexture,
          color: tint,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
        })
      );
      const baseX = ((i / 11) - 0.5) * 6.5;
      const baseY = (Math.random() - 0.5) * 3.4;
      const baseZ = -2.2 - (i % 4) * 0.45;
      sprite.position.set(baseX, baseY, baseZ);
      sprite.scale.setScalar(3.2 + (i % 3) * 1.1);
      mistGroup.add(sprite);
      mistSprites.push({
        sprite,
        baseX,
        baseY,
        speed: 0.12 + (i % 4) * 0.04,
        phase: i * 0.85,
      });
    }
    scene.add(mistGroup);

    const {
      cake,
      candles,
      candleLight,
      spiralGroup,
      dispose: disposeCake,
    } = buildRoyalBirthdayCake(materials, flameTexture, crownEnvTexture);
    scene.add(cake);

    const {
      crestGroup,
      crown,
      aura: crestAura,
      sparks: birthdaySparks,
      sparkVel: birthdaySparkVel,
    } = buildAristocratCrest(
      {
        crownMetal: materials.crownMetal,
        crownRuby: materials.crownRuby,
        crownProngs: materials.crownProngs,
      },
      flameTexture
    );
    scene.add(crestGroup, birthdaySparks);

    const sanctuaryBackdrop = buildSanctuaryBackdrop();
    scene.add(sanctuaryBackdrop.group);

    let crestImpulse = 0;

    const puffs = [];
    const spawnSmoke = (x, y, z) => {
      for (let i = 0; i < 7; i++) {
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: smokeTexture,
            transparent: true,
            opacity: 0.5,
            depthWrite: false,
          })
        );
        sprite.position.set(x + (Math.random() - 0.5) * 0.1, y, z);
        sprite.scale.setScalar(0.2);
        cake.add(sprite);
        puffs.push({
          s: sprite,
          l: 0,
          d: i * 0.12,
          vx: (Math.random() - 0.5) * 0.25,
        });
      }
    };

    // Elegant Celebration Particles: 3D Metallic Gold & Velvet Crimson Foil Ribbons + Crisp 4-Point Diamond Glints
    const ribbonCount = 84;
    const ribbonPalette = [0xf2cf7e, 0xfff0c4, 0xd8a84e, 0x9e1230, 0xc72848];
    const ribbonGeo = new THREE.PlaneGeometry(0.16, 0.044);
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      envMap: crownEnvTexture,
      envMapIntensity: 1.8,
      metalness: 0.78,
      roughness: 0.24,
      side: THREE.DoubleSide,
    });
    const goldRibbons = new THREE.InstancedMesh(ribbonGeo, ribbonMat, ribbonCount);
    const dummy = new THREE.Object3D();
    const ribbonData = [];
    for (let i = 0; i < ribbonCount; i++) {
      goldRibbons.setColorAt(i, new THREE.Color(ribbonPalette[i % ribbonPalette.length]));
      ribbonData.push({
        p: new THREE.Vector3(0, 99, 0),
        v: new THREE.Vector3(),
        r: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        w: new THREE.Vector3(1.5 + Math.random() * 2.5, 2 + Math.random() * 3, 1 + Math.random() * 2),
        phase: Math.random() * Math.PI * 2,
      });
      dummy.position.set(0, 99, 0);
      dummy.updateMatrix();
      goldRibbons.setMatrixAt(i, dummy.matrix);
    }
    goldRibbons.frustumCulled = false;
    goldRibbons.visible = false;
    scene.add(goldRibbons);

    const diamondTexture = createDiamondStarTexture();
    const diamondCount = 85;
    const diamondPositions = new Float32Array(diamondCount * 3);
    const diamondData = Array.from({ length: diamondCount }, (_, i) => {
      diamondPositions[i * 3] = 0;
      diamondPositions[i * 3 + 1] = 99;
      diamondPositions[i * 3 + 2] = 0;
      return {
        p: new THREE.Vector3(0, 99, 0),
        v: new THREE.Vector3(),
        phase: Math.random() * Math.PI * 2,
      };
    });
    const diamondGeo = new THREE.BufferGeometry();
    diamondGeo.setAttribute('position', new THREE.BufferAttribute(diamondPositions, 3));
    const diamondMat = new THREE.PointsMaterial({
      size: 0.26,
      map: diamondTexture,
      color: 0xffecc0,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const diamondStars = new THREE.Points(diamondGeo, diamondMat);
    diamondStars.frustumCulled = false;
    diamondStars.visible = false;
    scene.add(diamondStars);

    let celebrationOn = false;
    let finaleMode = false;

    const triggerRoyalCelebration = () => {
      finaleMode = true;
      celebrationOn = true;
      goldRibbons.visible = true;
      diamondStars.visible = true;

      ribbonData.forEach((d, i) => {
        const sideSpread = i % 5 === 0 ? (Math.random() - 0.5) * 4.5 : (i % 2 === 0 ? -1 : 1) * (1.2 + Math.random() * 2.8);
        d.p.set(sideSpread, 2.2 + Math.random() * 2.4, -1.6 + Math.random() * 1.9);
        d.v.set((Math.random() - 0.5) * 0.45, -0.55 - Math.random() * 0.55, (Math.random() - 0.5) * 0.2);
      });

      diamondData.forEach((d, i) => {
        const ang = (i / diamondCount) * Math.PI * 2;
        const rad = 1.6 + Math.random() * 2.2;
        d.p.set(Math.cos(ang) * rad, -2.0 + Math.random() * 4.4, -1.5 + Math.random() * 1.4);
        d.v.set((Math.random() - 0.5) * 0.14, 0.22 + Math.random() * 0.34, 0);
      });
    };

    const pointer = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const mouseVec = new THREE.Vector2();
    let hoveringMask = false;
    let lastHoverSoundAt = 0;
    let breaking = false;
    let breakProgress = 0;
    let targetHoverScale = 1;
    let blowTimeouts = [];

    const clearBlowTimeouts = () => {
      blowTimeouts.forEach((id) => clearTimeout(id));
      blowTimeouts = [];
    };

    const resetCake = () => {
      clearBlowTimeouts();
      candles.forEach((c) => {
        c.lit = true;
        c.f.material.opacity = 0.9;
      });
      puffs.splice(0, puffs.length).forEach((p) => {
        cake.remove(p.s);
        p.s.material.dispose();
      });
      finaleMode = false;
      celebrationOn = false;
      goldRibbons.visible = false;
      diamondStars.visible = false;
      cake.position.y = 0.16;
    };

    const syncStage = (nextStage) => {
      mask.visible = nextStage === 0;
      innerGlow.visible = nextStage === 0;
      mistGroup.visible = nextStage === 0;
      maskFillLight.visible = nextStage === 0;
      crestGroup.visible = nextStage === 1;
      birthdaySparks.visible = nextStage === 1;
      crestLight.visible = nextStage === 1;
      rimLight.color.setHex(nextStage === 0 ? 0xffc87a : 0xb01030);
      stars.material.opacity = nextStage === 0 ? 0.92 : 0.12;
      cake.visible = nextStage === 3;
      if (flashRef.current) {
        flashRef.current.style.opacity = '0';
      }
      if (nextStage !== 0) {
        canvas.style.cursor = '';
        breaking = false;
        breakProgress = 0;
        maskLeft.position.set(0, 0, 0);
        maskRight.position.set(0, 0, 0);
        maskLeft.rotation.y = 0;
        maskRight.rotation.y = 0;
        innerGlow.material.opacity = 0;
      }
      if (nextStage !== 3) {
        clearBlowTimeouts();
        finaleMode = false;
        celebrationOn = false;
        goldRibbons.visible = false;
        diamondStars.visible = false;
      }
      camera.position.set(
        0,
        nextStage === 3 ? 0.24 : 0,
        nextStage === 3 ? 6.68 : nextStage === 0 ? 5.5 : 6
      );
      camera.lookAt(0, nextStage === 3 ? 0.10 : 0, 0);
      sanctuaryBackdrop.syncLayout(nextStage, camera);
      if (nextStage === 3) {
        resetCake();
      }
    };

    const triggerUnlock = () => {
      if (breaking || stageRef.current !== 0) return;
      audioEngine.playUnlock();
      breaking = true;
      breakProgress = 0;
    };

    const blowOutCandles = (onDone) => {
      clearBlowTimeouts();
      candles.forEach((c, i) => {
        const id = setTimeout(() => {
          c.lit = false;
          audioEngine.playCandleBlow(i);
          spawnSmoke(c.f.position.x, c.f.position.y, c.f.position.z);
        }, i * 380);
        blowTimeouts.push(id);
      });

      const finishId = setTimeout(() => {
        triggerRoyalCelebration();
        audioEngine.playCelebrationChord();
        onDone?.();
      }, candles.length * 380 + 700);
      blowTimeouts.push(finishId);
    };

    const pulseChapter = () => {
      crestImpulse = 1.15;
    };

    const syncSeal = (broken) => {
      if (broken) {
        crestImpulse = 1.4;
      }
    };

    controllerRef.current = {
      syncStage,
      syncSeal,
      pulseChapter,
      triggerUnlock,
      resetCake,
      blowOutCandles,
    };

    const handleResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      sanctuaryBackdrop.syncLayout(stageRef.current, camera);
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    syncStage(stageRef.current);

    const hitMask = (e) => {
      mouseVec.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      raycaster.setFromCamera(mouseVec, camera);
      return raycaster.intersectObject(mask, true).length > 0;
    };

    const handlePointerMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;

      if (stageRef.current === 0 && !breaking) {
        const hit = hitMask(e);
        if (hit && !hoveringMask && performance.now() - lastHoverSoundAt > 2500) {
          lastHoverSoundAt = performance.now();
          audioEngine.playMaskHover();
        }
        hoveringMask = hit;
        canvas.style.cursor = hit ? 'pointer' : '';
      }
    };

    const handlePointerDown = (e) => {
      if (stageRef.current === 0 && hitMask(e)) {
        callbacksRef.current.onMaskClick?.();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerdown', handlePointerDown);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      const t = now / 1000;
      lastTime = now;

      stars.rotation.y += dt * 0.02;
      stars.position.y = Math.sin(t * 0.3) * 0.2;

      sanctuaryBackdrop.update(t, dt, pointer, camera);

      if (stageRef.current === 0) {
        mistSprites.forEach((m) => {
          m.sprite.position.x = m.baseX + Math.sin(t * m.speed + m.phase) * 0.55;
          m.sprite.position.y = m.baseY + Math.cos(t * m.speed * 0.7 + m.phase) * 0.22;
        });
        mask.position.y = 0.16 + Math.sin(t * 1.2) * 0.1;
        mask.rotation.y += (pointer.x * 0.5 + Math.sin(t * 0.5) * 0.12 - mask.rotation.y) * 0.06;
        mask.rotation.x += (pointer.y * 0.2 - mask.rotation.x) * 0.06;
        targetHoverScale += ((hoveringMask ? 1.06 : 1) - targetHoverScale) * 0.1;

        if (!breaking) {
          mask.scale.setScalar(1.24 * targetHoverScale);
        } else {
          breakProgress += dt / 2.6;
          const eased = breakProgress * breakProgress;
          maskLeft.position.x = -eased * 3.2;
          maskRight.position.x = eased * 3.2;
          maskLeft.rotation.y = -eased * 1.1;
          maskRight.rotation.y = eased * 1.1;
          maskLeft.position.z = -eased * 0.4;
          maskRight.position.z = -eased * 0.4;
          camera.position.z = 5.5 - eased * 4.6;
          innerGlow.material.opacity = Math.sin(Math.min(1, eased) * Math.PI) * 0.44;
          innerGlow.scale.setScalar(3.2 + eased * 4.5);
          if (flashRef.current) {
            flashRef.current.style.opacity = String(Math.max(0, (breakProgress - 0.72) * 3.57));
          }
          if (breakProgress >= 1) {
            breaking = false;
            maskLeft.position.set(0, 0, 0);
            maskRight.position.set(0, 0, 0);
            maskLeft.rotation.y = 0;
            maskRight.rotation.y = 0;
            innerGlow.material.opacity = 0;
            callbacksRef.current.onUnlockComplete?.();
          }
        }
      }

      if (stageRef.current === 1) {
        crestImpulse = Math.max(0, crestImpulse - dt * 1.4);
        const isOpen = Boolean(sealBrokenRef.current);
        const targetY = isOpen ? 2.08 : 1.54;
        const targetZ = isOpen ? -0.9 : -0.2;
        const targetScale = (isOpen ? 0.5 : 0.78) * (1 + crestImpulse * 0.12);

        crestGroup.position.y += (targetY + Math.sin(t * 1.35) * 0.06 - crestGroup.position.y) * 0.08;
        crestGroup.position.z += (targetZ - crestGroup.position.z) * 0.08;
        const curScale = crestGroup.scale.x + (targetScale - crestGroup.scale.x) * 0.08;
        crestGroup.scale.setScalar(curScale);

        crown.rotation.y += dt * (0.42 + crestImpulse * 2.5);
        crown.rotation.x += (pointer.y * 0.2 + 0.24 - crown.rotation.x) * 0.08;
        crown.rotation.z += (-pointer.x * 0.22 - crown.rotation.z) * 0.08;

        crestAura.material.opacity = 0.42 + crestImpulse * 0.28 + Math.sin(t * 2) * 0.04;

        const posAttr = birthdaySparks.geometry.attributes.position;
        for (let i = 0; i < posAttr.count; i++) {
          let y = posAttr.getY(i) + dt * (birthdaySparkVel[i] + crestImpulse * 0.9);
          if (y > 3.25) y = -3.25;
          posAttr.setY(i, y);
          posAttr.setX(i, posAttr.getX(i) + Math.sin(t * 1.2 + i) * dt * 0.08);
        }
        posAttr.needsUpdate = true;
      }

      if (stageRef.current === 3) {
        const targetCakeY = finaleMode ? -0.34 : 0.16;
        const targetCamZ = finaleMode ? 7.62 : 6.68;
        cake.position.y += (targetCakeY - cake.position.y) * 0.05;
        camera.position.z += (targetCamZ - camera.position.z) * 0.05;

        const targetCakeRotY = Math.sin(t * 0.48) * 0.16 + pointer.x * 0.22;
        const targetCakeRotX = pointer.y * 0.06;
        cake.rotation.y += (targetCakeRotY - cake.rotation.y) * 0.05;
        cake.rotation.x += (targetCakeRotX - cake.rotation.x) * 0.05;
        spiralGroup.rotation.y += dt * (finaleMode ? 0.78 : 0.56);
        spiralGroup.position.y = Math.sin(t * 1.1) * 0.04;
        let litCount = 0;
        const micWobble = micLevelRef.current;

        candles.forEach((c) => {
          const sprite = c.f;
          if (c.lit) {
            litCount++;
            const flicker =
              1 + Math.sin(t * 14 + c.ph) * 0.12 + Math.sin(t * 23 + c.ph * 2) * 0.08;
            sprite.scale.set(0.24 * flicker + micWobble * 0.85, 0.40 * (2 - flicker), 1);
            sprite.material.opacity = 0.92;
          } else {
            sprite.material.opacity = Math.max(0, sprite.material.opacity - dt * 4);
          }
        });

        candleLight.intensity = litCount * 0.24 * Math.PI * (0.9 + Math.sin(t * 17) * 0.1);
      }

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.d -= dt;
        if (p.d > 0) {
          p.s.visible = false;
          continue;
        }
        p.s.visible = true;
        p.l += dt;
        p.s.position.y += dt * 0.55;
        p.s.position.x += p.vx * dt;
        p.s.scale.setScalar(0.2 + p.l * 0.55);
        p.s.material.opacity = Math.max(0, 0.45 - p.l * 0.2);
        if (p.l > 2.3) {
          cake.remove(p.s);
          p.s.material.dispose();
          puffs.splice(i, 1);
        }
      }

      if (celebrationOn && stageRef.current === 3) {
        ribbonData.forEach((d, i) => {
          d.p.y += d.v.y * dt;
          d.p.x += (d.v.x + Math.sin(t * 1.4 + d.phase) * 0.28) * dt;
          d.p.z += Math.cos(t * 1.2 + d.phase) * 0.14 * dt;
          d.r.x += d.w.x * dt;
          d.r.y += d.w.y * dt;
          d.r.z += d.w.z * dt;
          if (d.p.y < -2.65) {
            d.p.set((Math.random() - 0.5) * 6.2, 2.8 + Math.random() * 0.8, -1.6 + Math.random() * 1.9);
          }
          dummy.position.copy(d.p);
          dummy.rotation.set(d.r.x, d.r.y, d.r.z);
          dummy.updateMatrix();
          goldRibbons.setMatrixAt(i, dummy.matrix);
        });
        goldRibbons.instanceMatrix.needsUpdate = true;

        const dAttr = diamondGeo.attributes.position;
        diamondData.forEach((d, i) => {
          d.p.y += d.v.y * dt;
          d.p.x += Math.sin(t * 1.1 + d.phase) * 0.08 * dt;
          if (d.p.y > 2.85) {
            d.p.y = -2.35;
          }
          dAttr.setXYZ(i, d.p.x, d.p.y, d.p.z);
        });
        dAttr.needsUpdate = true;
        diamondMat.opacity = 0.65 + Math.sin(t * 3.8) * 0.24;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      clearBlowTimeouts();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      maskTextures.dispose();
      crownEnvTexture.dispose();
      revealAuraTexture.dispose();
      flameTexture.dispose();
      diamondTexture.dispose();
      smokeTexture.dispose();
      disposeCake();
      sanctuaryBackdrop.dispose();
      renderer.dispose();
      controllerRef.current = null;
    };
  }, []);

  return (
    <>
      <canvas id="c" ref={canvasRef} />
      <div id="flash" ref={flashRef} />
    </>
  );
});

export default ThreeScene;
