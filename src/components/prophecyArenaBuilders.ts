import * as THREE from 'three';
import { SdgCode } from '../data/tarotData';

export const STELE_COORDS: [number, number][] = [
  [-6.8, 5.2],
  [-8.2, -3.5],
  [0, -9.8],
  [8.2, -3.5],
  [6.8, 5.2],
];

export const BOOKSHELF_COORDS: [number, number, number][] = [
  [-13.2, -10.2, 0.48],
  [13.2, -10.2, -0.48],
];

export const BOSS_POS = new THREE.Vector3(0, 0, -2.0);
export const PLAYER_SPAWN = new THREE.Vector3(0, 0, 14.0);

export interface ArenaObstacle {
  x: number;
  z: number;
  radius: number;
  label: string;
}

export const ARENA_OBSTACLES: ArenaObstacle[] = [
  ...STELE_COORDS.map(([x, z]) => ({ x, z, radius: 1.38, label: '命運立碑' })),
  ...BOOKSHELF_COORDS.map(([x, z]) => ({ x, z, radius: 2.15, label: '古老書櫃' })),
];

export function createSkyDomeTexture(sdg: SdgCode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Surreal dusty-teal to amber-dusk horizon matching concept art (not overly bright)
  const palette: Record<SdgCode, { top: string; mid: string; horizon: string; sun: string }> = {
    SDG7: { top: '#3c6e75', mid: '#7ea5a1', horizon: '#cfa674', sun: '#ffe8bd' },
    SDG13: { top: '#355c69', mid: '#739596', horizon: '#c89a6a', sun: '#ffe1ae' },
    SDG14: { top: '#2f6573', mid: '#6e9da1', horizon: '#c4ab82', sun: '#ffefcb' },
    SDG15: { top: '#3c6b66', mid: '#7aa094', horizon: '#cda572', sun: '#ffe7b8' },
  };
  const p = palette[sdg];

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, p.top);
  grad.addColorStop(0.42, p.mid);
  grad.addColorStop(0.68, p.horizon);
  grad.addColorStop(1, '#694423');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Low golden horizon backlight directly behind Boss (-Z corresponds to u = 0.75 => x = 768)
  const sunX = 768;
  const sunY = 312;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 185);
  sunGlow.addColorStop(0, p.sun);
  sunGlow.addColorStop(0.32, 'rgba(242, 198, 134, 0.44)');
  sunGlow.addColorStop(1, 'rgba(242, 198, 134, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 1024, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createCrackedDesertTextures(
  maxAnisotropy: number,
  accentHex: string
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 1024;
  colorCanvas.height = 1024;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 1024;
  bumpCanvas.height = 1024;
  const bctx = bumpCanvas.getContext('2d')!;

  // Rich toasted desert ochre base (prevents over-bright chalky floor)
  ctx.fillStyle = '#96673b';
  ctx.fillRect(0, 0, 1024, 1024);

  bctx.fillStyle = '#a8a8a8';
  bctx.fillRect(0, 0, 1024, 1024);

  // Soft wind-blown sand dunes & dark umber tonal variation
  for (let i = 0; i < 650; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 1024;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * 1024;
    const r = 10 + (i % 7) * 8;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(112, 68, 30, 0.18)' : 'rgba(176, 128, 76, 0.13)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = i % 2 === 0 ? 'rgba(195,195,195,0.14)' : 'rgba(135,135,135,0.14)';
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  // Deep polygonal cracked-earth desert fissures
  ctx.strokeStyle = 'rgba(32, 18, 8, 0.72)';
  ctx.lineCap = 'round';
  bctx.strokeStyle = 'rgba(22, 22, 22, 0.78)';
  bctx.lineCap = 'round';

  for (let i = 0; i < 110; i++) {
    let x = (i * 173) % 1024;
    let y = (i * 317) % 1024;
    const w = 1.8 + (i % 3) * 0.9;
    ctx.lineWidth = w;
    bctx.lineWidth = w + 1.3;
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(x, y);
    bctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += Math.sin(i * 3.1 + s * 1.9) * 58;
      y += Math.cos(i * 2.3 + s * 2.7) * 58;
      ctx.lineTo(x, y);
      bctx.lineTo(x, y);
    }
    ctx.stroke();
    bctx.stroke();
  }

  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.03;
  ctx.fillRect(0, 0, 1024, 1024);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 9);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(9, 9);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createRuneSlabTextures(
  index: number,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 512;
  const ctx = colorCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = 256;
  emCanvas.height = 512;
  const ectx = emCanvas.getContext('2d')!;

  // Weathered desert sandstone face
  ctx.fillStyle = '#6d5a42';
  ctx.fillRect(0, 0, 256, 512);

  // Subtle sandstone grain & weathering cracks
  for (let i = 0; i < 160; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(38, 28, 18, 0.22)' : 'rgba(155, 132, 98, 0.14)';
    ctx.fillRect(x, y, 8 + (i % 14), 3);
  }

  ctx.strokeStyle = '#36291b';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 232, 488);
  ctx.strokeStyle = '#94784f';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 212, 468);

  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 256, 512);

  const drawGlyphs = (c: CanvasRenderingContext2D, color: string, width: number, offset = 0) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.beginPath();
    // Outer sun/moon seal
    c.arc(128 + offset, 112 + offset, 42, 0, Math.PI * 2);
    c.arc(128 + offset, 112 + offset, 24, 0, Math.PI * 2);
    // Vertical spine
    c.moveTo(128 + offset, 56 + offset);
    c.lineTo(128 + offset, 442 + offset);
    // Crossbars & unique stele rune geometry
    c.moveTo(72 + offset, 195 + offset);
    c.lineTo(184 + offset, 195 + offset);
    c.moveTo(88 + offset, 248 + index * 5 + offset);
    c.lineTo(168 + offset, 248 + index * 5 + offset);
    c.moveTo(78 + offset, 315 + offset);
    c.lineTo(128 + offset, 275 + offset);
    c.lineTo(178 + offset, 315 + offset);
    c.moveTo(86 + offset, 378 + offset);
    c.lineTo(128 + offset, 430 + offset);
    c.lineTo(170 + offset, 378 + offset);
    c.stroke();

    // Small sacred rune nodes
    c.fillStyle = color;
    [68, 188].forEach((nx) => {
      c.beginPath();
      c.arc(nx + offset, 112 + offset, 5, 0, Math.PI * 2);
      c.fill();
    });
  };

  // Deep chiseled shadow + antique gold inlay
  drawGlyphs(ctx, '#2b1f13', 7, 1.5);
  drawGlyphs(ctx, '#ad8745', 3.5, 0);
  drawGlyphs(ectx, '#9c7532', 3, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.anisotropy = maxAnisotropy;

  return { map, emissiveMap };
}

export function createMagicCircleTexture(
  maxAnisotropy: number,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);
  const bg = ctx.createRadialGradient(256, 256, 40, 256, 256, 244);
  bg.addColorStop(0, 'rgba(3, 5, 8, 0.98)');
  bg.addColorStop(0.86, 'rgba(7, 10, 14, 0.95)');
  bg.addColorStop(1, 'rgba(7, 10, 14, 0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(256, 256, 244, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(208, 168, 92, 0.72)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(256, 256, 228, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(256, 256, 204, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = 0.78;
  ctx.strokeStyle = '#c49b4e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(256, 256, 174, 0, Math.PI * 2);
  ctx.stroke();

  // Five-point star inside obsidian magic circle
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const x = 256 + Math.cos(angle) * 172;
    const y = 256 + Math.sin(angle) * 172;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Outer arcane tick marks
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 208, 256 + Math.sin(a) * 208);
    ctx.lineTo(256 + Math.cos(a) * 224, 256 + Math.sin(a) * 224);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(20, 12, 6, 0.58)');
  grad.addColorStop(0.6, 'rgba(20, 12, 6, 0.24)');
  grad.addColorStop(1, 'rgba(20, 12, 6, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface PlayerRig {
  playerGroup: THREE.Group;
  updateMotion: (params: {
    dt: number;
    elapsed: number;
    moveX: number;
    moveZ: number;
    isMoving: boolean;
    invulnTimer: number;
  }) => void;
  triggerSlash: () => void;
  triggerHit: () => void;
}

