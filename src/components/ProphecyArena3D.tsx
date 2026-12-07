import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  PROPHECY_MODULES,
  ProphecyModule,
  SDG_METADATA,
  SdgCode,
} from '../data/tarotData';
import { soundEngine } from '../utils/sound';
import {
  ARENA_OBSTACLES,
  BOOKSHELF_COORDS,
  BOSS_POS,
  STELE_COORDS,
  buildPlayerGuardian,
  buildThemeBoss,
  createContactShadowTexture,
  createCrackedDesertTextures,
  createMagicCircleTexture,
  createRuneSlabTextures,
  createSkyDomeTexture,
} from './prophecyArenaBuilders';

interface ProphecyArena3DProps {
  sdg: SdgCode;
  customProphecyModule?: ProphecyModule | null;
  isMuted: boolean;
  onToggleMute: () => void;
  onBattleVictory: (remainingHp: number) => void;
  onBattleDefeat: (solvedCount: number) => void;
}

function segmentIntersectsCircleXZ(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
  r: number
): boolean {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-6) {
    return Math.hypot(cx - ax, cz - az) <= r;
  }
  const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cz - az) * dz) / lenSq));
  const closestX = ax + t * dx;
  const closestZ = az + t * dz;
  return Math.hypot(cx - closestX, cz - closestZ) <= r;
}

