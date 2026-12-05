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
    new THREE.PlaneGeometry(4.4, 4.4),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  bossContact.rotation.x = -Math.PI / 2;
  bossContact.position.y = 0.03;
  bossGroup.add(bossContact);

  // Articulated body container so hit recoil, lean, and hovering move cleanly above ground
  const bodyRoot = new THREE.Group();
  bossGroup.add(bodyRoot);

  if (sdg === 'SDG7') {
    const coalIronMat = new THREE.MeshStandardMaterial({ color: '#242329', roughness: 0.45, metalness: 0.75 });
    const rustBarrelMat = new THREE.MeshStandardMaterial({ color: '#874220', roughness: 0.65, metalness: 0.45 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d4a348', roughness: 0.25, metalness: 0.88 });
    const bladeWhiteMat = new THREE.MeshStandardMaterial({ color: '#dfe4e8', roughness: 0.42, metalness: 0.25 });
    const solarCoreMat = new THREE.MeshStandardMaterial({
      color: '#ffd966',
      emissive: '#ff961a',
      emissiveIntensity: 2.6,
      roughness: 0.15,
    });
    const cableMat = new THREE.MeshStandardMaterial({ color: '#141519', roughness: 0.75, metalness: 0.15 });
    const smokeMat = new THREE.MeshStandardMaterial({
      color: '#2c2b30',
      transparent: true,
      opacity: 0.62,
      roughness: 0.95,
    });
    hitMaterials.push(coalIronMat, rustBarrelMat);

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.48, 2.0, 10), coalIronMat);
    skirt.position.y = 1.05;
    skirt.castShadow = true;
    bodyRoot.add(skirt);

    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 2.0;
    bodyRoot.add(torsoPivot);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.65, 1.25), coalIronMat);
    torso.position.y = 0.72;
    torso.castShadow = true;
    torsoPivot.add(torso);

    const coreBezel = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 10, 24), brassMat);
    coreBezel.position.set(0, 0.82, 0.64);
    const coreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 16), solarCoreMat);
    coreGlow.position.set(0, 0.82, 0.62);
    torsoPivot.add(coreBezel, coreGlow);

    const oilBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 1.45, 14), rustBarrelMat);
    oilBarrel.position.set(0.42, 1.05, -0.78);
    oilBarrel.rotation.z = -0.16;
    oilBarrel.castShadow = true;
    torsoPivot.add(oilBarrel);

    const cableCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.95, 0.08, 0.55),
        new THREE.Vector3(0, -0.1, 0.8),
        new THREE.Vector3(0.95, 0.18, 0.5),
        new THREE.Vector3(0.85, 0.35, -0.65),
        new THREE.Vector3(-0.85, 0.25, -0.65),
      ],
      true
    );
    torsoPivot.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 28, 0.085, 8, true), cableMat));

    [-1, 1].forEach((side) => {
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.5, 10), rustBarrelMat);
      hub.rotation.z = side * 0.4;
      hub.position.set(side * 1.15, 1.45, 0);
      const bladeA = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 0.08), bladeWhiteMat);
      bladeA.position.set(side * 1.45, 2.1, -0.2);
      bladeA.rotation.z = side * -0.42;
      const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.95, 0.08), bladeWhiteMat);
      bladeB.position.set(side * 1.65, 1.05, -0.25);
      bladeB.rotation.z = side * 0.85;
      torsoPivot.add(hub, bladeA, bladeB);
    });

    const headPivot = new THREE.Group();
    headPivot.position.y = 1.92;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.78, 10), coalIronMat);
    const hatRim = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 14), brassMat);
    hatRim.position.y = 0.34;
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.75, 10), coalIronMat);
    chimney.position.y = 0.72;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), solarCoreMat);
    eyeL.position.set(-0.16, 0.04, 0.45);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.16;
    headPivot.add(head, hatRim, chimney, eyeL, eyeR);
    torsoPivot.add(headPivot);

    const puffs: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24 + i * 0.06, 8, 8), smokeMat);
      puff.position.set(0.05 * i, 1.2 + i * 0.45, -0.08 * i);
      headPivot.add(puff);
      puffs.push(puff);
    }

    // Articulated Staff Arm
    const staffArmPivot = new THREE.Group();
    staffArmPivot.position.set(-1.35, 1.35, 0.3);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 4.3, 8), coalIronMat);
    shaft.position.y = -0.35;
    const sunOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 1), solarCoreMat);
    sunOrb.position.y = 2.0;
    const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.04, 8, 18), brassMat);
    sunRing.position.y = 2.0;
    staffArmPivot.add(shaft, sunOrb, sunRing);
    torsoPivot.add(staffArmPivot);

    const offArmPivot = new THREE.Group();
    offArmPivot.position.set(1.28, 1.25, 0.25);
    const offClaw = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 1.25, 8), coalIronMat);
    offClaw.position.y = -0.55;
    offArmPivot.add(offClaw);
    torsoPivot.add(offArmPivot);

    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.055, 8, 36),
      new THREE.MeshStandardMaterial({ color: '#ff961a', emissive: '#ff6a00', emissiveIntensity: 1.5 })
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

        const hover = Math.sin(elapsed * 2.2) * 0.16 + state.attackCharge * 0.35 + state.victoryCollapse * 3.5;
        bodyRoot.position.y = hover;
        bodyRoot.rotation.x = state.attackCharge * 0.18 - state.hitRecoil * 0.32;
        bodyRoot.rotation.z = state.hitRecoil * Math.sin(elapsed * 40) * 0.12;
        if (state.victoryCollapse > 0) {
          bodyRoot.rotation.y += dt * 8 * state.victoryCollapse;
          bodyRoot.scale.setScalar(Math.max(0.05, 1 - state.victoryCollapse * 0.85));
        }

        staffArmPivot.rotation.x = -0.18 - state.attackCharge * 0.72 + Math.sin(elapsed * 2.4) * 0.08;
        offArmPivot.rotation.x = -0.15 - state.attackCharge * 0.45 - Math.sin(elapsed * 2.4) * 0.1;

        coreGlow.scale.setScalar(1 + Math.sin(elapsed * 4.5) * 0.09 + state.attackCharge * 0.32);
        sunRing.rotation.z += dt * (1.4 + state.attackCharge * 4.0);
        puffs.forEach((p, idx) => {
          const cycle = (elapsed * 0.65 + idx * 0.25) % 1;
          p.position.y = 1.15 + cycle * 1.8;
          p.position.x = Math.sin(elapsed * 1.8 + idx) * 0.22;
          p.scale.setScalar(0.75 + cycle * 0.9);
        });
      },
    };
  }

  if (sdg === 'SDG13') {
    const lavaRockMat = new THREE.MeshStandardMaterial({ color: '#2b1815', roughness: 0.7, metalness: 0.24 });
    const magmaGlowMat = new THREE.MeshStandardMaterial({
      color: '#ff6224',
      emissive: '#ff3300',
      emissiveIntensity: 2.5,
      roughness: 0.25,
    });
    const iceCrystalMat = new THREE.MeshStandardMaterial({
      color: '#a3ebff',
      emissive: '#2c9fd4',
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.2,
      transparent: true,
      opacity: 0.88,
    });
    const cloudMat = new THREE.MeshStandardMaterial({ color: '#8baec4', roughness: 0.92, metalness: 0.02 });
    const vaneBrassMat = new THREE.MeshStandardMaterial({ color: '#9c6c3b', roughness: 0.42, metalness: 0.74 });
    const lightningMat = new THREE.MeshStandardMaterial({
      color: '#ffe073',
      emissive: '#ffb319',
      emissiveIntensity: 2.3,
      roughness: 0.15,
    });
    hitMaterials.push(lavaRockMat, iceCrystalMat);

    const leftSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 1.32, 2.1, 8, 1, false, Math.PI, Math.PI),
      lavaRockMat
    );
    leftSkirt.position.y = 1.05;
    leftSkirt.castShadow = true;
    const rightSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 1.32, 2.1, 8, 1, false, 0, Math.PI),
      iceCrystalMat
    );
    rightSkirt.position.y = 1.05;
    rightSkirt.castShadow = true;
    bodyRoot.add(leftSkirt, rightSkirt);

    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 2.0;
    bodyRoot.add(torsoPivot);

    const leftTorso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.6, 0.95), lavaRockMat);
    leftTorso.position.set(-0.42, 0.75, 0);
    leftTorso.castShadow = true;
    const rightTorso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.6, 0.95), iceCrystalMat);
    rightTorso.position.set(0.42, 0.75, 0);
    rightTorso.castShadow = true;
    torsoPivot.add(leftTorso, rightTorso);

    for (let i = 0; i < 4; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.75, 5), magmaGlowMat);
      spike.position.set(-0.95 - (i % 2) * 0.15, 0.35 + i * 0.42, 0.12);
      spike.rotation.z = 0.72;
      torsoPivot.add(spike);
    }

    const cloudOffsets: [number, number, number, number][] = [
      [0.95, 1.55, 0, 0.45],
      [1.35, 1.72, 0.18, 0.36],
      [1.18, 1.25, -0.2, 0.34],
      [0.82, 1.85, 0.15, 0.3],
    ];
    cloudOffsets.forEach(([cx, cy, cz, cr]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 10), cloudMat);
      puff.position.set(cx, cy, cz);
      torsoPivot.add(puff);
    });
    const frostShard = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 5), iceCrystalMat);
    frostShard.position.set(1.25, 2.15, 0);
    frostShard.rotation.z = -0.55;
    torsoPivot.add(frostShard);

    const headPivot = new THREE.Group();
    headPivot.position.y = 2.0;
    const leftHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 12, 12, Math.PI, Math.PI),
      lavaRockMat
    );
    const rightHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 12, 12, 0, Math.PI),
      iceCrystalMat
    );
    const lavaEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), magmaGlowMat);
    lavaEye.position.set(-0.18, 0.05, 0.43);
    const frostEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), iceCrystalMat);
    frostEye.position.set(0.18, 0.05, 0.43);

    const crownPivot = new THREE.Group();
    crownPivot.position.y = 0.75;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), vaneBrassMat);
    const crossA = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.06), vaneBrassMat);
    crossA.position.y = 0.12;
    const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.15), vaneBrassMat);
    crossB.position.y = 0.12;
    const vaneArrow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 4), vaneBrassMat);
    vaneArrow.rotation.z = -Math.PI / 2;
    vaneArrow.position.set(0.35, 0.42, 0);
    crownPivot.add(mast, crossA, crossB, vaneArrow);

    headPivot.add(leftHead, rightHead, lavaEye, frostEye, crownPivot);
    torsoPivot.add(headPivot);

    const staffArmPivot = new THREE.Group();
    staffArmPivot.position.set(-1.35, 1.25, 0.35);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 4.1, 8), lavaRockMat);
    shaft.position.y = -0.35;
    const boltTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), lightningMat);
    boltTop.position.y = 1.95;
    const boltUpper = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 4), lightningMat);
    boltUpper.position.set(0.12, 2.38, 0);
    boltUpper.rotation.z = -0.35;
    staffArmPivot.add(shaft, boltTop, boltUpper);
    torsoPivot.add(staffArmPivot);

    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.055, 8, 36),
      new THREE.MeshStandardMaterial({ color: '#58b8e6', emissive: '#ff521c', emissiveIntensity: 1.4 })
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
        boltTop.rotation.y += dt * 2.8;
        frostShard.scale.y = 1 + Math.sin(elapsed * 3.2) * 0.08 + state.attackCharge * 0.25;
      },
    };
  }

  if (sdg === 'SDG14') {
    const deepTealRobeMat = new THREE.MeshStandardMaterial({ color: '#175e66', roughness: 0.42, metalness: 0.18 });
    const seafoamSilkMat = new THREE.MeshStandardMaterial({
      color: '#7ef0e6',
      emissive: '#1c7880',
      emissiveIntensity: 0.38,
      transparent: true,
      opacity: 0.68,
      roughness: 0.25,
    });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#b7dce0', roughness: 0.4, metalness: 0.08 });
    const hairGlowMat = new THREE.MeshStandardMaterial({
      color: '#4de8f0',
      emissive: '#18b4cc',
      emissiveIntensity: 1.45,
      roughness: 0.22,
    });
    const coralMat = new THREE.MeshStandardMaterial({ color: '#eb756e', roughness: 0.55, metalness: 0.08 });
    const pearlMat = new THREE.MeshStandardMaterial({
      color: '#fff6eb',
      emissive: '#9be7f2',
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.3,
    });
    const tentacleMat = new THREE.MeshStandardMaterial({
      color: '#9bf7ff',
      emissive: '#3cd4ff',
      emissiveIntensity: 1.4,
      transparent: true,
      opacity: 0.78,
    });
    hitMaterials.push(deepTealRobeMat, seafoamSilkMat);

    const gown = new THREE.Mesh(new THREE.ConeGeometry(1.48, 3.1, 14), deepTealRobeMat);
    gown.position.y = 1.55;
    gown.castShadow = true;
    const outerSilk = new THREE.Mesh(new THREE.ConeGeometry(1.68, 2.75, 14, 1, true), seafoamSilkMat);
    outerSilk.position.y = 1.42;
    bodyRoot.add(gown, outerSilk);

    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 2.25;
    bodyRoot.add(torsoPivot);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.56, 1.35, 12), deepTealRobeMat);
    torso.position.y = 0.7;
    torso.castShadow = true;
    torsoPivot.add(torso);

    [-1, 1].forEach((side) => {
      const drape = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 10), seafoamSilkMat);
      drape.scale.set(1.2, 0.65, 0.9);
      drape.position.set(side * 0.72, 1.2, 0);
      torsoPivot.add(drape);
    });

    const headPivot = new THREE.Group();
    headPivot.position.y = 1.72;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), skinMat);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), hairGlowMat);
    eyeL.position.set(-0.14, 0.04, 0.37);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.14;
    headPivot.add(head, eyeL, eyeR);

    const hairGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      for (let h = 0; h < 3; h++) {
        const waveCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.2, 0.2 - h * 0.1, -0.05),
          new THREE.Vector3(side * (0.75 + h * 0.25), -0.25 - h * 0.22, -0.15 - h * 0.12),
          new THREE.Vector3(side * (1.2 + h * 0.28), -1.05 - h * 0.28, -0.05 + h * 0.1),
          new THREE.Vector3(side * (1.45 + h * 0.22), -1.75 - h * 0.2, -0.25),
        ]);
        hairGroup.add(new THREE.Mesh(new THREE.TubeGeometry(waveCurve, 18, 0.13 - h * 0.02, 8, false), hairGlowMat));
      }
    });
    headPivot.add(hairGroup);

    const nautilus = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.08, 10, 18), pearlMat);
    nautilus.position.set(0, 0.5, 0.2);
    headPivot.add(nautilus);
    [-1, 1].forEach((side) => {
      const coralBranch = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.72, 6), coralMat);
      coralBranch.position.set(side * 0.34, 0.57, 0.05);
      coralBranch.rotation.z = side * -0.45;
      const coralTip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), pearlMat);
      coralTip.position.set(side * 0.52, 0.88, 0.05);
      headPivot.add(coralBranch, coralTip);
    });
    torsoPivot.add(headPivot);

    const tridentArmPivot = new THREE.Group();
    tridentArmPivot.position.set(-1.25, 1.05, 0.35);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 4.3, 10), pearlMat);
    shaft.position.y = -0.35;
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.11, 0.11), coralMat);
    cross.position.y = 1.8;
    const centerProng = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.92, 8), pearlMat);
    centerProng.position.y = 2.28;
    const sideProngL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.72, 8), coralMat);
    sideProngL.position.set(-0.4, 2.15, 0);
    const sideProngR = sideProngL.clone();
    sideProngR.position.x = 0.4;
    const centerPearl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), hairGlowMat);
    centerPearl.position.y = 1.82;
    tridentArmPivot.add(shaft, cross, centerProng, sideProngL, sideProngR, centerPearl);

    for (let t = 0; t < 2; t++) {
      const tentCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(t === 0 ? -0.15 : 0.15, 1.7, 0),
        new THREE.Vector3(t === 0 ? 0.22 : -0.22, 0.9, 0.18),
        new THREE.Vector3(t === 0 ? -0.2 : 0.2, 0, -0.15),
        new THREE.Vector3(0, -1.0, 0.12),
      ]);
      tridentArmPivot.add(new THREE.Mesh(new THREE.TubeGeometry(tentCurve, 18, 0.04, 6, false), tentacleMat));
    }
    torsoPivot.add(tridentArmPivot);

    const auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.055, 8, 36),
      new THREE.MeshStandardMaterial({ color: '#4de8f0', emissive: '#18b4cc', emissiveIntensity: 1.5 })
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
        centerPearl.scale.setScalar(1 + Math.sin(elapsed * 3.8) * 0.12 + state.attackCharge * 0.3);
      },
    };
  }

  // SDG 15: 林野與大地女神
  const barkMat = new THREE.MeshStandardMaterial({ color: '#5c4226', roughness: 0.86, metalness: 0.08 });
  const amberVeinMat = new THREE.MeshStandardMaterial({
    color: '#ffbe4d',
    emissive: '#e08b19',
    emissiveIntensity: 1.85,
    roughness: 0.25,
  });
  const vineLeafMat = new THREE.MeshStandardMaterial({ color: '#397d3b', roughness: 0.72, metalness: 0.04 });
  const flowerGoldMat = new THREE.MeshStandardMaterial({
    color: '#f7ca45',
    emissive: '#ba8816',
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });
  const seedCrystalMat = new THREE.MeshStandardMaterial({
    color: '#9effa8',
    emissive: '#35e862',
    emissiveIntensity: 2.4,
    roughness: 0.15,
  });
  const forestSkinMat = new THREE.MeshStandardMaterial({ color: '#dfd0b8', roughness: 0.55 });
  hitMaterials.push(barkMat, vineLeafMat);

  const barkSkirt = new THREE.Mesh(new THREE.ConeGeometry(1.52, 3.15, 12), barkMat);
  barkSkirt.position.y = 1.58;
  barkSkirt.castShadow = true;
  bodyRoot.add(barkSkirt);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 2.25;
  bodyRoot.add(torsoPivot);

  const barkTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 1.38, 10), barkMat);
  barkTorso.position.y = 0.7;
  barkTorso.castShadow = true;
  torsoPivot.add(barkTorso);

  [-1, 1].forEach((side) => {
    const veinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.18, 1.2, 0.5),
      new THREE.Vector3(side * 0.35, 0.3, 0.65),
      new THREE.Vector3(side * 0.52, -0.8, 0.92),
      new THREE.Vector3(side * 0.72, -1.9, 1.25),
    ]);
    torsoPivot.add(new THREE.Mesh(new THREE.TubeGeometry(veinCurve, 16, 0.04, 6, false), amberVeinMat));
  });

  const headPivot = new THREE.Group();
  headPivot.position.y = 1.72;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), forestSkinMat);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), amberVeinMat);
  eyeL.position.set(-0.14, 0.04, 0.37);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.14;
  headPivot.add(head, eyeL, eyeR);

  const hairVines = new THREE.Group();
  [-1, 1].forEach((side) => {
    for (let v = 0; v < 3; v++) {
      const vineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.22, 0.2 - v * 0.1, 0),
        new THREE.Vector3(side * (0.72 + v * 0.2), -0.38 - v * 0.2, -0.08),
        new THREE.Vector3(side * (1.05 + v * 0.18), -1.48 - v * 0.25, 0.08),
      ]);
      hairVines.add(new THREE.Mesh(new THREE.TubeGeometry(vineCurve, 14, 0.11, 7, false), vineLeafMat));

      const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12), flowerGoldMat);
      blossom.position.set(side * (0.78 + v * 0.18), -0.53 - v * 0.42, 0.14);
      hairVines.add(blossom);
    }
  });
  headPivot.add(hairVines);

  [-1, 1].forEach((side) => {
    const mainAntler = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.05, 7), barkMat);
    mainAntler.position.set(side * 0.4, 0.67, 0);
    mainAntler.rotation.z = side * -0.45;
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.55, 6), barkMat);
    fork.position.set(side * 0.62, 0.9, 0.06);
    fork.rotation.z = side * 0.22;
    const crownFlower = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), flowerGoldMat);
    crownFlower.position.set(side * 0.25, 0.42, 0.3);
    headPivot.add(mainAntler, fork, crownFlower);
  });
  torsoPivot.add(headPivot);

  const staffArmPivot = new THREE.Group();
  staffArmPivot.position.set(-1.3, 1.05, 0.35);
  const woodShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 4.2, 8), barkMat);
  woodShaft.position.y = -0.35;
  const seedCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), seedCrystalMat);
  seedCrystal.position.y = 2.1;
  for (let p = 0; p < 3; p++) {
    const ang = (p / 3) * Math.PI * 2;
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.72, 6), barkMat);
    prong.position.set(Math.cos(ang) * 0.24, 2.02, Math.sin(ang) * 0.24);
    prong.rotation.z = -Math.cos(ang) * 0.45;
    prong.rotation.x = Math.sin(ang) * 0.45;
    staffArmPivot.add(prong);
  }
  staffArmPivot.add(woodShaft, seedCrystal);
  torsoPivot.add(staffArmPivot);

  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.055, 8, 36),
    new THREE.MeshStandardMaterial({ color: '#8eff9b', emissive: '#35e862', emissiveIntensity: 1.45 })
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
    },
  };
}