export function buildPlayerGuardian(shadowTex: THREE.CanvasTexture): PlayerRig {
  const playerGroup = new THREE.Group();
  playerGroup.position.copy(PLAYER_SPAWN);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.1),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  playerGroup.add(shadowPlane);

  const tunicMat = new THREE.MeshStandardMaterial({
    color: '#194d40',
    roughness: 0.68,
    metalness: 0.12,
  });
  const cloakMat = new THREE.MeshStandardMaterial({
    color: '#12382f',
    roughness: 0.78,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const armorGoldMat = new THREE.MeshStandardMaterial({
    color: '#e6be6a',
    roughness: 0.24,
    metalness: 0.88,
  });
  const darkLeatherMat = new THREE.MeshStandardMaterial({
    color: '#3a2a1d',
    roughness: 0.72,
    metalness: 0.15,
  });
  const bladeGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff1b8',
    emissive: '#f2b844',
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });

  const bodyTiltGroup = new THREE.Group();
  playerGroup.add(bodyTiltGroup);

  // Legs (hinged at hip height y = 0.78)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.78, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.42, 8), tunicMat);
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.34), darkLeatherMat);
    boot.position.set(0, -0.58, 0.05);
    boot.castShadow = true;
    legPivot.add(thigh, boot);
    return legPivot;
  };
  const leftLegPivot = makeLeg(-0.2);
  const rightLegPivot = makeLeg(0.2);
  bodyTiltGroup.add(leftLegPivot, rightLegPivot);

  // Torso (waist-to-shoulder at y = 0.82)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.82;
  bodyTiltGroup.add(torsoPivot);

  const tunicSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 0.56, 10), tunicMat);
  tunicSkirt.position.y = 0.12;
  tunicSkirt.castShadow = true;
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.68, 10), tunicMat);
  chest.position.y = 0.56;
  chest.castShadow = true;
  const breastplate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.42), armorGoldMat);
  breastplate.position.set(0, 0.62, 0.04);
  breastplate.castShadow = true;
  const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), bladeGlowMat);
  coreGem.position.set(0, 0.65, 0.27);
  torsoPivot.add(tunicSkirt, chest, breastplate, coreGem);

  // Pauldrons
  [-1, 1].forEach((side) => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), armorGoldMat);
    pauldron.scale.set(1.15, 0.72, 1.0);
    pauldron.position.set(side * 0.44, 0.86, 0);
    pauldron.castShadow = true;
    torsoPivot.add(pauldron);
  });

  // Flowing Cloak attached at upper back
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.88, -0.22);
  const capeGeo = new THREE.PlaneGeometry(0.84, 1.32, 4, 6);
  capeGeo.translate(0, -0.66, 0);
  const capeMesh = new THREE.Mesh(capeGeo, cloakMat);
  capeMesh.castShadow = true;
  const capeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.04), armorGoldMat);
  capeTrim.position.set(0, -1.28, -0.01);
  capePivot.add(capeMesh, capeTrim);
  torsoPivot.add(capePivot);

  // Head + Halo Crown
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.04, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), darkLeatherMat);
  head.position.y = 0.18;
  head.castShadow = true;
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.42, 8), tunicMat);
  hood.position.set(0, 0.34, -0.04);
  hood.rotation.x = -0.18;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.14), bladeGlowMat);
  visor.position.set(0, 0.18, 0.24);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.038, 8, 18), bladeGlowMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 0.46;
  headPivot.add(head, hood, visor, crown);
  torsoPivot.add(headPivot);

  // Left Arm (with small sacred buckler)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.46, 0.82, 0);
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.56, 8), tunicMat);
  leftArm.position.y = -0.26;
  const buckler = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.07, 10), armorGoldMat);
  buckler.rotation.z = Math.PI / 2;
  buckler.position.set(-0.1, -0.42, 0.12);
  leftArmPivot.add(leftArm, buckler);
  torsoPivot.add(leftArmPivot);

  // Right Arm (holding Radiant Sun Halberd / Blade-Staff)
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.46, 0.82, 0.04);
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.56, 8), tunicMat);
  rightArm.position.y = -0.26;
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.04, -0.45, 0.12);
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.038, 1.75, 8), armorGoldMat);
  staff.rotation.x = Math.PI / 2;
  staff.position.z = 0.48;
  const blade = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), bladeGlowMat);
  blade.scale.set(0.55, 0.35, 2.2);
  blade.position.z = 1.45;
  const guardRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 14), armorGoldMat);
  guardRing.position.z = 1.15;
  weaponPivot.add(staff, blade, guardRing);
  rightArmPivot.add(rightArm, weaponPivot);
  torsoPivot.add(rightArmPivot);

  let facingAngle = Math.PI;
  let slashAnim = 0;
  let hitRecoil = 0;
  let stridePhase = 0;
  let smoothSpeed = 0;

  return {
    playerGroup,
    triggerSlash: () => {
      slashAnim = 0.36;
    },
    triggerHit: () => {
      hitRecoil = 0.35;
    },
    updateMotion: ({ dt, elapsed, moveX, moveZ, isMoving, invulnTimer }) => {
      const targetSpeed = isMoving ? 1 : 0;
      smoothSpeed = THREE.MathUtils.damp(smoothSpeed, targetSpeed, 12, dt);

      // Smooth angular turning (Shortest-angle damping)
      if (isMoving) {
        const targetAngle = Math.atan2(moveX, moveZ);
        let diff = targetAngle - facingAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const nextAngle = facingAngle + diff * (1 - Math.exp(-16 * dt));
        // Subtle turn banking
        bodyTiltGroup.rotation.z = THREE.MathUtils.damp(
          bodyTiltGroup.rotation.z,
          THREE.MathUtils.clamp(-diff * 0.38, -0.28, 0.28),
          10,
          dt
        );
        facingAngle = nextAngle;
        playerGroup.rotation.y = facingAngle;
        stridePhase += dt * 13.5;
      } else {
        bodyTiltGroup.rotation.z = THREE.MathUtils.damp(bodyTiltGroup.rotation.z, 0, 10, dt);
      }

      // Dynamic stride & idle breathing
      const legSwing = Math.sin(stridePhase) * 0.78 * smoothSpeed;
      leftLegPivot.rotation.x = legSwing;
      rightLegPivot.rotation.x = -legSwing;

      const strideLift = Math.abs(Math.sin(stridePhase)) * 0.18 * smoothSpeed;
      const idleBreath = Math.sin(elapsed * 3.1) * 0.03 * (1 - smoothSpeed);
      bodyTiltGroup.position.y = strideLift + idleBreath;

      // Forward sprint pitch + hit recoil
      if (hitRecoil > 0) hitRecoil = Math.max(0, hitRecoil - dt);
      const hitPitch = hitRecoil > 0 ? -Math.sin((hitRecoil / 0.35) * Math.PI) * 0.42 : 0;
      bodyTiltGroup.rotation.x = THREE.MathUtils.damp(
        bodyTiltGroup.rotation.x,
        smoothSpeed * 0.24 + hitPitch,
        14,
        dt
      );

      // Flowing cape streams back cleanly when sprinting
      capePivot.rotation.x =
        0.14 + smoothSpeed * 0.56 + Math.sin(elapsed * (3.2 + smoothSpeed * 7.5)) * (0.06 + smoothSpeed * 0.14);

      // Left arm counter-swing
      leftArmPivot.rotation.x = -legSwing * 0.75 - 0.15;

      // Right arm & torso cleave choreography
      if (slashAnim > 0) {
        slashAnim = Math.max(0, slashAnim - dt);
        const progress = 1 - slashAnim / 0.36;
        // Windup (0..0.2) -> fast cleave (0.2..0.75) -> follow-through
        const cleave =
          progress < 0.2
            ? -0.9 * (progress / 0.2)
            : -0.9 + Math.sin(((progress - 0.2) / 0.8) * Math.PI * 0.65) * 2.55;
        torsoPivot.rotation.y = cleave * 0.48;
        rightArmPivot.rotation.x = -Math.PI * 0.42;
        rightArmPivot.rotation.y = cleave * 0.95;
        weaponPivot.rotation.x = 0.25;
      } else {
        torsoPivot.rotation.y = THREE.MathUtils.damp(
          torsoPivot.rotation.y,
          Math.sin(stridePhase) * 0.12 * smoothSpeed,
          12,
          dt
        );
        rightArmPivot.rotation.x = THREE.MathUtils.damp(
          rightArmPivot.rotation.x,
          legSwing * 0.65 - 0.22,
          12,
          dt
        );
        rightArmPivot.rotation.y = THREE.MathUtils.damp(rightArmPivot.rotation.y, 0, 12, dt);
        weaponPivot.rotation.x = THREE.MathUtils.damp(weaponPivot.rotation.x, 0, 12, dt);
      }

      // Crown & blink feedback during invulnerability frames
      crown.rotation.z += dt * 1.5;
      if (invulnTimer > 0) {
        const blink = Math.sin(elapsed * 28) > 0 ? 1 : 0.4;
        tunicMat.emissive.set('#a82020');
        tunicMat.emissiveIntensity = blink * 0.7;
      } else {
        tunicMat.emissive.set('#000000');
        tunicMat.emissiveIntensity = 0;
      }
    },
  };
}