// Pre-allocated scratch helpers (zero GC inside render loop)
const _moveVec = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _diff = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _projDir = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ProphecyArena3D: React.FC<ProphecyArena3DProps> = ({
  sdg,
  customProphecyModule,
  isMuted,
  onToggleMute,
  onBattleVictory,
  onBattleDefeat,
}) => {
  const mod = customProphecyModule ?? PROPHECY_MODULES[sdg];
  const meta = SDG_METADATA[sdg];

  const mountRef = useRef<HTMLDivElement | null>(null);

  const [hp, setHp] = useState(100);
  const [solvedSteles, setSolvedSteles] = useState<boolean[]>([false, false, false, false, false]);
  const [unlockedHints, setUnlockedHints] = useState<Record<number, boolean>>({});
  const [activeSteleIndex, setActiveSteleIndex] = useState<number | null>(null);
  const [bookshelfOpen, setBookshelfOpen] = useState(false);
  const [nearbyPrompt, setNearbyPrompt] = useState<{
    type: 'stele' | 'bookshelf' | 'boss';
    index?: number;
    label: string;
  } | null>(null);
  const [steleFeedback, setSteleFeedback] = useState<{
    isCorrect: boolean;
    message: string;
  } | null>(null);
  const [bannerNotice, setBannerNotice] = useState<string>(
    `閃避或揮斬抵擋 ${mod.demonKingName} 的攻擊，靠近五座命運立碑按 W 開啟作答！如需回顧典籍請走近兩側書櫃按 E。`
  );
  const [hurtFlash, setHurtFlash] = useState(false);
  const [attackCooldown, setAttackCooldown] = useState(0);
  const [contextLost, setContextLost] = useState(false);

  // Mutable refs for 3D loop (prevents React re-renders from restarting the WebGL scene)
  const hpRef = useRef(100);
  const solvedRef = useRef<boolean[]>([false, false, false, false, false]);
  const unlockedHintsRef = useRef<Record<number, boolean>>({});
  const pausedRef = useRef(false);
  const finishedRef = useRef(false);
  const victoryAnimRef = useRef(false);
  const keysRef = useRef<Record<string, boolean>>({});
  const virtualDirRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });
  const attackTriggerRef = useRef(false);
  const playerHitTriggerRef = useRef(false);
  const bossHitFlashRef = useRef(0);
  const cameraShakeRef = useRef(0);

  const callbacksRef = useRef({ onBattleVictory, onBattleDefeat });
  callbacksRef.current = { onBattleVictory, onBattleDefeat };

  useEffect(() => {
    const isPaused = activeSteleIndex !== null || bookshelfOpen;
    pausedRef.current = isPaused;
    if (isPaused) {
      keysRef.current = {};
      virtualDirRef.current = { x: 0, z: 0 };
    }
  }, [activeSteleIndex, bookshelfOpen]);

  const applyPlayerDamage = useCallback(
    (amount: number, reason: string) => {
      if (finishedRef.current) return;
      const nextHp = Math.max(0, hpRef.current - amount);
      hpRef.current = nextHp;
      setHp(nextHp);
      setHurtFlash(true);
      playerHitTriggerRef.current = true;
      cameraShakeRef.current = 0.52;
      soundEngine.playPlayerHurt();
      setBannerNotice(reason);
      window.setTimeout(() => setHurtFlash(false), 320);

      if (nextHp <= 0) {
        finishedRef.current = true;
        const solvedCount = solvedRef.current.filter(Boolean).length;
        window.setTimeout(() => {
          callbacksRef.current.onBattleDefeat(solvedCount);
        }, 650);
      }
    },
    []
  );

  const grantHintFromBossHit = useCallback(() => {
    const unsolvedIndices = solvedRef.current
      .map((done, i) => (!done && !unlockedHintsRef.current[i] ? i : -1))
      .filter((i) => i !== -1);

    if (unsolvedIndices.length > 0) {
      const targetIdx = unsolvedIndices[0];
      unlockedHintsRef.current = { ...unlockedHintsRef.current, [targetIdx]: true };
      setUnlockedHints({ ...unlockedHintsRef.current });
      setBannerNotice(
        `成功重創大魔王！獲得「${mod.steles[targetIdx].steleTitle}」線索提示，開啟該立碑即可查看。`
      );
    } else {
      setBannerNotice('成功擊中大魔王！剩餘立碑的提示已全數解鎖，快去完成作答！');
    }
  }, [mod.steles]);

  const handleOpenNearby = useCallback(() => {
    if (!nearbyPrompt || pausedRef.current || finishedRef.current) return;
    if (nearbyPrompt.type === 'stele' && typeof nearbyPrompt.index === 'number') {
      if (solvedRef.current[nearbyPrompt.index]) return;
      keysRef.current = {};
      virtualDirRef.current = { x: 0, z: 0 };
      soundEngine.playChoiceSelect();
      setSteleFeedback(null);
      setActiveSteleIndex(nearbyPrompt.index);
    } else if (nearbyPrompt.type === 'bookshelf') {
      keysRef.current = {};
      virtualDirRef.current = { x: 0, z: 0 };
      soundEngine.playChoiceSelect();
      setBookshelfOpen(true);
    }
  }, [nearbyPrompt]);

  const handleTriggerAttack = useCallback(() => {
    if (pausedRef.current || finishedRef.current || attackCooldown > 0) return;
    attackTriggerRef.current = true;
    setAttackCooldown(1.2);
    soundEngine.playSwordSlash();
  }, [attackCooldown]);

  useEffect(() => {
    if (attackCooldown <= 0) return;
    const t = window.setInterval(() => {
      setAttackCooldown((prev) => Math.max(0, Number((prev - 0.2).toFixed(1))));
    }, 200);
    return () => window.clearInterval(t);
  }, [attackCooldown]);

  const handleAnswerStele = useCallback(
    (optionIndex: number) => {
      if (activeSteleIndex === null || finishedRef.current || solvedRef.current[activeSteleIndex]) return;
      const stele = mod.steles[activeSteleIndex];
      if (optionIndex < 0 || optionIndex >= stele.options.length) return;
      if (optionIndex === stele.correctIndex) {
        soundEngine.playSteleSolved();
        const nextSolved = [...solvedRef.current];
        nextSolved[activeSteleIndex] = true;
        solvedRef.current = nextSolved;
        setSolvedSteles(nextSolved);
        bossHitFlashRef.current = 0.9;

        const totalSolved = nextSolved.filter(Boolean).length;
        setSteleFeedback({
          isCorrect: true,
          message: `淨化成功！${stele.explanation}`,
        });

        if (totalSolved === 5) {
          finishedRef.current = true;
          victoryAnimRef.current = true;
          setBannerNotice('五座命運立碑全數共鳴！大魔王正在崩解！');
          window.setTimeout(() => {
            setActiveSteleIndex(null);
            callbacksRef.current.onBattleVictory(hpRef.current);
          }, 1250);
        } else {
          setBannerNotice(`已淨化 ${totalSolved}/5 座命運立碑！按 E 關閉視窗並前往下一座立碑。`);
        }
      } else {
        setSteleFeedback({
          isCorrect: false,
          message: '回答錯誤！扣除 20 滴血。題目不會消失，可攻擊魔王取得提示或前往兩側書櫃重溫典籍！',
        });
        applyPlayerDamage(20, '立碑試煉答錯！受到反噬扣除 20 滴血。');
      }
    },
    [activeSteleIndex, applyPlayerDamage, mod.steles]
  );

  // Three.js Scene Lifecycle
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const scene = new THREE.Scene();
    const fogHex = sdg === 'SDG14' ? '#7b928e' : '#947e61';
    scene.background = new THREE.Color(fogHex);
    scene.fog = new THREE.FogExp2(fogHex, 0.0115);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 220);
    camera.position.set(0, 8.6, 22.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.78;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    // Subtle Bloom + Painterly Vignette matching concept painting on hardware GPUs
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.26, 0.36, 0.95);
      composer.addPass(bloomPass);
      const vignettePass = new ShaderPass(VignetteShader);
      vignettePass.uniforms['offset'].value = 1.04;
      vignettePass.uniforms['darkness'].value = 1.18;
      composer.addPass(vignettePass);
      composer.addPass(new OutputPass());
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.24;
    pmremGenerator.dispose();

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // 1. Surreal Dusk-Lit Sky Dome (Concept Painting Horizon Gradient)
    const skyTex = createSkyDomeTexture(sdg);
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(118, 32, 20),
      new THREE.MeshBasicMaterial({
        map: skyTex,
        side: THREE.BackSide,
        fog: false,
        depthWrite: false,
      })
    );
    scene.add(skyDome);

    // 2. Dramatic Chiaroscuro Backlight & Long Forward Shadows (per Concept Painting)
    const hemiLight = new THREE.HemisphereLight('#6e979e', '#382110', 0.34);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#ffca80', 1.55);
    sunLight.position.set(3.5, 10.5, -25); // Low golden dusk sun directly behind Boss casting long dramatic forward shadows!
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 85;
    sunLight.shadow.camera.left = -26;
    sunLight.shadow.camera.right = 26;
    sunLight.shadow.camera.top = 26;
    sunLight.shadow.camera.bottom = -26;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#598491', 0.22);
    rimLight.position.set(-14, 7, 16);
    scene.add(rimLight);

    // 3. Cracked Desert Sanctuary Floor with Bump Relief
    const { map: groundTex, bumpMap: groundBump } = createCrackedDesertTextures(
      maxAniso,
      meta.accentHex
    );
    const groundGeo = new THREE.CircleGeometry(90, 56);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      bumpMap: groundBump,
      bumpScale: 0.09,
      roughness: 0.92,
      metalness: 0.04,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    scene.add(ground);

    // Warm sunlit ochre central aisle framed by dark shadows (matches concept art)
    const sanctuaryMat = new THREE.MeshStandardMaterial({
      color: '#a67543',
      roughness: 0.88,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const walkway = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 24), sanctuaryMat);
    walkway.rotation.x = -Math.PI / 2;
    walkway.position.set(0, 0.015, 6.2);
    walkway.receiveShadow = true;
    scene.add(walkway);

    // Weathered Stone Curb Pavers framing the sunlit sanctuary aisle (flush height, zero collision)
    const paverMat = new THREE.MeshStandardMaterial({
      color: sdg === 'SDG14' ? '#495457' : '#574633',
      roughness: 0.9,
      metalness: 0.05,
    });
    for (let row = 0; row < 10; row++) {
      const pz = -4.8 + row * 2.3;
      [-3.72, 3.72].forEach((px, sideIdx) => {
        const paver = new THREE.Mesh(
          new THREE.BoxGeometry(0.55 + ((row + sideIdx) % 2) * 0.14, 0.06, 1.85),
          paverMat
        );
        paver.position.set(px, 0.03, pz);
        paver.rotation.y = ((row + sideIdx) % 3 - 1) * 0.035;
        paver.receiveShadow = true;
        scene.add(paver);
      });
    }

    // Distant Northern Ruin Silhouettes (strictly outside arenaMaxRadius=24 & far north so rear camera + behind-bookshelf hiding remain 100% open)
    const ruinStoneMat = new THREE.MeshStandardMaterial({
      color: sdg === 'SDG14' ? '#465457' : '#594734',
      roughness: 0.92,
      metalness: 0.04,
    });
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const angle = Math.PI + 0.25 + t * (Math.PI - 0.5);
      const dist = 28.5 + (i % 3) * 3.5;
      const rx = Math.cos(angle) * dist;
      const rz = Math.sin(angle) * dist;
      const pillarH = 4.2 + (i % 4) * 1.6;
      const ruinPillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.35 + (i % 2) * 0.35, pillarH, 1.15),
        ruinStoneMat
      );
      ruinPillar.position.set(rx, pillarH * 0.45, rz);
      ruinPillar.rotation.y = angle + 0.3;
      ruinPillar.rotation.z = ((i % 3) - 1) * 0.08;
      ruinPillar.castShadow = true;
      ruinPillar.receiveShadow = true;
      scene.add(ruinPillar);
    }

    // 4. Obsidian Black & Gold Ritual Circle under Boss + Counter-Rotating Inner Ring + Wax Candles
    const circleTex = createMagicCircleTexture(maxAniso, meta.accentHex);
    const circleMat = new THREE.MeshStandardMaterial({
      map: circleTex,
      emissive: meta.accentHex,
      emissiveMap: circleTex,
      emissiveIntensity: 0.14,
      transparent: true,
      roughness: 0.55,
      metalness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const circleMesh = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), circleMat);
    circleMesh.rotation.x = -Math.PI / 2;
    circleMesh.position.set(BOSS_POS.x, 0.025, BOSS_POS.z);
    scene.add(circleMesh);

    const circleInnerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.55, 2.68, 36),
      new THREE.MeshStandardMaterial({
        color: '#d4a853',
        emissive: meta.accentHex,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.55,
      })
    );
    circleInnerRing.rotation.x = -Math.PI / 2;
    circleInnerRing.position.set(BOSS_POS.x, 0.032, BOSS_POS.z);
    scene.add(circleInnerRing);

    const candleBodyMat = new THREE.MeshStandardMaterial({ color: '#d8ccb4', roughness: 0.65 });
    const candleFlameMat = new THREE.MeshStandardMaterial({
      color: '#ffe299',
      emissive: '#ff961a',
      emissiveIntensity: 2.4,
    });
    const flameMeshes: THREE.Mesh[] = [];
    for (let c = 0; c < 6; c++) {
      const ca = (c / 6) * Math.PI * 2 + 0.3;
      const cx = BOSS_POS.x + Math.cos(ca) * 3.72;
      const cz = BOSS_POS.z + Math.sin(ca) * 3.72;
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.34 + (c % 2) * 0.12, 8), candleBodyMat);
      candle.position.set(cx, 0.17, cz);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), candleFlameMat);
      flame.scale.set(0.75, 1.55, 0.75);
      flame.position.set(cx, 0.42 + (c % 2) * 0.12, cz);
      scene.add(candle, flame);
      flameMeshes.push(flame);
    }

    const contactShadowTex = createContactShadowTexture();

    // 5. Articulated Theme Boss
    const bossBuild = buildThemeBoss(sdg, contactShadowTex);
    const bossGroup = bossBuild.bossGroup;
    const bossAuraRing = bossBuild.auraRing;
    scene.add(bossGroup);

    // 6. Five Carved Rune Steles with Desert Root Bases & Luminous Runes
    const steleGroups: {
      group: THREE.Group;
      crystal: THREE.Mesh;
      halo: THREE.Mesh;
      ring: THREE.Mesh;
      crystalMat: THREE.MeshStandardMaterial;
      ringMat: THREE.MeshStandardMaterial;
    }[] = [];
    const disposableTextures: THREE.Texture[] = [skyTex, groundBump, contactShadowTex];

    const stoneMat = new THREE.MeshStandardMaterial({
      color: sdg === 'SDG14' ? '#515e61' : sdg === 'SDG15' ? '#595343' : '#635440',
      roughness: 0.9,
      metalness: 0.05,
    });
    const dripSandMat = new THREE.MeshStandardMaterial({
      color: '#997b54',
      roughness: 0.78,
      metalness: 0.04,
    });
    const coralDecorMat = new THREE.MeshStandardMaterial({ color: '#c45a52', roughness: 0.65 });
    const kelpDecorMat = new THREE.MeshStandardMaterial({ color: '#21544d', roughness: 0.82 });
    const vineDecorMat = new THREE.MeshStandardMaterial({ color: '#33632e', roughness: 0.85 });

    STELE_COORDS.forEach(([sx, sz], idx) => {
      const g = new THREE.Group();
      g.position.set(sx, 0, sz);
      g.lookAt(0, 0, 12);

      // Contact shadow
      const stShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 3.2),
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.65,
        })
      );
      stShadow.rotation.x = -Math.PI / 2;
      stShadow.position.y = 0.02;
      g.add(stShadow);

      // Stepped plinth + melted root tendrils gripping the sand (matching concept art)
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.5, 1.35), stoneMat);
      plinth.position.y = 0.25;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      g.add(plinth);

      for (let r = 0; r < 4; r++) {
        const rx = (r - 1.5) * 0.48;
        const root = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.05, 6), dripSandMat);
        root.position.set(rx, 0.45, r % 2 === 0 ? 0.55 : -0.55);
        root.rotation.x = r % 2 === 0 ? 0.35 : -0.35;
        g.add(root);
      }

      const { map: slabMap, emissiveMap: slabEmissive } = createRuneSlabTextures(idx, maxAniso);
      disposableTextures.push(slabMap, slabEmissive);
      const slabMat = new THREE.MeshStandardMaterial({
        map: slabMap,
        emissive: '#c49849',
        emissiveMap: slabEmissive,
        emissiveIntensity: 0.16,
        roughness: 0.88,
        metalness: 0.06,
      });
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.5, 0.68), slabMat);
      slab.position.y = 2.22;
      slab.castShadow = true;
      slab.receiveShadow = true;
      g.add(slab);

      // Chiseled dark stone side buttress trims & corner plinth candle
      [-0.82, 0.82].forEach((tx) => {
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 0.42), stoneMat);
        trim.position.set(tx, 2.08, 0);
        trim.castShadow = true;
        g.add(trim);
      });
      const stCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.28, 7), candleBodyMat);
      stCandle.position.set(0.88, 0.62, 0.44);
      const stFlame = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), candleFlameMat);
      stFlame.scale.set(0.75, 1.5, 0.75);
      stFlame.position.set(0.88, 0.82, 0.44);
      g.add(stCandle, stFlame);
      flameMeshes.push(stFlame);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.02, 0.85, 4), stoneMat);
      cap.position.y = 4.38;
      cap.rotation.y = Math.PI / 4;
      cap.castShadow = true;
      g.add(cap);

      if (sdg === 'SDG14') {
        const coral = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 5), coralDecorMat);
        coral.position.set(0.68, 0.85, 0.46);
        coral.rotation.z = -0.35;
        const kelp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.45, 0.14), kelpDecorMat);
        kelp.position.set(-0.74, 1.38, 0.36);
        g.add(coral, kelp);
      } else if (sdg === 'SDG15') {
        const vine = new THREE.Mesh(
          new THREE.TorusGeometry(0.85, 0.08, 6, 16, Math.PI * 1.1),
          vineDecorMat
        );
        vine.position.set(0, 2.35, 0.25);
        vine.rotation.z = 0.5;
        const mossPatch = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 8), vineDecorMat);
        mossPatch.scale.set(1.4, 0.5, 1);
        mossPatch.position.set(-0.6, 0.6, 0.5);
        g.add(vine, mossPatch);
      }

      const crystalMat = new THREE.MeshStandardMaterial({
        color: '#d4b068',
        emissive: '#a87c32',
        emissiveIntensity: 0.95,
        roughness: 0.2,
        metalness: 0.45,
      });
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), crystalMat);
      crystal.position.y = 5.15;
      g.add(crystal);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 20), crystalMat);
      halo.position.y = 5.15;
      g.add(halo);

      const ringMat = new THREE.MeshStandardMaterial({
        color: '#cfa655',
        emissive: '#9e762d',
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.42,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.58, 1.84, 32), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      g.add(ring);

      scene.add(g);
      steleGroups.push({ group: g, crystal, halo, ring, crystalMat, ringMat });
    });

    // 7. Two Ancient Bookshelves (Deep Dark Espresso Wood + Melted Wax Drips + Antique Tomes)
    const woodMat = new THREE.MeshStandardMaterial({
      color: sdg === 'SDG14' ? '#1d2d33' : '#2d1c12',
      roughness: 0.84,
      metalness: 0.06,
    });
    const waxMat = new THREE.MeshStandardMaterial({
      color: '#bfb196',
      roughness: 0.56,
      metalness: 0.04,
    });
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffd285',
      emissive: '#d48019',
      emissiveIntensity: 1.2,
      roughness: 0.25,
    });
    const bookColors = ['#69241e', '#1f4452', '#374f2a', '#785b24', '#452b52', '#7a3f1f'];

    BOOKSHELF_COORDS.forEach(([bx, bz, rotY]) => {
      const shelf = new THREE.Group();
      shelf.position.set(bx, 0, bz);
      shelf.rotation.y = rotY;

      const shelfShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 3.6),
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.6,
        })
      );
      shelfShadow.rotation.x = -Math.PI / 2;
      shelfShadow.position.y = 0.02;
      shelf.add(shelfShadow);

      const backBoard = new THREE.Mesh(new THREE.BoxGeometry(3.85, 4.9, 0.26), woodMat);
      backBoard.position.set(0, 2.45, -0.45);
      backBoard.castShadow = true;
      shelf.add(backBoard);

      const cornice = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.34, 1.32), woodMat);
      cornice.position.set(0, 5.02, 0.02);
      cornice.castShadow = true;
      shelf.add(cornice);

      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.9, 1.15), woodMat);
      sideL.position.set(-1.78, 2.45, 0);
      sideL.castShadow = true;
      const sideR = sideL.clone();
      sideR.position.x = 1.78;
      shelf.add(sideL, sideR);

      for (let tier = 0; tier < 4; tier++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.16, 1.08), woodMat);
        plank.position.set(0, 0.4 + tier * 1.25, 0);
        shelf.add(plank);

        for (let b = 0; b < 7; b++) {
          const bColor = bookColors[(tier * 2 + b) % bookColors.length];
          const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.72 + ((b + tier) % 3) * 0.11, 0.66),
            new THREE.MeshStandardMaterial({ color: bColor, roughness: 0.68 })
          );
          book.position.set(-1.32 + b * 0.43, 0.85 + tier * 1.25, 0.06);
          if ((b + tier) % 5 === 0) book.rotation.z = 0.14;
          shelf.add(book);
        }
      }

      // Surreal dripping wax / melted sand cascades spilling down shelves (from 命運預言畫面風格示意圖.jpeg!)
      const dripLocations: [number, number, number, number][] = [
        [-1.55, 4.75, 0.56, 1.25],
        [1.48, 3.55, 0.56, 1.45],
        [-0.45, 2.75, 0.54, 0.95],
        [1.72, 1.9, 0.52, 1.1],
      ];
      dripLocations.forEach(([dx, dy, dz, len]) => {
        const drip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.04, len, 7), waxMat);
        drip.position.set(dx, dy - len * 0.5, dz);
        shelf.add(drip);
      });

      // Warm brass-framed lantern + stacked parchment scrolls on top cornice
      const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 6), woodMat);
      lanternCap.position.set(1.55, 5.6, 0.32);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.38, 8), lanternGlowMat);
      lantern.position.set(1.55, 5.36, 0.32);
      const scrollRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), waxMat);
      scrollRoll.rotation.z = Math.PI / 2;
      scrollRoll.rotation.y = 0.35;
      scrollRoll.position.set(0.45, 5.26, 0.22);
      const shelfCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.32, 7), candleBodyMat);
      shelfCandle.position.set(-1.35, 5.32, 0.38);
      const shelfFlame = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), candleFlameMat);
      shelfFlame.scale.set(0.75, 1.55, 0.75);
      shelfFlame.position.set(-1.35, 5.56, 0.38);
      shelf.add(lanternCap, lantern, scrollRoll, shelfCandle, shelfFlame);
      flameMeshes.push(shelfFlame);

      if (sdg === 'SDG14') {
        const topCoral = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.95, 5), coralDecorMat);
        topCoral.position.set(-1.05, 5.55, 0);
        const topKelp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.5, 0.15), kelpDecorMat);
        topKelp.position.set(-1.45, 4.4, 0.45);
        shelf.add(topCoral, topKelp);
      } else if (sdg === 'SDG15') {
        const topMoss = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), vineDecorMat);
        topMoss.scale.set(2.2, 0.45, 1.2);
        topMoss.position.set(-0.35, 5.25, 0.1);
        const hangVine = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 1.8, 6), vineDecorMat);
        hangVine.position.set(-1.55, 3.8, 0.52);
        shelf.add(topMoss, hangVine);
      }

      const bookGlowRing = new THREE.Mesh(
        new THREE.RingGeometry(2.3, 2.54, 32),
        new THREE.MeshStandardMaterial({
          color: '#c49645',
          emissive: '#946c26',
          emissiveIntensity: 0.34,
          transparent: true,
          opacity: 0.32,
        })
      );
      bookGlowRing.rotation.x = -Math.PI / 2;
      bookGlowRing.position.y = 0.04;
      shelf.add(bookGlowRing);

      scene.add(shelf);
    });

    // 8. Surreal Floating Sky Relics Suspended on Thin Sky Threads (matching Concept Art!)
    const floatingProps: { mesh: THREE.Object3D; baseY: number; speed: number; phase: number }[] = [];
    const propWoodMat = new THREE.MeshStandardMaterial({ color: '#4d321c', roughness: 0.78 });
    const propBrassMat = new THREE.MeshStandardMaterial({
      color: '#b88f42',
      roughness: 0.32,
      metalness: 0.85,
    });
    const propGlassMat = new THREE.MeshStandardMaterial({
      color: '#8cc4cf',
      transparent: true,
      opacity: 0.52,
      roughness: 0.16,
    });
    const propBoneMat = new THREE.MeshStandardMaterial({ color: '#cfc4ad', roughness: 0.65 });
    const propRedMat = new THREE.MeshStandardMaterial({
      color: '#a82c20',
      emissive: '#70130a',
      emissiveIntensity: 0.35,
    });
    const stringMat = new THREE.MeshBasicMaterial({
      color: '#2b241c',
      transparent: true,
      opacity: 0.58,
    });
    const clothBannerMat = new THREE.MeshStandardMaterial({
      color: '#7d4a2b',
      roughness: 0.9,
      side: THREE.DoubleSide,
    });

    for (let i = 0; i < 10; i++) {
      const itemGroup = new THREE.Group();
      const angle = -2.45 + (i / 9) * 1.75;
      const radius = 13.5 + (i % 3) * 4.2;
      const baseY = 9.2 + (i % 4) * 1.5;
      itemGroup.position.set(
        Math.cos(angle) * radius * 0.94,
        baseY,
        Math.sin(angle) * radius * 0.65 - 6
      );

      // Thin vertical suspension cord stretching high into the sky!
      const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 24, 4), stringMat);
      thread.position.y = 12.2;
      itemGroup.add(thread);

      if (i === 0 || i === 9) {
        // Tattered hanging desert banner (directly from top-left of concept art!)
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 6), propWoodMat);
        rod.rotation.z = Math.PI / 2;
        rod.position.y = 0.8;
        const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.1, 4, 4), clothBannerMat);
        cloth.position.y = -0.25;
        itemGroup.add(rod, cloth);
      } else if (sdg === 'SDG7') {
        if (i % 3 === 0) {
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.84, 0.24, 16), propBrassMat);
          rim.rotation.x = Math.PI / 2;
          const face = new THREE.Mesh(new THREE.CircleGeometry(0.74, 16), propBoneMat);
          face.position.z = 0.13;
          const needle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.04), propRedMat);
          needle.position.set(0.1, 0.1, 0.16);
          needle.rotation.z = -0.6;
          itemGroup.add(rim, face, needle);
        } else if (i % 3 === 1) {
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.58, 12, 12), propGlassMat);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.38, 10), propBrassMat);
          cap.position.y = 0.62;
          itemGroup.add(bulb, cap);
        } else {
          const box = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.05, 1.05), propWoodMat);
          const ajarDrawer = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.36, 0.85), propWoodMat);
          ajarDrawer.position.set(0, -0.15, 0.45);
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), propBrassMat);
          knob.position.set(0, -0.15, 0.92);
          itemGroup.add(box, ajarDrawer, knob);
        }
      } else if (sdg === 'SDG13') {
        if (i % 3 === 0) {
          const board = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.9, 0.12), propBoneMat);
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 8), propRedMat);
          tube.position.z = 0.09;
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), propRedMat);
          bulb.position.set(0, -0.78, 0.1);
          itemGroup.add(board, tube, bulb);
        } else if (i % 3 === 1) {
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.24, 16), propBrassMat);
          rim.rotation.x = Math.PI / 2;
          const dial = new THREE.Mesh(new THREE.CircleGeometry(0.72, 16), propBoneMat);
          dial.position.z = 0.13;
          itemGroup.add(rim, dial);
        } else {
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.82, 0.2, 16), propBrassMat);
          rim.rotation.x = Math.PI / 2;
          rim.scale.set(0.85, 1.32, 1);
          const face = new THREE.Mesh(new THREE.CircleGeometry(0.76, 16), propBoneMat);
          face.position.z = 0.11;
          face.scale.set(0.85, 1.32, 1);
          itemGroup.add(rim, face);
        }
      } else if (sdg === 'SDG14') {
        if (i % 3 === 0) {
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.3, 12), propGlassMat);
          const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.42, 10), propGlassMat);
          neck.position.y = 0.84;
          const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.85, 8), propBoneMat);
          scroll.rotation.z = 0.25;
          itemGroup.add(body, neck, scroll);
        } else if (i % 3 === 1) {
          const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.85, 8), propBoneMat);
          spine.rotation.z = Math.PI / 2;
          itemGroup.add(spine);
          for (let r = -2; r <= 2; r++) {
            const rib = new THREE.Mesh(
              new THREE.TorusGeometry(0.28 - Math.abs(r) * 0.04, 0.04, 6, 10, Math.PI),
              propBoneMat
            );
            rib.position.x = r * 0.25;
            rib.rotation.y = Math.PI / 2;
            itemGroup.add(rib);
          }
          const skull = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.48, 6), propBoneMat);
          skull.rotation.z = -Math.PI / 2;
          skull.position.x = 1.05;
          itemGroup.add(skull);
        } else {
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.82, 0.2, 16), propBrassMat);
          rim.rotation.x = Math.PI / 2;
          const face = new THREE.Mesh(new THREE.CircleGeometry(0.75, 16), propBoneMat);
          face.position.z = 0.11;
          itemGroup.add(rim, face);
        }
      } else {
        if (i % 3 === 0) {
          const topPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.12, 12), propWoodMat);
          topPlate.position.y = 0.72;
          const botPlate = topPlate.clone();
          botPlate.position.y = -0.72;
          const glassTop = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 10), propGlassMat);
          glassTop.rotation.x = Math.PI;
          glassTop.position.y = 0.35;
          const glassBot = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 10), propGlassMat);
          glassBot.position.y = -0.35;
          itemGroup.add(topPlate, botPlate, glassTop, glassBot);
        } else if (i % 3 === 1) {
          const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 1.05), propWoodMat);
          const moss = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), vineDecorMat);
          moss.scale.set(1.5, 0.45, 1.1);
          moss.position.y = 0.55;
          itemGroup.add(box, moss);
        } else {
          const mainBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 2.0, 8), propWoodMat);
          mainBranch.rotation.z = Math.PI / 3;
          const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.95, 6), propWoodMat);
          twig.position.set(0.25, 0.35, 0);
          twig.rotation.z = -0.35;
          itemGroup.add(mainBranch, twig);
        }
      }

      scene.add(itemGroup);
      floatingProps.push({
        mesh: itemGroup,
        baseY,
        speed: 0.75 + (i % 3) * 0.25,
        phase: i * 1.15,
      });
    }

    // 9. Ambient Sunlit Desert Dust Motes (Points)
    const moteCount = 120;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 48;
      motePositions[i * 3 + 1] = 0.5 + Math.random() * 11;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 48;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#ecd098',
      size: 0.11,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Secondary Theme-Colored Glowing Embers / Sea Bubbles / Forest Fireflies
    const themeSparkCount = 48;
    const themeSparkPos = new Float32Array(themeSparkCount * 3);
    for (let i = 0; i < themeSparkCount; i++) {
      themeSparkPos[i * 3] = (Math.random() - 0.5) * 34;
      themeSparkPos[i * 3 + 1] = 0.6 + Math.random() * 8.5;
      themeSparkPos[i * 3 + 2] = (Math.random() - 0.5) * 34 - 2;
    }
    const themeSparkGeo = new THREE.BufferGeometry();
    themeSparkGeo.setAttribute('position', new THREE.BufferAttribute(themeSparkPos, 3));
    const themeSparkMat = new THREE.PointsMaterial({
      color: meta.accentHex,
      size: 0.18,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const themeSparks = new THREE.Points(themeSparkGeo, themeSparkMat);
    scene.add(themeSparks);

    // 10. Articulated Dynamic Player Guardian
    const playerRig = buildPlayerGuardian(contactShadowTex);
    const playerGroup = playerRig.playerGroup;
    scene.add(playerGroup);

    // Dual-layer golden slash shockwave for high-impact attacks
    const slashWave = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.11, 8, 28, Math.PI * 0.95),
      new THREE.MeshStandardMaterial({
        color: '#fff1b0',
        emissive: '#f2b844',
        emissiveIntensity: 2.4,
        transparent: true,
        opacity: 0,
      })
    );
    slashWave.rotation.x = Math.PI / 2;
    scene.add(slashWave);

    // Footstep dust puffs pool (zero-alloc reuse)
    interface DustPuff {
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      life: number;
    }
    const dustPuffs: DustPuff[] = [];
    const dustGeo = new THREE.SphereGeometry(0.24, 6, 6);
    let stepDustCooldown = 0;

    interface Projectile {
      mesh: THREE.Mesh;
      vel: THREE.Vector3;
      life: number;
    }
    interface ImpactBurst {
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      life: number;
    }
    const projectiles: Projectile[] = [];
    const impactBursts: ImpactBurst[] = [];
    const projGeo = new THREE.SphereGeometry(0.42, 10, 10);
    const projMat = new THREE.MeshStandardMaterial({
      color: bossBuild.projectileColor,
      emissive: bossBuild.projectileEmissive,
      emissiveIntensity: 2.3,
    });
    const burstGeo = new THREE.SphereGeometry(0.6, 10, 10);

    const spawnObstacleImpact = (x: number, y: number, z: number) => {
      const mat = new THREE.MeshStandardMaterial({
        color: '#ffe29a',
        emissive: '#f2b844',
        emissiveIntensity: 1.8,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(burstGeo, mat);
      mesh.position.set(x, y, z);
      scene.add(mesh);
      impactBursts.push({ mesh, mat, life: 0.32 });
    };

    const spawnParryBurst = (x: number, y: number, z: number) => {
      const mat = new THREE.MeshStandardMaterial({
        color: '#fff6cc',
        emissive: '#ffd24d',
        emissiveIntensity: 2.8,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(burstGeo, mat);
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(1.35);
      scene.add(mesh);
      impactBursts.push({ mesh, mat, life: 0.32 });
    };

    const warnRingMat = new THREE.MeshStandardMaterial({
      color: '#ff4824',
      emissive: '#ff2200',
      emissiveIntensity: 1.5,
      transparent: true,
      opacity: 0,
    });
    const warnRing = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.15, 32), warnRingMat);
    warnRing.rotation.x = -Math.PI / 2;
    warnRing.position.y = 0.05;
    scene.add(warnRing);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const onBlur = () => {
      keysRef.current = {};
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
      if (bloomPass) bloomPass.resolution.set(w, h);
    };
    window.addEventListener('resize', onResize);

    const timer = new THREE.Timer();
    timer.connect(document);
    let bossAttackTimer = 2.6;
    let slashTimer = 0;
    let invulnTimer = 0;
    let telegraphTimer = 0;
    let telegraphParried = false;
    const telegraphTarget = new THREE.Vector3();
    let frameId = 0;
    let lastNearbyKey = '';
    let victoryProgress = 0;

    const deflectProjectilesInRadius = (reach: number): number => {
      let deflected = 0;
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        const d = Math.hypot(
          p.mesh.position.x - playerGroup.position.x,
          p.mesh.position.z - playerGroup.position.z
        );
        if (d <= reach) {
          spawnParryBurst(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z);
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
          deflected++;
        }
      }
      return deflected;
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = (timestamp?: number) => {
      timer.update(timestamp);
      const rawDt = timer.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = timer.getElapsed();

      // Floating suspended sky props sway softly like pendulums
      floatingProps.forEach((fp) => {
        fp.mesh.position.y = fp.baseY + Math.sin(elapsed * fp.speed + fp.phase) * 0.45;
        fp.mesh.rotation.y += dt * 0.32;
        fp.mesh.rotation.z = Math.sin(elapsed * 0.75 + fp.phase) * 0.14;
      });

      // Drift ambient desert motes & theme sparks + flicker candles
      const posAttr = moteGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        let py = posAttr.getY(i) + dt * 0.32;
        if (py > 11.5) py = 0.5;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

      const sparkAttr = themeSparkGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < themeSparkCount; i++) {
        let sy = sparkAttr.getY(i) + dt * 0.52;
        if (sy > 9.5) sy = 0.6;
        sparkAttr.setY(i, sy);
        sparkAttr.setX(i, sparkAttr.getX(i) + Math.sin(elapsed * 1.6 + i) * dt * 0.25);
      }
      sparkAttr.needsUpdate = true;

      flameMeshes.forEach((fm, idx) => {
        fm.scale.y = 1.45 + Math.sin(elapsed * 9.5 + idx * 1.7) * 0.28;
      });

      circleMesh.rotation.z += dt * 0.25;
      circleInnerRing.rotation.z -= dt * 0.42;
      bossAuraRing.rotation.z -= dt * (0.85 + (telegraphTimer > 0 ? 1.8 : 0));

      if (victoryAnimRef.current) {
        victoryProgress = Math.min(1, victoryProgress + dt * 0.9);
      }

      const bossCharge = telegraphTimer > 0 ? 1 - telegraphTimer / 1.25 : 0;
      const bossRecoil = Math.min(1, bossHitFlashRef.current);
      bossBuild.animate(elapsed, dt, {
        playerPos: playerGroup.position,
        attackCharge: bossCharge,
        hitRecoil: bossRecoil,
        victoryCollapse: victoryProgress,
      });

      // Update Steles (emerald glow on completion)
      steleGroups.forEach((st, idx) => {
        st.crystal.position.y = 5.15 + Math.sin(elapsed * 2.4 + idx) * 0.18;
        st.crystal.rotation.y += dt * 1.45;
        st.halo.position.y = st.crystal.position.y;
        st.halo.rotation.x = Math.PI / 2 + Math.sin(elapsed * 1.8 + idx) * 0.25;
        st.halo.rotation.z += dt * 1.1;
        if (solvedRef.current[idx]) {
          st.crystalMat.color.set('#7ef08a');
          st.crystalMat.emissive.set('#2eb843');
          st.crystalMat.emissiveIntensity = 2.2;
          st.ringMat.color.set('#7ef08a');
          st.ringMat.emissive.set('#2eb843');
          st.ringMat.opacity = 0.8;
        }
      });

      // Update dust puffs & obstacle impact bursts
      for (let i = dustPuffs.length - 1; i >= 0; i--) {
        const d = dustPuffs[i];
        d.life -= dt;
        const p = 1 - Math.max(0, d.life / 0.38);
        d.mesh.position.y += dt * 0.9;
        d.mesh.scale.setScalar(1 + p * 1.2);
        d.mat.opacity = Math.max(0, (1 - p) * 0.42);
        if (d.life <= 0) {
          scene.remove(d.mesh);
          d.mat.dispose();
          dustPuffs.splice(i, 1);
        }
      }

      for (let i = impactBursts.length - 1; i >= 0; i--) {
        const b = impactBursts[i];
        b.life -= dt;
        const progress = 1 - Math.max(0, b.life / 0.32);
        b.mesh.scale.setScalar(1 + progress * 1.6);
        b.mat.opacity = Math.max(0, (1 - progress) * 0.85);
        if (b.life <= 0) {
          scene.remove(b.mesh);
          b.mat.dispose();
          impactBursts.splice(i, 1);
        }
      }

      let isMoving = false;
      let moveX = 0;
      let moveZ = 0;

      if (!pausedRef.current && !finishedRef.current) {
        if (invulnTimer > 0) invulnTimer -= dt;
        if (playerHitTriggerRef.current) {
          playerHitTriggerRef.current = false;
          playerRig.triggerHit();
        }

        let mx = virtualDirRef.current.x;
        let mz = virtualDirRef.current.z;
        if (keysRef.current['KeyW'] || keysRef.current['ArrowUp']) mz -= 1;
        if (keysRef.current['KeyS'] || keysRef.current['ArrowDown']) mz += 1;
        if (keysRef.current['KeyA'] || keysRef.current['ArrowLeft']) mx -= 1;
        if (keysRef.current['KeyD'] || keysRef.current['ArrowRight']) mx += 1;

        _moveVec.set(mx, 0, mz);
        if (_moveVec.lengthSq() > 0.01) {
          _moveVec.normalize();
          isMoving = true;
          moveX = _moveVec.x;
          moveZ = _moveVec.z;

          const speed = 8.6;
          playerGroup.position.x += _moveVec.x * speed * dt;
          playerGroup.position.z += _moveVec.z * speed * dt;

          // Keep arena radius wide enough (24.0) so players can walk and hide behind the bookshelves (~16.7 ± 2.5)
          const arenaMaxRadius = 24.0;
          const rad = Math.hypot(playerGroup.position.x, playerGroup.position.z);
          if (rad > arenaMaxRadius) {
            playerGroup.position.x *= arenaMaxRadius / rad;
            playerGroup.position.z *= arenaMaxRadius / rad;
          }

          _diff.copy(playerGroup.position).sub(BOSS_POS);
          _diff.y = 0;
          const bossDist = _diff.length();
          if (bossDist < 2.65 && bossDist > 0.001) {
            _diff.normalize().multiplyScalar(2.65);
            playerGroup.position.x = BOSS_POS.x + _diff.x;
            playerGroup.position.z = BOSS_POS.z + _diff.z;
          }

          for (let o = 0; o < ARENA_OBSTACLES.length; o++) {
            const obs = ARENA_OBSTACLES[o];
            const ox = playerGroup.position.x - obs.x;
            const oz = playerGroup.position.z - obs.z;
            const dist = Math.hypot(ox, oz);
            const minSep = obs.radius + 0.35;
            if (dist < minSep && dist > 0.001) {
              playerGroup.position.x = obs.x + (ox / dist) * minSep;
              playerGroup.position.z = obs.z + (oz / dist) * minSep;
            }
          }

          // Footstep sand puffs
          stepDustCooldown -= dt;
          if (stepDustCooldown <= 0) {
            stepDustCooldown = 0.14;
            const dMat = new THREE.MeshBasicMaterial({
              color: '#dfc092',
              transparent: true,
              opacity: 0.42,
              depthWrite: false,
            });
            const dMesh = new THREE.Mesh(dustGeo, dMat);
            dMesh.position.set(
              playerGroup.position.x - _moveVec.x * 0.35,
              0.18,
              playerGroup.position.z - _moveVec.z * 0.35
            );
            scene.add(dMesh);
            dustPuffs.push({ mesh: dMesh, mat: dMat, life: 0.38 });
          }
        }

        // Player Attack Choreography & Attack-Parry Deflection
        if (attackTriggerRef.current) {
          attackTriggerRef.current = false;
          slashTimer = 0.44;
          playerRig.triggerSlash();
          slashWave.position.set(playerGroup.position.x, 1.15, playerGroup.position.z);
          slashWave.rotation.z = -playerGroup.rotation.y;

          const deflectedOnCast = deflectProjectilesInRadius(4.2);
          let shockwaveParriedOnCast = false;
          if (telegraphTimer > 0 && !telegraphParried) {
            const distToWarn = Math.hypot(
              playerGroup.position.x - telegraphTarget.x,
              playerGroup.position.z - telegraphTarget.z
            );
            if (distToWarn <= 3.4) {
              telegraphParried = true;
              warnRingMat.opacity = 0;
              spawnParryBurst(telegraphTarget.x, 0.9, telegraphTarget.z);
              shockwaveParriedOnCast = true;
            }
          }

          const distToBoss = Math.hypot(
            playerGroup.position.x - BOSS_POS.x,
            playerGroup.position.z - BOSS_POS.z
          );
          if (distToBoss <= 7.8) {
            bossHitFlashRef.current = 0.55;
            cameraShakeRef.current = 0.22;
            soundEngine.playBossHit();
            if (deflectedOnCast > 0 || shockwaveParriedOnCast) {
              soundEngine.playParryBlock();
            }
            grantHintFromBossHit();
          } else if (shockwaveParriedOnCast) {
            soundEngine.playParryBlock();
            cameraShakeRef.current = 0.18;
            setBannerNotice('神聖斬擊成功抵擋並震散了魔王的暗影衝擊波！');
          } else if (deflectedOnCast > 0) {
            soundEngine.playParryBlock();
            cameraShakeRef.current = 0.16;
            setBannerNotice(`神聖斬擊成功抵擋了 ${deflectedOnCast} 發大魔王的攻擊！`);
          } else {
            setBannerNotice('揮出了淨化光波！可抵擋來襲攻擊，或靠近大魔王揮斬奪取提示。');
          }
        }

        if (slashTimer > 0) {
          slashTimer -= dt;
          slashWave.position.set(playerGroup.position.x, 1.15, playerGroup.position.z);
          (slashWave.material as THREE.MeshStandardMaterial).opacity = Math.max(0, slashTimer * 2.4);
          const s = 1 + (0.44 - slashTimer) * 4.6;
          slashWave.scale.set(s, s, 1);

          const activeReach = Math.max(3.6, 2.2 + (0.44 - slashTimer) * 6.5);
          const deflectedMidSwing = deflectProjectilesInRadius(activeReach);
          if (deflectedMidSwing > 0) {
            soundEngine.playParryBlock();
            cameraShakeRef.current = Math.max(cameraShakeRef.current, 0.16);
            setBannerNotice('神聖斬擊成功抵擋了大魔王的攻擊！');
          }
        } else {
          (slashWave.material as THREE.MeshStandardMaterial).opacity = 0;
        }

        // Boss Hit Flash
        for (let m = 0; m < bossBuild.hitMaterials.length; m++) {
          const hMat = bossBuild.hitMaterials[m];
          if (bossHitFlashRef.current > 0) {
            hMat.emissive.set('#d4a853');
            hMat.emissiveIntensity = bossHitFlashRef.current * 2.2;
          } else {
            hMat.emissive.set('#000000');
            hMat.emissiveIntensity = 0;
          }
        }
        if (bossHitFlashRef.current > 0) {
          bossHitFlashRef.current = Math.max(0, bossHitFlashRef.current - dt);
        }

        // Boss Attack Logic (blocked by Steles, Bookshelves, or Player's Slash Parry)
        bossAttackTimer -= dt;
        if (bossAttackTimer <= 0) {
          bossAttackTimer = 3.2;
          _projDir.subVectors(playerGroup.position, BOSS_POS).setY(0).normalize();
          [-0.2, 0, 0.2].forEach((offsetAngle) => {
            const d = _projDir.clone().applyAxisAngle(_upAxis, offsetAngle);
            const orb = new THREE.Mesh(projGeo, projMat);
            orb.position.set(BOSS_POS.x, 1.45, BOSS_POS.z);
            scene.add(orb);
            projectiles.push({ mesh: orb, vel: d.multiplyScalar(7.8), life: 3.4 });
          });

          telegraphTimer = 1.25;
          telegraphParried = false;
          telegraphTarget.copy(playerGroup.position);
          warnRing.position.set(telegraphTarget.x, 0.06, telegraphTarget.z);
        }

        if (telegraphTimer > 0) {
          telegraphTimer -= dt;
          if (telegraphParried) {
            warnRingMat.opacity = 0;
          } else {
            warnRingMat.opacity = 0.72;
            const pulse = 0.8 + (1.25 - telegraphTimer) * 0.35;
            warnRing.scale.set(pulse, pulse, 1);
          }
          if (telegraphTimer <= 0) {
            warnRingMat.opacity = 0;
            if (!telegraphParried) {
              const d = Math.hypot(
                playerGroup.position.x - telegraphTarget.x,
                playerGroup.position.z - telegraphTarget.z
              );
              const blockingObs = ARENA_OBSTACLES.find((obs) =>
                segmentIntersectsCircleXZ(
                  BOSS_POS.x,
                  BOSS_POS.z,
                  playerGroup.position.x,
                  playerGroup.position.z,
                  obs.x,
                  obs.z,
                  obs.radius
                )
              );
              if (blockingObs) {
                spawnObstacleImpact(blockingObs.x, 1.5, blockingObs.z);
                setBannerNotice(`${blockingObs.label}替你擋下了大魔王的暗影衝擊！`);
              } else if (slashTimer > 0 && d < 3.4) {
                spawnParryBurst(telegraphTarget.x, 0.9, telegraphTarget.z);
                soundEngine.playParryBlock();
                cameraShakeRef.current = Math.max(cameraShakeRef.current, 0.16);
                setBannerNotice('光刃格擋成功！抵擋了魔王的暗影衝擊波！');
              } else if (d < 2.2 && invulnTimer <= 0) {
                invulnTimer = 1.1;
                applyPlayerDamage(20, '被魔王暗影衝擊波擊中！扣除 20 滴血。');
              }
            }
          }
        }

        // Projectiles update & obstacle blocking
        for (let i = projectiles.length - 1; i >= 0; i--) {
          const p = projectiles[i];
          p.life -= dt;
          p.mesh.position.addScaledVector(p.vel, dt);

          let blockedByObstacle = false;
          for (let o = 0; o < ARENA_OBSTACLES.length; o++) {
            const obs = ARENA_OBSTACLES[o];
            const obsDist = Math.hypot(p.mesh.position.x - obs.x, p.mesh.position.z - obs.z);
            if (obsDist <= obs.radius + 0.35) {
              spawnObstacleImpact(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z);
              scene.remove(p.mesh);
              projectiles.splice(i, 1);
              blockedByObstacle = true;
              break;
            }
          }
          if (blockedByObstacle) continue;

          const hitDist = Math.hypot(
            p.mesh.position.x - playerGroup.position.x,
            p.mesh.position.z - playerGroup.position.z
          );
          if (hitDist < 1.05 && invulnTimer <= 0) {
            invulnTimer = 1.1;
            applyPlayerDamage(20, `遭到 ${mod.demonKingName} 攻擊命中！扣除 20 滴血。`);
            scene.remove(p.mesh);
            projectiles.splice(i, 1);
            continue;
          }
          if (p.life <= 0) {
            scene.remove(p.mesh);
            projectiles.splice(i, 1);
          }
        }

        // Proximity detection (Steles, Bookshelves ONLY for Codex, Boss)
        let foundNearby: { type: 'stele' | 'bookshelf' | 'boss'; index?: number; label: string } | null = null;
        let foundKey = '';

        for (let i = 0; i < STELE_COORDS.length; i++) {
          if (solvedRef.current[i]) continue;
          const [sx, sz] = STELE_COORDS[i];
          const d = Math.hypot(playerGroup.position.x - sx, playerGroup.position.z - sz);
          if (d < 3.4) {
            foundNearby = {
              type: 'stele',
              index: i,
              label: `[W] 開啟「${mod.steles[i].steleTitle}」回答問題`,
            };
            foundKey = `stele-${i}`;
            break;
          }
        }

        if (!foundNearby) {
          for (let i = 0; i < BOOKSHELF_COORDS.length; i++) {
            const [bx, bz] = BOOKSHELF_COORDS[i];
            const d = Math.hypot(playerGroup.position.x - bx, playerGroup.position.z - bz);
            if (d < 3.85) {
              foundNearby = {
                type: 'bookshelf',
                index: i,
                label: '[E] 翻閱此座古老書櫃中的典籍文章',
              };
              foundKey = `book-${i}`;
              break;
            }
          }
        }

        if (!foundNearby) {
          const bossDist = Math.hypot(
            playerGroup.position.x - BOSS_POS.x,
            playerGroup.position.z - BOSS_POS.z
          );
          if (bossDist <= 7.8) {
            foundNearby = {
              type: 'boss',
              label: '[Space] 攻擊大魔王！可獲得未解立碑提示',
            };
            foundKey = 'boss';
          }
        }

        if (foundKey !== lastNearbyKey) {
          lastNearbyKey = foundKey;
          setNearbyPrompt(foundNearby);
        }
      }

      playerRig.updateMotion({
        dt,
        elapsed,
        moveX,
        moveZ,
        isMoving,
        invulnTimer,
      });

      // Dynamic Follow Camera + subtle Sprint FOV widening + Shake
      const targetFov = isMoving ? 57.5 : 54;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, dt);
        camera.updateProjectionMatrix();
      }

      if (cameraShakeRef.current > 0) cameraShakeRef.current = Math.max(0, cameraShakeRef.current - dt * 1.9);
      const shakeX = (Math.random() - 0.5) * cameraShakeRef.current;
      const shakeY = (Math.random() - 0.5) * cameraShakeRef.current;

      _camTarget.set(
        playerGroup.position.x * 0.72 + shakeX,
        8.4 + shakeY,
        playerGroup.position.z + 10.6
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTarget.x, 6.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTarget.y, 6.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTarget.z, 6.5, dt);

      _camLookTarget.set(playerGroup.position.x * 0.5, 2.2, playerGroup.position.z - 6.8);
      camera.lookAt(_camLookTarget);

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      groundTex.dispose();
      circleTex.dispose();
      disposableTextures.forEach((t) => t.dispose());
      envTex.dispose();
      composer?.dispose();
      renderer.dispose();
      timer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [applyPlayerDamage, grantHintFromBossHit, meta.accentHex, mod.demonKingName, mod.steles, sdg]);

  // Action & Quiz Keyboard Shortcuts (`Space` Attack/Parry, `W` Open Stele, `1-4` Answer, `E` Close & Go Next)
  useEffect(() => {
    const onActionKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (activeSteleIndex !== null) {
        if (e.code === 'KeyE' || e.code === 'Escape') {
          e.preventDefault();
          setActiveSteleIndex(null);
          return;
        }
        const digitMap: Record<string, number> = {
          Digit1: 0,
          Numpad1: 0,
          Digit2: 1,
          Numpad2: 1,
          Digit3: 2,
          Numpad3: 2,
          Digit4: 3,
          Numpad4: 3,
        };
        const mapped = digitMap[e.code] ?? (e.key >= '1' && e.key <= '4' ? Number(e.key) - 1 : -1);
        if (mapped >= 0 && mapped <= 3) {
          e.preventDefault();
          handleAnswerStele(mapped);
        }
        return;
      }

      if (bookshelfOpen) {
        if (e.code === 'KeyE' || e.code === 'Escape') {
          e.preventDefault();
          setBookshelfOpen(false);
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleTriggerAttack();
      } else if (e.code === 'KeyW') {
        if (!e.repeat && nearbyPrompt?.type === 'stele') {
          e.preventDefault();
          handleOpenNearby();
        }
      } else if (e.code === 'KeyE') {
        if (!e.repeat && nearbyPrompt?.type === 'bookshelf') {
          e.preventDefault();
          handleOpenNearby();
        }
      }
    };
    window.addEventListener('keydown', onActionKey);
    return () => window.removeEventListener('keydown', onActionKey);
  }, [activeSteleIndex, bookshelfOpen, handleAnswerStele, handleOpenNearby, handleTriggerAttack, nearbyPrompt]);

  const solvedCount = solvedSteles.filter(Boolean).length;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#1b2421] select-none">
      {/* Isolated WebGL Canvas Container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Hurt Red Screen Vignette */}
      {hurtFlash && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 border-8 border-[#e54848]/75 bg-[#d92626]/20"
        />
      )}

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0b1614]/95 p-6 text-center text-[#f3eee3]">
          <div>
            <h2 className="font-display text-2xl font-bold">3D 渲染暫時中斷</h2>
            <p className="mt-2 text-sm text-[#cfc7b8]">正在恢復 WebGL 戰場畫面，請稍候。</p>
          </div>
        </div>
      )}

      {/* Top HUD (No backdrop-blur over WebGL; NO direct Codex button — must visit Bookshelf) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
        <div className="pointer-events-auto rounded-xl border border-[#d4a853]/40 bg-[#0d1917]/92 px-4 py-3 text-xs text-[#f3eee3] shadow-xl">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 font-semibold text-[#f08080]">
              <Heart className="h-4 w-4 fill-[#e54848] text-[#e54848]" />
              <span className="font-mono-num text-sm">{hp} / 100</span>
            </div>
            <div className="h-2.5 w-32 overflow-hidden rounded-full bg-[#241818]">
              <div
                className="h-full rounded-full bg-[#e54848] transition-all duration-200"
                style={{ width: `${hp}%` }}
              />
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <span className="text-[#cbb992]">命運立碑：</span>
            <div className="flex items-center gap-1.5">
              {solvedSteles.map((done, idx) => (
                <span
                  key={idx}
                  className={`flex h-5 w-5 items-center justify-center rounded font-mono-num text-[11px] font-bold ${
                    done
                      ? 'bg-[#4e9c58] text-white'
                      : unlockedHints[idx]
                      ? 'border border-[#f2d07d] bg-[#362c16] text-[#f2d07d]'
                      : 'border border-[#f3eee3]/20 bg-[#172622] text-[#9b968a]'
                  }`}
                >
                  {done ? '✓' : idx + 1}
                </span>
              ))}
            </div>
            <span className="font-mono-num text-[#f2d07d]">{solvedCount}/5</span>
          </div>
        </div>

        <div className="pointer-events-none hidden max-w-md rounded-xl border border-[#d4a853]/30 bg-[#0d1917]/90 px-4 py-2.5 text-center text-xs leading-relaxed text-[#f2e8d4] shadow-lg lg:block">
          {bannerNotice}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? '開啟音效' : '靜音'}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#f3eee3]/15 bg-[#0d1917]/92 text-[#f3eee3] hover:border-[#d4a853]/50"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Bottom Action & Control Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 p-4 sm:p-5">
        {/* Touch / Mobile D-Pad */}
        <div className="pointer-events-auto grid grid-cols-3 gap-1.5 rounded-2xl border border-[#f3eee3]/12 bg-[#0d1917]/88 p-2 md:hidden">
          <div />
          <button
            type="button"
            aria-label="向前移動"
            onPointerDown={() => (virtualDirRef.current.z = -1)}
            onPointerUp={() => (virtualDirRef.current.z = 0)}
            onPointerLeave={() => (virtualDirRef.current.z = 0)}
            className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#19302b] text-xs font-bold text-[#f3eee3]"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            aria-label="向左移動"
            onPointerDown={() => (virtualDirRef.current.x = -1)}
            onPointerUp={() => (virtualDirRef.current.x = 0)}
            onPointerLeave={() => (virtualDirRef.current.x = 0)}
            className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#19302b] text-xs font-bold text-[#f3eee3]"
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="向後移動"
            onPointerDown={() => (virtualDirRef.current.z = 1)}
            onPointerUp={() => (virtualDirRef.current.z = 0)}
            onPointerLeave={() => (virtualDirRef.current.z = 0)}
            className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#19302b] text-xs font-bold text-[#f3eee3]"
          >
            ▼
          </button>
          <button
            type="button"
            aria-label="向右移動"
            onPointerDown={() => (virtualDirRef.current.x = 1)}
            onPointerUp={() => (virtualDirRef.current.x = 0)}
            onPointerLeave={() => (virtualDirRef.current.x = 0)}
            className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#19302b] text-xs font-bold text-[#f3eee3]"
          >
            ▶
          </button>
        </div>

        {/* Desktop Hint & Contextual Proximity Prompt */}
        <div className="pointer-events-none mx-auto hidden flex-col items-center gap-2 md:flex">
          {nearbyPrompt && (
            <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-[#d4a853]/70 bg-[#11231f]/95 px-5 py-2.5 text-sm font-semibold text-[#f7e2a8] shadow-2xl">
              <Sparkles className="h-4 w-4 text-[#d4a853]" />
              <span>{nearbyPrompt.label}</span>
              {nearbyPrompt.type !== 'boss' && (
                <button
                  type="button"
                  onClick={handleOpenNearby}
                  className="rounded-lg bg-[#d4a853] px-3 py-1 text-xs font-bold text-[#111a17]"
                >
                  開啟
                </button>
              )}
            </div>
          )}
          <div className="rounded-lg border border-[#f3eee3]/10 bg-[#0d1917]/88 px-4 py-1.5 text-xs text-[#cbb992]">
            方向鍵 / WASD 移動 · Space 揮斬可抵擋魔王攻擊並奪取提示 · 靠近立碑按 W 開啟 (1-4 作答 / E 關閉) · 書櫃按 E
          </div>
        </div>

        {/* Action Buttons (Right) */}
        <div className="pointer-events-auto flex items-center gap-2">
          {nearbyPrompt && nearbyPrompt.type !== 'boss' && (
            <button
              type="button"
              onClick={handleOpenNearby}
              className="min-h-[48px] rounded-xl bg-[#4e9c58] px-4 py-2.5 text-xs font-semibold text-white shadow-lg md:hidden"
            >
              {nearbyPrompt.type === 'bookshelf' ? '翻閱書櫃典籍' : '開啟命運立碑'}
            </button>
          )}
          <button
            type="button"
            disabled={attackCooldown > 0}
            onClick={handleTriggerAttack}
            className={`flex min-h-[48px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold shadow-lg transition-colors ${
              attackCooldown > 0
                ? 'border border-[#f3eee3]/15 bg-[#152420]/90 text-[#9c988b]'
                : 'bg-[#d4a853] text-[#111a17] hover:bg-[#e2b969]'
            }`}
          >
            <Swords className="h-4 w-4" />
            <span>{attackCooldown > 0 ? `冷卻 ${attackCooldown}s` : '攻擊 / 抵擋 (Space)'}</span>
          </button>
        </div>
      </div>

      {/* Stele Question Modal */}
      {activeSteleIndex !== null && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-2xl border border-[#d4a853]/50 bg-[#11221e] p-6 text-[#f3eee3] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-[#d4a853]">
                  SDG {meta.number} · {mod.steles[activeSteleIndex].steleTitle}
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold leading-snug text-[#f7f2e7]">
                  {mod.steles[activeSteleIndex].question}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSteleIndex(null)}
                aria-label="暫時關閉立碑"
                className="rounded-lg p-1.5 text-[#b5ae9f] hover:bg-[#1a332d] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {unlockedHints[activeSteleIndex] ? (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#d4a853]/45 bg-[#242012] p-3.5 text-xs leading-relaxed text-[#f7e2a8]">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#f2d07d]" />
                <span>{mod.steles[activeSteleIndex].hint}</span>
              </div>
            ) : (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#0c1916] px-3.5 py-2.5 text-xs text-[#9c988b]">
                <ShieldAlert className="h-4 w-4 text-[#d4a853]" />
                <span>尚未獲得此碑線索：關閉後靠近並攻擊大魔王即可解鎖提示！</span>
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              {mod.steles[activeSteleIndex].options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={solvedSteles[activeSteleIndex]}
                  onClick={() => handleAnswerStele(idx)}
                  className="flex min-h-[50px] w-full items-start gap-3 rounded-xl border border-[#f3eee3]/15 bg-[#172d28] p-3.5 text-left text-sm transition-colors hover:border-[#d4a853] hover:bg-[#203b34]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#d4a853]/45 font-mono-num text-xs text-[#d4a853]">
                    {idx + 1}
                  </span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-[#a8a193]">
              <span>快捷鍵：按 1 ~ 4 直接回答 · 按 E 關閉並前往下一座立碑</span>
            </div>

            {steleFeedback && (
              <div
                className={`mt-4 rounded-xl border p-3.5 text-xs leading-relaxed ${
                  steleFeedback.isCorrect
                    ? 'border-[#6ca664] bg-[#183320] text-[#daf5d7]'
                    : 'border-[#e54848] bg-[#361818] text-[#fddbdb]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {steleFeedback.isCorrect && <CheckCircle2 className="h-4 w-4 text-[#6ca664]" />}
                  <span>{steleFeedback.message}</span>
                </div>
                {steleFeedback.isCorrect && solvedCount < 5 && (
                  <button
                    type="button"
                    onClick={() => setActiveSteleIndex(null)}
                    className="mt-3 rounded-lg bg-[#6ca664] px-4 py-1.5 text-xs font-semibold text-[#0d170f]"
                  >
                    關閉並前往下一座立碑 (E)
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bookshelf Article Modal (Opened ONLY when standing at a 3D Bookshelf) */}
      {bookshelfOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#d4a853]/50 bg-[#11221e] text-[#f3eee3] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#f3eee3]/10 px-6 py-4">
              <div>
                <div className="text-xs text-[#d4a853]">戰場書櫃典籍回顧</div>
                <h2 className="font-display text-2xl font-bold text-[#f7f2e7]">
                  {mod.articleTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBookshelfOpen(false)}
                aria-label="關閉書櫃"
                className="rounded-lg p-1.5 text-[#b5ae9f] hover:bg-[#1a332d] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {mod.articleSections.map((sec, idx) => (
                <div key={idx} className="rounded-xl bg-[#0b1614] p-4">
                  <h3 className="font-display text-lg font-semibold text-[#f2d07d]">
                    {sec.heading}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#e6dfd1]">{sec.body}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-[#f3eee3]/10 px-6 py-3.5">
              <div>
                {mod.sourceNewsUrl && (
                  <a
                    href={mod.sourceNewsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f2d07d] hover:underline"
                  >
                    <span>查看環境資訊中心原新聞</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setBookshelfOpen(false)}
                className="min-h-[42px] rounded-xl bg-[#d4a853] px-5 py-2 text-xs font-semibold text-[#111a17]"
              >
                返回 3D 戰場
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