export interface BossBuildResult {
  bossGroup: THREE.Group;
  hitMaterials: THREE.MeshStandardMaterial[];
  auraRing: THREE.Mesh;
  projectileColor: string;
  projectileEmissive: string;
  animate: (
    elapsed: number,
    dt: number,
    state: {
      playerPos: THREE.Vector3;
      attackCharge: number; // 0..1 while boss is charging attack
      hitRecoil: number; // 0..1 when boss takes damage
      victoryCollapse: number; // 0..1 when boss is defeated
    }
  ) => void;
}

export function buildThemeBoss(sdg: SdgCode, shadowTex: THREE.CanvasTexture): BossBuildResult {
  const bossGroup = new THREE.Group();
  bossGroup.position.copy(BOSS_POS);
  const hitMaterials: THREE.MeshStandardMaterial[] = [];

  // Ground contact shadow under Boss
  const bossContact = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 4.8),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.74,
    })
  );
  bossContact.rotation.x = -Math.PI / 2;
  bossContact.position.y = 0.03;
  bossGroup.add(bossContact);

  // Articulated body container so hit recoil, lean, and hovering move cleanly above ground
  const bodyRoot = new THREE.Group();
  bossGroup.add(bodyRoot);

  // =========================================================================
  // SDG 7: 過載與黑煙魔君 (Coal Furnace + Rust Oil Drums + Broken Wind Turbines + Solar Core + Orbiting Gauges)
  // =========================================================================
  if (sdg === 'SDG7') {
    const coalIronMat = new THREE.MeshStandardMaterial({ color: '#24232a', roughness: 0.44, metalness: 0.78 });
    const charredClothMat = new THREE.MeshStandardMaterial({ color: '#1b1d24', roughness: 0.88, metalness: 0.12 });
    const rustBarrelMat = new THREE.MeshStandardMaterial({ color: '#8f431d', roughness: 0.62, metalness: 0.48 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d9a84a', roughness: 0.22, metalness: 0.9 });
    const bladeWhiteMat = new THREE.MeshStandardMaterial({ color: '#e4e9ed', roughness: 0.38, metalness: 0.22 });
    const solarCoreMat = new THREE.MeshStandardMaterial({
      color: '#ffe078',
      emissive: '#ff961a',
      emissiveIntensity: 2.7,
      roughness: 0.14,
    });
    const cableMat = new THREE.MeshStandardMaterial({ color: '#15171d', roughness: 0.72, metalness: 0.2 });
    const dialFaceMat = new THREE.MeshStandardMaterial({ color: '#efe5cf', roughness: 0.55, metalness: 0.05 });
    const bulbGlassMat = new THREE.MeshStandardMaterial({
      color: '#ffd98a',
      emissive: '#ff9422',
      emissiveIntensity: 1.1,
      transparent: true,
      opacity: 0.72,
      roughness: 0.15,
    });
    const smokeMat = new THREE.MeshStandardMaterial({
      color: '#2a2930',
      transparent: true,
      opacity: 0.62,
      roughness: 0.96,
    });
    hitMaterials.push(coalIronMat, rustBarrelMat, charredClothMat);

    // Sculpted boiler-robe skirt + 8 segmented iron tasset plates
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.54, 2.05, 12), charredClothMat);
    skirt.position.y = 1.04;
    skirt.castShadow = true;
    bodyRoot.add(skirt);

    const tassetPlates: THREE.Mesh[] = [];
    for (let t = 0; t < 8; t++) {
      const ang = (t / 8) * Math.PI * 2;
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 1.28, 0.12),
        t % 2 === 0 ? coalIronMat : rustBarrelMat
      );
      plate.position.set(Math.sin(ang) * 1.24, 1.15, Math.cos(ang) * 1.24);
      plate.rotation.y = ang;
      plate.rotation.x = -0.18;
      plate.castShadow = true;
      bodyRoot.add(plate);
      tassetPlates.push(plate);
    }

    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 2.0;
    bodyRoot.add(torsoPivot);

    // Beveled furnace chest armor
    const chestShape = new THREE.Shape();
    chestShape.moveTo(-0.88, 0);
    chestShape.lineTo(0.88, 0);
    chestShape.lineTo(1.12, 1.38);
    chestShape.lineTo(0.55, 1.66);
    chestShape.lineTo(-0.55, 1.66);
    chestShape.lineTo(-1.12, 1.38);
    chestShape.closePath();
    const chestGeo = new THREE.ExtrudeGeometry(chestShape, {
      depth: 1.05,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 2,
    });
    chestGeo.center();
    const torso = new THREE.Mesh(chestGeo, coalIronMat);
    torso.position.y = 0.85;
    torso.castShadow = true;
    torsoPivot.add(torso);

    // Glowing furnace grate ribs at abdomen
    for (let r = 0; r < 3; r++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.12), solarCoreMat);
      rib.position.set(0, 0.18 + r * 0.16, 0.62);
      torsoPivot.add(rib);
    }

    // Intricate Solar Reactor Core + Spinning Brass Gear Bezel
    const coreRingGroup = new THREE.Group();
    coreRingGroup.position.set(0, 0.94, 0.66);
    const coreBezel = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.08, 10, 24), brassMat);
    coreRingGroup.add(coreBezel);
    for (let g = 0; g < 10; g++) {
      const ga = (g / 10) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.12), brassMat);
      tooth.position.set(Math.cos(ga) * 0.56, Math.sin(ga) * 0.56, 0);
      tooth.rotation.z = ga;
      coreRingGroup.add(tooth);
    }
    const coreGlow = new THREE.Mesh(new THREE.IcosahedronGeometry(0.39, 1), solarCoreMat);
    coreGlow.position.set(0, 0.94, 0.63);
    torsoPivot.add(coreRingGroup, coreGlow);

    // Dual Rust Oil Drums with Yellow Hazard Collar Bands + Exhaust Pipes on Back
    const hazardGoldMat = new THREE.MeshStandardMaterial({ color: '#f2b729', roughness: 0.4, metalness: 0.35 });
    [-0.48, 0.48].forEach((bx, bi) => {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.52, 14), rustBarrelMat);
      barrel.position.set(bx, 1.05, -0.78);
      barrel.rotation.z = bi === 0 ? 0.14 : -0.14;
      barrel.castShadow = true;
      torsoPivot.add(barrel);

      const hazardBand = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.24, 14), hazardGoldMat);
      hazardBand.position.set(bx, 1.05, -0.78);
      hazardBand.rotation.z = bi === 0 ? 0.14 : -0.14;
      torsoPivot.add(hazardBand);

      const band = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 6, 16), brassMat);
      band.rotation.x = Math.PI / 2;
      band.position.set(bx, 1.38, -0.78);
      torsoPivot.add(band);

      // Steam feed pipe arching over shoulder
      const pipeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx, 1.65, -0.76),
        new THREE.Vector3(bx * 0.9, 1.85, -0.35),
        new THREE.Vector3(bx * 0.65, 1.48, 0.1),
      ]);
      torsoPivot.add(new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 10, 0.06, 6, false), brassMat));
    });

    // Coiled industrial power cables around waist & back
    const cableCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-1.05, 0.12, 0.55),
        new THREE.Vector3(0, -0.12, 0.84),
        new THREE.Vector3(1.05, 0.2, 0.52),
        new THREE.Vector3(0.95, 0.55, -0.75),
        new THREE.Vector3(-0.95, 0.35, -0.75),
      ],
      true
    );
    torsoPivot.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 32, 0.085, 8, true), cableMat));

    // Sculpted Tapered Airfoil Wind Turbine Shoulder Pauldrons (with spinning broken rotors)
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.08, 0);
    bladeShape.lineTo(0.08, 0);
    bladeShape.lineTo(0.14, 0.72);
    bladeShape.lineTo(0.04, 1.55);
    bladeShape.lineTo(-0.07, 1.42);
    bladeShape.lineTo(-0.12, 0.6);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 });

    const turbineRotors: THREE.Group[] = [];
    [-1, 1].forEach((side) => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.56, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), coalIronMat);
      pauldron.position.set(side * 1.18, 1.44, 0);
      pauldron.rotation.z = side * -0.4;
      pauldron.castShadow = true;
      torsoPivot.add(pauldron);

      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(side * 1.42, 1.62, -0.22);
      rotorGroup.rotation.y = side * 0.25;
      const hub = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 10), brassMat);
      hub.rotation.x = Math.PI / 2;
      rotorGroup.add(hub);

      for (let b = 0; b < 3; b++) {
        const bPivot = new THREE.Group();
        bPivot.rotation.z = (b / 3) * Math.PI * 2 + 0.35;
        const bMesh = new THREE.Mesh(bladeGeo, bladeWhiteMat);
        if (b === 1) bMesh.scale.y = 0.62; // snapped/broken wind blade silhouette
        bPivot.add(bMesh);
        rotorGroup.add(bPivot);
      }
      torsoPivot.add(rotorGroup);
      turbineRotors.push(rotorGroup);
    });

    // Furnace Helmet Head + Slotted Visor + Brass Chimney Crown
    const headPivot = new THREE.Group();
    headPivot.position.y = 1.96;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.82, 10), coalIronMat);
    const visorBar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.16), brassMat);
    visorBar.position.set(0, 0.04, 0.44);
    const hatRim = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.12, 14), brassMat);
    hatRim.position.y = 0.36;
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.86, 10), coalIronMat);
    chimney.position.y = 0.82;
    const chimneyRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 6, 16), rustBarrelMat);
    chimneyRing.rotation.x = Math.PI / 2;
    chimneyRing.position.y = 1.22;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), solarCoreMat);
    eyeL.position.set(-0.17, 0.04, 0.49);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.17;
    headPivot.add(head, visorBar, hatRim, chimney, chimneyRing, eyeL, eyeR);
    torsoPivot.add(headPivot);

    const puffs: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24 + i * 0.06, 8, 8), smokeMat);
      puff.position.set(0.05 * i, 1.35 + i * 0.45, -0.08 * i);
      headPivot.add(puff);
      puffs.push(puff);
    }

    // Sun-Flare Staff Arm
    const staffArmPivot = new THREE.Group();
    staffArmPivot.position.set(-1.38, 1.35, 0.32);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 4.4, 8), coalIronMat);
    shaft.position.y = -0.35;
    const sunOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 1), solarCoreMat);
    sunOrb.position.y = 2.02;
    const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 8, 18), brassMat);
    sunRing.position.y = 2.02;
    for (let sp = 0; sp < 8; sp++) {
      const sa = (sp / 8) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 4), brassMat);
      spike.position.set(Math.cos(sa) * 0.66, 2.02 + Math.sin(sa) * 0.66, 0);
      spike.rotation.z = sa - Math.PI / 2;
      staffArmPivot.add(spike);
    }
    staffArmPivot.add(shaft, sunOrb, sunRing);
    torsoPivot.add(staffArmPivot);

    // Mechanical 3-Claw Gauntlet Off-Arm
    const offArmPivot = new THREE.Group();
    offArmPivot.position.set(1.32, 1.25, 0.25);
    const offForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 1.15, 8), coalIronMat);
    offForearm.position.y = -0.48;
    offArmPivot.add(offForearm);
    [-0.14, 0, 0.14].forEach((cx) => {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.42, 5), brassMat);
      claw.position.set(cx, -1.2, 0.08);
      claw.rotation.x = Math.PI + 0.25;
      offArmPivot.add(claw);
    });
    torsoPivot.add(offArmPivot);

    // Orbiting Melted Brass Pressure Gauges (with animated needles) & Glowing Filament Lightbulbs
    const orbitRelics = new THREE.Group();
    const gaugeNeedles: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const relic = new THREE.Group();
      const ang = (i / 4) * Math.PI * 2;
      relic.position.set(Math.cos(ang) * 2.3, 2.55 + (i % 2) * 0.72, Math.sin(ang) * 2.3);
      if (i % 2 === 0) {
        const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.31, 0.14, 12), brassMat);
        bezel.rotation.x = Math.PI / 2;
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.27, 12), dialFaceMat);
        face.position.z = 0.08;
        const needle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.03), rustBarrelMat);
        needle.position.set(0, 0.04, 0.1);
        gaugeNeedles.push(needle);
        relic.add(bezel, face, needle);
      } else {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 10), bulbGlassMat);
        const filament = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), solarCoreMat);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.2, 8), brassMat);
        cap.position.y = 0.28;
        relic.add(bulb, filament, cap);
      }
      orbitRelics.add(relic);
    }
    bodyRoot.add(orbitRelics);

    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.06, 8, 36),
      new THREE.MeshStandardMaterial({ color: '#ff961a', emissive: '#ff6a00', emissiveIntensity: 1.55 })
    );
    auraRing.rotation.x = Math.PI / 2;
    auraRing.position.y = 0.25;
    bossGroup.add(auraRing);

    return {
      bossGroup,
      hitMaterials,
      auraRing,
      projectileColor: '#ff7b24',
      projectileEmissive: '#e03e00',
      animate: (elapsed, dt, state) => {
        const trackYaw = THREE.MathUtils.clamp(
          Math.atan2(state.playerPos.x - BOSS_POS.x, state.playerPos.z - BOSS_POS.z) * 0.45,
          -0.65,
          0.65
        );
        bodyRoot.rotation.y = THREE.MathUtils.damp(bodyRoot.rotation.y, trackYaw * 0.55, 5, dt);
        headPivot.rotation.y = THREE.MathUtils.damp(headPivot.rotation.y, trackYaw * 0.55, 8, dt);

        bodyRoot.position.y = Math.sin(elapsed * 2.2) * 0.16 + state.attackCharge * 0.35 + state.victoryCollapse * 3.5;
        bodyRoot.rotation.x = state.attackCharge * 0.18 - state.hitRecoil * 0.32;
        bodyRoot.rotation.z = state.hitRecoil * Math.sin(elapsed * 40) * 0.12;
        if (state.victoryCollapse > 0) {
          bodyRoot.rotation.y += dt * 8 * state.victoryCollapse;
          bodyRoot.scale.setScalar(Math.max(0.05, 1 - state.victoryCollapse * 0.85));
        }

        staffArmPivot.rotation.x = -0.18 - state.attackCharge * 0.72 + Math.sin(elapsed * 2.4) * 0.08;
        offArmPivot.rotation.x = -0.15 - state.attackCharge * 0.45 - Math.sin(elapsed * 2.4) * 0.1;

        coreGlow.scale.setScalar(1 + Math.sin(elapsed * 4.5) * 0.09 + state.attackCharge * 0.32);
        coreRingGroup.rotation.z -= dt * (0.9 + state.attackCharge * 3.0);
        sunRing.rotation.z += dt * (1.4 + state.attackCharge * 4.0);
        turbineRotors.forEach((r, ri) => {
          r.rotation.z += dt * (ri === 0 ? 1.8 : -1.3) * (1 + state.attackCharge * 2.5);
        });
        orbitRelics.rotation.y += dt * 0.65;
        gaugeNeedles.forEach((n, ni) => {
          n.rotation.z = Math.sin(elapsed * 5.2 + ni * 1.4) * (0.85 + state.attackCharge * 0.9);
        });
        tassetPlates.forEach((p, idx) => {
          p.rotation.x = -0.18 + Math.sin(elapsed * 2.5 + idx) * 0.05;
        });
        puffs.forEach((p, idx) => {
          const cycle = (elapsed * 0.65 + idx * 0.25) % 1;
          p.position.y = 1.3 + cycle * 1.85;
          p.position.x = Math.sin(elapsed * 1.8 + idx) * 0.24;
          p.scale.setScalar(0.75 + cycle * 0.9);
        });
      },
    };
  }

  // =========================================================================
  // SDG 13: 極端天災魔君 (Split Magma-Volcanic / Glacial-Storm Sovereign + Weathervane Crown + Orbiting Thermometers)
  // =========================================================================
  if (sdg === 'SDG13') {
    const lavaRockMat = new THREE.MeshStandardMaterial({ color: '#2b1614', roughness: 0.72, metalness: 0.26 });
    const magmaGlowMat = new THREE.MeshStandardMaterial({
      color: '#ff6624',
      emissive: '#ff3300',
      emissiveIntensity: 2.5,
      roughness: 0.24,
    });
    const iceCrystalMat = new THREE.MeshStandardMaterial({
      color: '#9ee8ff',
      emissive: '#289dd4',
      emissiveIntensity: 0.72,
      roughness: 0.14,
      metalness: 0.24,
      transparent: true,
      opacity: 0.88,
    });
    const cloudMat = new THREE.MeshStandardMaterial({ color: '#87acc4', roughness: 0.92, metalness: 0.02 });
    const vaneBrassMat = new THREE.MeshStandardMaterial({ color: '#a8743d', roughness: 0.38, metalness: 0.78 });
    const lightningMat = new THREE.MeshStandardMaterial({
      color: '#ffe57a',
      emissive: '#ffb319',
      emissiveIntensity: 2.45,
      roughness: 0.14,
    });
    const thermoBoneMat = new THREE.MeshStandardMaterial({ color: '#dcd2bd', roughness: 0.55 });
    hitMaterials.push(lavaRockMat, iceCrystalMat);

    // Split Sculpted Skirt + Jagged Lava/Ice Armor Plates
    const leftSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.74, 1.42, 2.15, 10, 1, false, Math.PI, Math.PI),
      lavaRockMat
    );
    leftSkirt.position.y = 1.08;
    leftSkirt.castShadow = true;
    const rightSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.74, 1.42, 2.15, 10, 1, false, 0, Math.PI),
      iceCrystalMat
    );
    rightSkirt.position.y = 1.08;
    rightSkirt.castShadow = true;
    bodyRoot.add(leftSkirt, rightSkirt);

    // Magma Fissure Veins crawling up the Left Skirt
    for (let v = 0; v < 2; v++) {
      const fCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.9 - v * 0.2, 0.25, 0.45 - v * 0.5),
        new THREE.Vector3(-0.68 - v * 0.15, 1.1, 0.52 - v * 0.4),
        new THREE.Vector3(-0.45, 1.95, 0.42 - v * 0.3),
      ]);
      bodyRoot.add(new THREE.Mesh(new THREE.TubeGeometry(fCurve, 12, 0.045, 5, false), magmaGlowMat));
    }

    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 2.0;
    bodyRoot.add(torsoPivot);

    // Sculpted Split Torso (Obsidian Volcano Half + Faceted Glacier Half)
    const leftTorso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.84, 0), lavaRockMat);
    leftTorso.scale.set(0.74, 1.12, 0.72);
    leftTorso.position.set(-0.44, 0.8, 0);
    leftTorso.castShadow = true;

    const rightTorso = new THREE.Mesh(new THREE.OctahedronGeometry(0.84, 0), iceCrystalMat);
    rightTorso.scale.set(0.74, 1.18, 0.72);
    rightTorso.position.set(0.44, 0.8, 0);
    rightTorso.castShadow = true;
    torsoPivot.add(leftTorso, rightTorso);

    // Glowing Lava Heart Seam down chest center
    const seamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.15, 0.56),
      new THREE.Vector3(-0.08, 0.65, 0.64),
      new THREE.Vector3(0.06, 1.15, 0.62),
      new THREE.Vector3(0, 1.55, 0.52),
    ]);
    torsoPivot.add(new THREE.Mesh(new THREE.TubeGeometry(seamCurve, 14, 0.055, 6, false), magmaGlowMat));

    // Left Volcanic Magma Spikes & Shoulder Mantle
    for (let i = 0; i < 5; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.86, 5), magmaGlowMat);
      spike.position.set(-0.98 - (i % 2) * 0.16, 0.35 + i * 0.38, (i % 3 - 1) * 0.22);
      spike.rotation.z = 0.76;
      torsoPivot.add(spike);
    }

    // Right Layered Storm Cloud Billows + Hanging Icicles + Electric Lightning Arcs
    const cloudOffsets: [number, number, number, number][] = [
      [0.95, 1.48, 0, 0.46],
      [1.36, 1.72, 0.18, 0.38],
      [1.22, 1.18, -0.22, 0.36],
      [0.84, 1.88, 0.14, 0.34],
      [1.52, 1.38, -0.05, 0.28],
    ];
    cloudOffsets.forEach(([cx, cy, cz, cr]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 10), cloudMat);
      puff.position.set(cx, cy, cz);
      torsoPivot.add(puff);
    });
    for (let s = 0; s < 3; s++) {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.98 - s * 0.15, 5), iceCrystalMat);
      shard.position.set(1.08 + s * 0.22, 2.02 - s * 0.16, (s - 1) * 0.24);
      shard.rotation.z = -0.45 - s * 0.18;
      torsoPivot.add(shard);

      const icicle = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.68 - s * 0.08, 5), iceCrystalMat);
      icicle.position.set(0.95 + s * 0.24, 0.96, (s - 1) * 0.18);
      icicle.rotation.z = Math.PI;
      torsoPivot.add(icicle);
    }
    const cloudArcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.18, 1.45, 0.28),
      new THREE.Vector3(1.58, 1.25, 0.18),
      new THREE.Vector3(1.36, 0.95, -0.14),
      new THREE.Vector3(1.62, 0.65, 0.12),
    ]);
    torsoPivot.add(new THREE.Mesh(new THREE.TubeGeometry(cloudArcCurve, 10, 0.04, 5, false), lightningMat));

    // Dual Elemental Horned Head + Rusted Compass Weathervane Crown with N/E/S/W Tips
    const headPivot = new THREE.Group();
    headPivot.position.y = 2.04;
    const leftHead = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12, Math.PI, Math.PI), lavaRockMat);
    const rightHead = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12, 0, Math.PI), iceCrystalMat);
    const lavaHorn = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.78, 5), magmaGlowMat);
    lavaHorn.position.set(-0.38, 0.56, 0);
    lavaHorn.rotation.z = 0.42;
    const frostHorn = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.82, 5), iceCrystalMat);
    frostHorn.position.set(0.38, 0.58, 0);
    frostHorn.rotation.z = -0.42;
    const lavaEye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), magmaGlowMat);
    lavaEye.position.set(-0.19, 0.05, 0.44);
    const frostEye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), iceCrystalMat);
    frostEye.position.set(0.19, 0.05, 0.44);

    const crownPivot = new THREE.Group();
    crownPivot.position.y = 0.84;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.96, 6), vaneBrassMat);
    const crossA = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.06, 0.06), vaneBrassMat);
    crossA.position.y = 0.12;
    const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.25), vaneBrassMat);
    crossB.position.y = 0.12;
    [
      [0.64, 0.12, 0],
      [-0.64, 0.12, 0],
      [0, 0.12, 0.64],
      [0, 0.12, -0.64],
    ].forEach(([tx, ty, tz]) => {
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), vaneBrassMat);
      tip.position.set(tx, ty, tz);
      crownPivot.add(tip);
    });
    const vaneArrow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 4), vaneBrassMat);
    vaneArrow.rotation.z = -Math.PI / 2;
    vaneArrow.position.set(0.38, 0.45, 0);
    const vaneTail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.04), vaneBrassMat);
    vaneTail.position.set(-0.36, 0.45, 0);
    crownPivot.add(mast, crossA, crossB, vaneArrow, vaneTail);

    headPivot.add(leftHead, rightHead, lavaHorn, frostHorn, lavaEye, frostEye, crownPivot);
    torsoPivot.add(headPivot);

    // Jagged Lightning Bolt Scepter
    const staffArmPivot = new THREE.Group();
    staffArmPivot.position.set(-1.38, 1.25, 0.35);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 4.1, 8), lavaRockMat);
    shaft.position.y = -0.35;
    const boltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.65, 0),
      new THREE.Vector3(0.24, 2.02, 0),
      new THREE.Vector3(-0.18, 2.36, 0),
      new THREE.Vector3(0.22, 2.86, 0),
    ]);
    const boltMesh = new THREE.Mesh(new THREE.TubeGeometry(boltCurve, 12, 0.095, 6, false), lightningMat);
    const boltHalo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 6, 18), lightningMat);
    boltHalo.position.y = 2.15;
    staffArmPivot.add(shaft, boltMesh, boltHalo);
    torsoPivot.add(staffArmPivot);

    // Orbiting Melted Thermometers (animated mercury) & Barometers
    const orbitInstruments = new THREE.Group();
    const thermoTubes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const inst = new THREE.Group();
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      inst.position.set(Math.cos(ang) * 2.32, 2.5 + (i % 2) * 0.75, Math.sin(ang) * 2.32);
      if (i % 2 === 0) {
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.07), thermoBoneMat);
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 6), magmaGlowMat);
        tube.position.z = 0.05;
        thermoTubes.push(tube);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), magmaGlowMat);
        bulb.position.set(0, -0.38, 0.05);
        inst.add(board, tube, bulb);
      } else {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.12, 12), vaneBrassMat);
        rim.rotation.x = Math.PI / 2;
        const dial = new THREE.Mesh(new THREE.CircleGeometry(0.25, 12), thermoBoneMat);
        dial.position.z = 0.07;
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.19, 0.03), lavaRockMat);
        hand.position.set(0, 0.04, 0.09);
        hand.rotation.z = 0.6;
        inst.add(rim, dial, hand);
      }
      orbitInstruments.add(inst);
    }
    bodyRoot.add(orbitInstruments);

    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.06, 8, 36),
      new THREE.MeshStandardMaterial({ color: '#58b8e6', emissive: '#ff521c', emissiveIntensity: 1.45 })
    );
    auraRing.rotation.x = Math.PI / 2;
    auraRing.position.y = 0.25;
    bossGroup.add(auraRing);

    return {
      bossGroup,
      hitMaterials,
      auraRing,
      projectileColor: '#ff6d3b',
      projectileEmissive: '#1e90ff',
      animate: (elapsed, dt, state) => {
        const trackYaw = THREE.MathUtils.clamp(
          Math.atan2(state.playerPos.x - BOSS_POS.x, state.playerPos.z - BOSS_POS.z) * 0.45,
          -0.65,
          0.65
        );
        bodyRoot.rotation.y = THREE.MathUtils.damp(bodyRoot.rotation.y, trackYaw * 0.55, 5, dt);
        headPivot.rotation.y = THREE.MathUtils.damp(headPivot.rotation.y, trackYaw * 0.55, 8, dt);

        bodyRoot.position.y = Math.sin(elapsed * 2.4) * 0.18 + state.attackCharge * 0.38 + state.victoryCollapse * 3.5;
        bodyRoot.rotation.x = state.attackCharge * 0.2 - state.hitRecoil * 0.32;
        if (state.victoryCollapse > 0) {
          bodyRoot.rotation.y += dt * 8 * state.victoryCollapse;
          bodyRoot.scale.setScalar(Math.max(0.05, 1 - state.victoryCollapse * 0.85));
        }

        staffArmPivot.rotation.x = -0.2 - state.attackCharge * 0.8 + Math.sin(elapsed * 2.5) * 0.1;
        crownPivot.rotation.y += dt * (1.3 + state.attackCharge * 3.5);
        boltHalo.rotation.y += dt * 2.8;
        boltHalo.rotation.x = Math.sin(elapsed * 2.4) * 0.4;
        orbitInstruments.rotation.y -= dt * 0.58;
        thermoTubes.forEach((tt, ti) => {
          tt.scale.y = 0.75 + Math.sin(elapsed * 3.6 + ti) * 0.25;
        });
      },
    };
  }

  // =========================================================================
  // SDG 14: 潮汐與珊瑚女神 (Sculpted Lathe Gown + Seafoam Wave Ribbons + Branching Coral Crown + Lyre Trident + Orbiting Jellyfish)
  // =========================================================================
  if (sdg === 'SDG14') {
    const deepTealRobeMat = new THREE.MeshStandardMaterial({ color: '#145863', roughness: 0.38, metalness: 0.22 });
    const seafoamSilkMat = new THREE.MeshStandardMaterial({
      color: '#7ef5eb',
      emissive: '#1c7e87',
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.7,
      roughness: 0.22,
      side: THREE.DoubleSide,
    });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#bfe2e6', roughness: 0.38, metalness: 0.08 });
    const hairGlowMat = new THREE.MeshStandardMaterial({
      color: '#4de8f0',
      emissive: '#18b4cc',
      emissiveIntensity: 1.55,
      roughness: 0.2,
    });
    const coralMat = new THREE.MeshStandardMaterial({ color: '#f07870', roughness: 0.5, metalness: 0.1 });
    const pearlMat = new THREE.MeshStandardMaterial({
      color: '#fff8ee',
      emissive: '#9be7f2',
      emissiveIntensity: 0.62,
      roughness: 0.1,
      metalness: 0.35,
    });
    const tentacleMat = new THREE.MeshStandardMaterial({
      color: '#9bf7ff',
      emissive: '#3cd4ff',
      emissiveIntensity: 1.45,
      transparent: true,
      opacity: 0.8,
    });
    hitMaterials.push(deepTealRobeMat, seafoamSilkMat);

    // Sculpted LatheGeometry Mermaid/Tidal Gown
    const gownPoints = [
      new THREE.Vector2(1.56, 0.1),
      new THREE.Vector2(1.22, 0.75),
      new THREE.Vector2(0.84, 1.5),
      new THREE.Vector2(0.54, 2.25),
      new THREE.Vector2(0.46, 2.6),
    ];
    const gown = new THREE.Mesh(new THREE.LatheGeometry(gownPoints, 20), deepTealRobeMat);
    gown.castShadow = true;
    bodyRoot.add(gown);

    // Sweeping Translucent Seafoam Wave Ribbons curling around the gown
    const waveRibbonGroup = new THREE.Group();
    for (let w = 0; w < 3; w++) {
      const a0 = (w / 3) * Math.PI * 2;
      const wCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a0) * 1.48, 0.25, Math.sin(a0) * 1.48),
        new THREE.Vector3(Math.cos(a0 + 0.9) * 1.25, 0.95, Math.sin(a0 + 0.9) * 1.25),
        new THREE.Vector3(Math.cos(a0 + 1.8) * 0.88, 1.85, Math.sin(a0 + 1.8) * 0.88),
      ]);
      waveRibbonGroup.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 18, 0.11, 6, false), seafoamSilkMat));
    }
    bodyRoot.add(waveRibbonGroup);

    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 2.28;
    bodyRoot.add(torsoPivot);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.52, 1.38, 14), deepTealRobeMat);
    torso.position.y = 0.7;
    torso.castShadow = true;
    torsoPivot.add(torso);

    // Pearl Waist Belt
    for (let p = 0; p < 10; p++) {
      const pa = (p / 10) * Math.PI * 2;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), pearlMat);
      pearl.position.set(Math.sin(pa) * 0.54, 0.14, Math.cos(pa) * 0.54);
      torsoPivot.add(pearl);
    }

    // Translucent Jellyfish-Bell Shoulder Pauldrons + Billowing Seafoam Wave Cape
    [-1, 1].forEach((side) => {
      const bell = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
        seafoamSilkMat
      );
      bell.position.set(side * 0.72, 1.18, 0);
      bell.rotation.z = side * -0.35;
      torsoPivot.add(bell);

      const shellGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), coralMat);
      shellGem.position.set(side * 0.72, 1.24, 0.26);
      torsoPivot.add(shellGem);
    });

    const waveCape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 1.78, 2.85, 12, 1, true, Math.PI * 0.65, Math.PI * 0.7),
      seafoamSilkMat
    );
    waveCape.position.set(0, -0.15, -0.35);
    torsoPivot.add(waveCape);

    const headPivot = new THREE.Group();
    headPivot.position.y = 1.74;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), skinMat);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), hairGlowMat);
    eyeL.position.set(-0.14, 0.04, 0.37);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.14;
    headPivot.add(head, eyeL, eyeR);

    // Flowing Bioluminescent Wave Hair Locks (5 curved locks per side)
    const hairGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      for (let h = 0; h < 4; h++) {
        const waveCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.18, 0.25 - h * 0.08, -0.05),
          new THREE.Vector3(side * (0.78 + h * 0.22), -0.2 - h * 0.22, -0.16 - h * 0.1),
          new THREE.Vector3(side * (1.28 + h * 0.24), -1.05 - h * 0.26, -0.04 + h * 0.12),
          new THREE.Vector3(side * (1.58 + h * 0.18), -1.85 - h * 0.18, -0.25),
        ]);
        hairGroup.add(new THREE.Mesh(new THREE.TubeGeometry(waveCurve, 20, 0.12 - h * 0.015, 8, false), hairGlowMat));
      }
    });
    headPivot.add(hairGroup);

    // Spiral Nautilus Pearl Diadem + Branching Coral Crown
    const nautilus = new THREE.Mesh(new THREE.TorusKnotGeometry(0.16, 0.055, 28, 8, 2, 3), pearlMat);
    nautilus.position.set(0, 0.5, 0.24);
    headPivot.add(nautilus);
    [-1, 1].forEach((side) => {
      const coralMain = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.85, 6), coralMat);
      coralMain.position.set(side * 0.34, 0.62, 0.04);
      coralMain.rotation.z = side * -0.45;
      const coralSub = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.45, 5), coralMat);
      coralSub.position.set(side * 0.48, 0.78, 0.08);
      coralSub.rotation.z = side * -0.92;
      const coralTip = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), pearlMat);
      coralTip.position.set(side * 0.56, 0.96, 0.04);
      headPivot.add(coralMain, coralSub, coralTip);
    });
    torsoPivot.add(headPivot);

    // Ornate Curved Lyre-Pronged Pearl Coral Trident wrapped with Jellyfish Tentacles
    const tridentArmPivot = new THREE.Group();
    tridentArmPivot.position.set(-1.3, 1.05, 0.35);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 4.4, 10), pearlMat);
    shaft.position.y = -0.35;
    const lyreCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, 2.38, 0),
      new THREE.Vector3(-0.44, 1.84, 0),
      new THREE.Vector3(0, 1.72, 0),
      new THREE.Vector3(0.44, 1.84, 0),
      new THREE.Vector3(0.46, 2.38, 0),
    ]);
    const lyreArc = new THREE.Mesh(new THREE.TubeGeometry(lyreCurve, 18, 0.055, 6, false), coralMat);
    const centerProng = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.02, 8), pearlMat);
    centerProng.position.y = 2.36;
    const sideProngL = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.45, 6), coralMat);
    sideProngL.position.set(-0.46, 2.54, 0);
    const sideProngR = sideProngL.clone();
    sideProngR.position.x = 0.46;
    const centerPearl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), hairGlowMat);
    centerPearl.position.y = 1.92;
    tridentArmPivot.add(shaft, lyreArc, centerProng, sideProngL, sideProngR, centerPearl);

    for (let t = 0; t < 2; t++) {
      const tentCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(t === 0 ? -0.15 : 0.15, 1.75, 0),
        new THREE.Vector3(t === 0 ? 0.24 : -0.24, 0.9, 0.18),
        new THREE.Vector3(t === 0 ? -0.22 : 0.22, 0, -0.15),
        new THREE.Vector3(0, -1.05, 0.12),
      ]);
      tridentArmPivot.add(new THREE.Mesh(new THREE.TubeGeometry(tentCurve, 18, 0.042, 6, false), tentacleMat));
    }
    torsoPivot.add(tridentArmPivot);

    // 3 Orbiting Bioluminescent Miniature Jellyfish + Rising Pearl Bubbles
    const orbitJellies = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const jf = new THREE.Group();
      const ang = (j / 3) * Math.PI * 2;
      jf.position.set(Math.cos(ang) * 2.15, 2.7 + (j % 2) * 0.65, Math.sin(ang) * 2.15);
      const jBell = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
        tentacleMat
      );
      jf.add(jBell);
      for (let jt = 0; jt < 3; jt++) {
        const tCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.008, 0.55, 4), hairGlowMat);
        tCyl.position.set((jt - 1) * 0.08, -0.28, 0);
        jf.add(tCyl);
      }
      orbitJellies.add(jf);
    }
    const seaBubbles: THREE.Mesh[] = [];
    for (let b = 0; b < 6; b++) {
      const ba = (b / 6) * Math.PI * 2;
      const bub = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (b % 2) * 0.05, 8, 8), pearlMat);
      bub.position.set(Math.cos(ba) * 1.75, 0.8 + (b % 3) * 0.9, Math.sin(ba) * 1.75);
      seaBubbles.push(bub);
      bodyRoot.add(bub);
    }
    bodyRoot.add(orbitJellies);

    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.06, 8, 36),
      new THREE.MeshStandardMaterial({ color: '#4de8f0', emissive: '#18b4cc', emissiveIntensity: 1.55 })
    );
    auraRing.rotation.x = Math.PI / 2;
    auraRing.position.y = 0.25;
    bossGroup.add(auraRing);

    return {
      bossGroup,
      hitMaterials,
      auraRing,
      projectileColor: '#48e6f5',
      projectileEmissive: '#0c98b5',
      animate: (elapsed, dt, state) => {
        const trackYaw = THREE.MathUtils.clamp(
          Math.atan2(state.playerPos.x - BOSS_POS.x, state.playerPos.z - BOSS_POS.z) * 0.45,
          -0.65,
          0.65
        );
        bodyRoot.rotation.y = THREE.MathUtils.damp(bodyRoot.rotation.y, trackYaw * 0.55, 5, dt);
        headPivot.rotation.y = THREE.MathUtils.damp(headPivot.rotation.y, trackYaw * 0.55, 8, dt);

        bodyRoot.position.y = Math.sin(elapsed * 2.1) * 0.22 + state.attackCharge * 0.4 + state.victoryCollapse * 3.5;
        bodyRoot.rotation.x = state.attackCharge * 0.15 - state.hitRecoil * 0.28;
        if (state.victoryCollapse > 0) {
          bodyRoot.rotation.y += dt * 8 * state.victoryCollapse;
          bodyRoot.scale.setScalar(Math.max(0.05, 1 - state.victoryCollapse * 0.85));
        }

        tridentArmPivot.rotation.x = -0.16 - state.attackCharge * 0.72 + Math.sin(elapsed * 2.2) * 0.08;
        hairGroup.rotation.z = Math.sin(elapsed * 2.1) * 0.06;
        waveCape.rotation.y = Math.sin(elapsed * 1.9) * 0.09;
        waveRibbonGroup.rotation.y += dt * 0.45;
        orbitJellies.rotation.y -= dt * 0.65;
        orbitJellies.position.y = Math.sin(elapsed * 2.6) * 0.18;
        seaBubbles.forEach((bub, bi) => {
          const cyc = (elapsed * 0.45 + bi * 0.18) % 1;
          bub.position.y = 0.5 + cyc * 3.2;
        });
        centerPearl.scale.setScalar(1 + Math.sin(elapsed * 3.8) * 0.12 + state.attackCharge * 0.3);
      },
    };
  }

  // =========================================================================
  // SDG 15: 林野與大地女神 (Root-Woven Lathe Bark Gown + Amber Veins + Multi-Tined Stag Antlers + Forest Firefly Spirits)
  // =========================================================================
  const barkMat = new THREE.MeshStandardMaterial({ color: '#5c4124', roughness: 0.86, metalness: 0.08 });
  const amberVeinMat = new THREE.MeshStandardMaterial({
    color: '#ffc659',
    emissive: '#e08b19',
    emissiveIntensity: 1.9,
    roughness: 0.24,
  });
  const vineLeafMat = new THREE.MeshStandardMaterial({ color: '#39803c', roughness: 0.72, metalness: 0.04 });
  const flowerGoldMat = new THREE.MeshStandardMaterial({
    color: '#ffd44d',
    emissive: '#c48f16',
    emissiveIntensity: 0.65,
    roughness: 0.32,
  });
  const seedCrystalMat = new THREE.MeshStandardMaterial({
    color: '#a3ffad',
    emissive: '#35e862',
    emissiveIntensity: 2.5,
    roughness: 0.14,
  });
  const forestSkinMat = new THREE.MeshStandardMaterial({ color: '#e3d5be', roughness: 0.52 });
  hitMaterials.push(barkMat, vineLeafMat);

  // Sculpted Lathe Bark Skirt + 6 Gnarled Ground-Curling Root Buttresses
  const barkGownPoints = [
    new THREE.Vector2(1.62, 0.08),
    new THREE.Vector2(1.24, 0.78),
    new THREE.Vector2(0.84, 1.56),
    new THREE.Vector2(0.54, 2.26),
    new THREE.Vector2(0.46, 2.55),
  ];
  const barkSkirt = new THREE.Mesh(new THREE.LatheGeometry(barkGownPoints, 16), barkMat);
  barkSkirt.castShadow = true;
  bodyRoot.add(barkSkirt);

  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + 0.25;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.68, 1.75, Math.sin(a) * 0.68),
      new THREE.Vector3(Math.cos(a) * 1.18, 0.8, Math.sin(a) * 1.18),
      new THREE.Vector3(Math.cos(a) * 1.65, 0.16, Math.sin(a) * 1.65),
    ]);
    bodyRoot.add(new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 12, 0.095, 6, false), barkMat));
  }

  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 2.25;
  bodyRoot.add(torsoPivot);

  const barkTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 1.38, 12), barkMat);
  barkTorso.position.y = 0.7;
  barkTorso.castShadow = true;
  torsoPivot.add(barkTorso);

  // Glowing Amber Sap Veins
  [-1, 1].forEach((side) => {
    const veinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.18, 1.25, 0.48),
      new THREE.Vector3(side * 0.36, 0.35, 0.65),
      new THREE.Vector3(side * 0.58, -0.75, 0.96),
      new THREE.Vector3(side * 0.82, -1.85, 1.28),
    ]);
    torsoPivot.add(new THREE.Mesh(new THREE.TubeGeometry(veinCurve, 16, 0.045, 6, false), amberVeinMat));
  });

  // Layered Fern-Frond Leaf Shoulder Mantle + Emerald Waist Leaf Sash
  [-1, 1].forEach((side) => {
    for (let f = 0; f < 3; f++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.88, 5), vineLeafMat);
      frond.position.set(side * (0.64 + f * 0.14), 1.2 - f * 0.16, (f - 1) * 0.18);
      frond.rotation.z = side * (-1.15 - f * 0.18);
      torsoPivot.add(frond);
    }
  });
  for (let ws = 0; ws < 8; ws++) {
    const wa = (ws / 8) * Math.PI * 2;
    const leafSash = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 5), vineLeafMat);
    leafSash.position.set(Math.sin(wa) * 0.64, -0.08, Math.cos(wa) * 0.64);
    leafSash.rotation.x = Math.PI - 0.32;
    leafSash.rotation.y = wa;
    torsoPivot.add(leafSash);
  }

  const headPivot = new THREE.Group();
  headPivot.position.y = 1.74;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), forestSkinMat);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), amberVeinMat);
  eyeL.position.set(-0.14, 0.04, 0.37);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.14;
  headPivot.add(head, eyeL, eyeR);

  // Braided Vine & Wildflower Hair Tresses
  const hairVines = new THREE.Group();
  [-1, 1].forEach((side) => {
    for (let v = 0; v < 4; v++) {
      const vineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.22, 0.22 - v * 0.08, 0),
        new THREE.Vector3(side * (0.76 + v * 0.18), -0.36 - v * 0.2, -0.08),
        new THREE.Vector3(side * (1.12 + v * 0.18), -1.55 - v * 0.22, 0.08),
      ]);
      hairVines.add(new THREE.Mesh(new THREE.TubeGeometry(vineCurve, 16, 0.105, 7, false), vineLeafMat));

      const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.115), flowerGoldMat);
      blossom.position.set(side * (0.8 + v * 0.16), -0.52 - v * 0.38, 0.14);
      hairVines.add(blossom);
    }
  });
  headPivot.add(hairVines);

  // Majestic Multi-Tined Stag Antlers + Glowing Amber Berries & Wildflower Garland
  [-1, 1].forEach((side) => {
    const beamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.22, 0.36, 0),
      new THREE.Vector3(side * 0.56, 0.72, -0.04),
      new THREE.Vector3(side * 0.72, 1.24, 0.08),
    ]);
    headPivot.add(new THREE.Mesh(new THREE.TubeGeometry(beamCurve, 12, 0.055, 6, false), barkMat));

    const tineA = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.52, 6), barkMat);
    tineA.position.set(side * 0.44, 0.88, 0.12);
    tineA.rotation.z = side * 0.32;
    const tineB = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.46, 6), barkMat);
    tineB.position.set(side * 0.84, 1.05, 0.06);
    tineB.rotation.z = side * -0.58;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), amberVeinMat);
    berry.position.set(side * 0.72, 1.28, 0.08);
    const crownFlower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13), flowerGoldMat);
    crownFlower.position.set(side * 0.26, 0.44, 0.32);
    headPivot.add(tineA, tineB, berry, crownFlower);
  });
  const centerCrownFlower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14), flowerGoldMat);
  centerCrownFlower.position.set(0, 0.48, 0.35);
  headPivot.add(centerCrownFlower);
  torsoPivot.add(headPivot);

  // Helical Ancient-Wood Staff cradling the Pulsing Emerald Seed Crystal
  const staffArmPivot = new THREE.Group();
  staffArmPivot.position.set(-1.34, 1.05, 0.35);
  const woodShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 4.3, 8), barkMat);
  woodShaft.position.y = -0.35;
  const staffVineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, -1.6, 0),
    new THREE.Vector3(0, -0.6, 0.14),
    new THREE.Vector3(-0.14, 0.4, 0),
    new THREE.Vector3(0, 1.35, -0.14),
    new THREE.Vector3(0.12, 1.85, 0),
  ]);
  const staffVine = new THREE.Mesh(new THREE.TubeGeometry(staffVineCurve, 20, 0.035, 6, false), vineLeafMat);
  const seedCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 1), seedCrystalMat);
  seedCrystal.position.y = 2.16;
  for (let p = 0; p < 4; p++) {
    const ang = (p / 4) * Math.PI * 2;
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.78, 6), barkMat);
    prong.position.set(Math.cos(ang) * 0.26, 2.04, Math.sin(ang) * 0.26);
    prong.rotation.z = -Math.cos(ang) * 0.48;
    prong.rotation.x = Math.sin(ang) * 0.48;
    staffArmPivot.add(prong);
  }
  staffArmPivot.add(woodShaft, staffVine, seedCrystal);
  torsoPivot.add(staffArmPivot);

  // Orbiting Golden Forest Firefly Spirits
  const forestFireflies = new THREE.Group();
  for (let f = 0; f < 5; f++) {
    const a = (f / 5) * Math.PI * 2;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), seedCrystalMat);
    orb.position.set(Math.cos(a) * 2.15, 2.1 + (f % 3) * 0.65, Math.sin(a) * 2.15);
    forestFireflies.add(orb);
  }
  bodyRoot.add(forestFireflies);

  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.06, 8, 36),
    new THREE.MeshStandardMaterial({ color: '#8eff9b', emissive: '#35e862', emissiveIntensity: 1.5 })
  );
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.25;
  bossGroup.add(auraRing);

  return {
    bossGroup,
    hitMaterials,
    auraRing,
    projectileColor: '#8cf266',
    projectileEmissive: '#2ca83c',
    animate: (elapsed, dt, state) => {
      const trackYaw = THREE.MathUtils.clamp(
        Math.atan2(state.playerPos.x - BOSS_POS.x, state.playerPos.z - BOSS_POS.z) * 0.45,
        -0.65,
        0.65
      );
      bodyRoot.rotation.y = THREE.MathUtils.damp(bodyRoot.rotation.y, trackYaw * 0.55, 5, dt);
      headPivot.rotation.y = THREE.MathUtils.damp(headPivot.rotation.y, trackYaw * 0.55, 8, dt);

      bodyRoot.position.y = Math.sin(elapsed * 2.0) * 0.18 + state.attackCharge * 0.36 + state.victoryCollapse * 3.5;
      bodyRoot.rotation.x = state.attackCharge * 0.16 - state.hitRecoil * 0.28;
      if (state.victoryCollapse > 0) {
        bodyRoot.rotation.y += dt * 8 * state.victoryCollapse;
        bodyRoot.scale.setScalar(Math.max(0.05, 1 - state.victoryCollapse * 0.85));
      }

      staffArmPivot.rotation.x = -0.15 - state.attackCharge * 0.72 + Math.sin(elapsed * 2.1) * 0.07;
      seedCrystal.rotation.y += dt * (1.8 + state.attackCharge * 4.5);
      seedCrystal.scale.setScalar(1 + Math.sin(elapsed * 3.5) * 0.12 + state.attackCharge * 0.25);
      hairVines.rotation.z = Math.sin(elapsed * 1.6) * 0.04;
      forestFireflies.rotation.y += dt * 0.75;
      forestFireflies.position.y = Math.sin(elapsed * 2.2) * 0.16;
    },
  };
}
