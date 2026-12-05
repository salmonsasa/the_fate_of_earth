import * as THREE from 'three';
import { SdgCode } from '../data/tarotData';

// Preserve exact relative positions of all arena landmarks & actors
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

// Deterministic fast hash for procedural textures & terrain
function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function createSkyDomeTexture(sdg: SdgCode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const palette: Record<
    SdgCode,
    { top: string; mid: string; lower: string; horizon: string; sun: string; haze: string }
  > = {
    SDG7: {
      top: '#7bd7e6',
      mid: '#b6e6ea',
      lower: '#ead8cb',
      horizon: '#f4d9be',
      sun: '#fff6dc',
      haze: 'rgba(255, 224, 178, 0.36)',
    },
    SDG13: {
      top: '#4db8d4',
      mid: '#8ed2dc',
      lower: '#d9c8c4',
      horizon: '#ecc6a8',
      sun: '#fff1d0',
      haze: 'rgba(255, 206, 158, 0.38)',
    },
    SDG14: {
      top: '#52bed4',
      mid: '#9adbe0',
      lower: '#d8d0dc',
      horizon: '#ead7c2',
      sun: '#fff8e2',
      haze: 'rgba(245, 226, 186, 0.34)',
    },
    SDG15: {
      top: '#cdd9c8',
      mid: '#e4ead8',
      lower: '#f2ead4',
      horizon: '#f7edd5',
      sun: '#fffbe8',
      haze: 'rgba(255, 240, 198, 0.45)',
    },
  };
  const p = palette[sdg];

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, p.top);
  grad.addColorStop(0.32, p.mid);
  grad.addColorStop(0.56, p.lower);
  grad.addColorStop(0.7, p.horizon);
  grad.addColorStop(1, '#a87b4c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft golden sun glow on horizon
  const sunX = 768;
  const sunY = 305;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 240);
  sunGlow.addColorStop(0, p.sun);
  sunGlow.addColorStop(0.35, p.haze);
  sunGlow.addColorStop(1, 'rgba(255, 232, 190, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 1024, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates crisp Voronoi polygonal cracked desert clay textures (albedo + bump + roughness)
 * matching the sun-baked cracked mudflat aesthetic in all 4 reference paintings.
 */
export function createCrackedDesertTextures(
  maxAnisotropy: number,
  accentHex: string
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const colorImg = ctx.createImageData(size, size);
  const bumpImg = bctx.createImageData(size, size);
  const roughImg = rctx.createImageData(size, size);

  const grid = 14;
  const cellSize = size / grid;
  const ptsX = new Float32Array(grid * grid);
  const ptsY = new Float32Array(grid * grid);
  const cellTint = new Float32Array(grid * grid);

  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      const idx = gy * grid + gx;
      ptsX[idx] = (gx + 0.18 + hash2(gx * 1.3, gy * 2.7) * 0.64) * cellSize;
      ptsY[idx] = (gy + 0.18 + hash2(gx * 3.1, gy * 1.9) * 0.64) * cellSize;
      cellTint[idx] = (hash2(gx + 11, gy + 29) - 0.5) * 20;
    }
  }

  for (let py = 0; py < size; py++) {
    const gy = Math.floor(py / cellSize);
    for (let px = 0; px < size; px++) {
      const gx = Math.floor(px / cellSize);

      let d1 = 1e9;
      let d2 = 1e9;
      let bestIdx = 0;

      for (let oy = -1; oy <= 1; oy++) {
        const ny = (gy + oy + grid) % grid;
        const wrapY = gy + oy < 0 ? -size : gy + oy >= grid ? size : 0;
        for (let ox = -1; ox <= 1; ox++) {
          const nx = (gx + ox + grid) % grid;
          const wrapX = gx + ox < 0 ? -size : gx + ox >= grid ? size : 0;
          const cIdx = ny * grid + nx;
          const dx = ptsX[cIdx] + wrapX - px;
          const dy = ptsY[cIdx] + wrapY - py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < d1) {
            d2 = d1;
            d1 = dist;
            bestIdx = cIdx;
          } else if (dist < d2) {
            d2 = dist;
          }
        }
      }

      // Edge distance metric for crisp polygonal mudflat cracks
      const edgeDist = d2 - d1;
      const microWarp =
        Math.sin(px * 0.18 + py * 0.11) * 0.65 + Math.cos(px * 0.09 - py * 0.19) * 0.65;
      const crackVal = edgeDist + microWarp;

      const isDeepCrack = crackVal < 2.2;
      const isBevel = crackVal >= 2.2 && crackVal < 5.0;
      const grain = (hash2(px * 0.7, py * 0.7) - 0.5) * 14;
      const tint = cellTint[bestIdx];

      let r = 212 + tint + grain;
      let g = 161 + tint * 0.75 + grain * 0.8;
      let b = 104 + tint * 0.5 + grain * 0.6;
      let bump = 205 + grain * 1.4;
      let rough = 215;

      if (isDeepCrack) {
        const t = Math.max(0, crackVal / 2.2);
        r = 56 + t * 52;
        g = 34 + t * 34;
        b = 16 + t * 20;
        bump = 20 + t * 50;
        rough = 248;
      } else if (isBevel) {
        const t = (crackVal - 2.2) / 2.8;
        const shade = 0.72 + t * 0.28;
        r *= shade;
        g *= shade;
        b *= shade;
        bump = 110 + t * 110;
        rough = 230;
      } else {
        // Subtle curled edge highlight on clay tiles
        if (crackVal < 7.5) {
          r += 10;
          g += 8;
          b += 5;
          bump = 228;
        }
      }

      const off = (py * size + px) * 4;
      colorImg.data[off] = Math.max(0, Math.min(255, r));
      colorImg.data[off + 1] = Math.max(0, Math.min(255, g));
      colorImg.data[off + 2] = Math.max(0, Math.min(255, b));
      colorImg.data[off + 3] = 255;

      const bv = Math.max(0, Math.min(255, bump));
      bumpImg.data[off] = bv;
      bumpImg.data[off + 1] = bv;
      bumpImg.data[off + 2] = bv;
      bumpImg.data[off + 3] = 255;

      roughImg.data[off] = rough;
      roughImg.data[off + 1] = rough;
      roughImg.data[off + 2] = rough;
      roughImg.data[off + 3] = 255;
    }
  }

  ctx.putImageData(colorImg, 0, 0);
  bctx.putImageData(bumpImg, 0, 0);
  rctx.putImageData(roughImg, 0, 0);

  // Extremely subtle SDG atmospheric tint
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.03;
  ctx.fillRect(0, 0, size, size);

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

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(9, 9);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, bumpMap, roughnessMap };
}

/**
 * Builds sculpted rolling horizon sand dunes encircling the cracked desert sanctuary,
 * matching the soft golden dunes visible in all 4 reference paintings.
 */
export function buildDesertDunes(
  maxAnisotropy: number,
  sdg: SdgCode
): { duneMesh: THREE.Mesh; sandTex: THREE.CanvasTexture } {
  const sandCanvas = document.createElement('canvas');
  sandCanvas.width = 256;
  sandCanvas.height = 256;
  const sctx = sandCanvas.getContext('2d')!;
  sctx.fillStyle = sdg === 'SDG15' ? '#d8ba88' : '#cfa870';
  sctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    sctx.fillStyle = y % 6 === 0 ? 'rgba(255, 234, 198, 0.14)' : 'rgba(130, 88, 42, 0.1)';
    sctx.fillRect(0, y, 256, 2);
  }
  const sandTex = new THREE.CanvasTexture(sandCanvas);
  sandTex.colorSpace = THREE.SRGBColorSpace;
  sandTex.wrapS = THREE.RepeatWrapping;
  sandTex.wrapT = THREE.RepeatWrapping;
  sandTex.repeat.set(18, 8);
  sandTex.anisotropy = maxAnisotropy;

  const geo = new THREE.RingGeometry(34, 128, 96, 18);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const t = THREE.MathUtils.clamp((r - 36) / 68, 0, 1);
    const ridge1 = Math.sin(x * 0.065 + z * 0.04) * 3.8;
    const ridge2 = Math.cos(x * 0.032 - z * 0.075) * 2.6;
    const baseSlope = t * t * 6.5;
    const y = Math.max(-0.08, (baseSlope + ridge1 + ridge2) * Math.pow(t, 0.85) - 0.1);
    pos.setY(i, y);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    map: sandTex,
    roughness: 0.94,
    metalness: 0.02,
  });
  const duneMesh = new THREE.Mesh(geo, mat);
  duneMesh.receiveShadow = true;
  return { duneMesh, sandTex };
}

export function createRuneSlabTextures(
  index: number,
  maxAnisotropy: number,
  sdg: SdgCode
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 512;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 512;
  const bctx = bumpCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = 256;
  emCanvas.height = 512;
  const ectx = emCanvas.getContext('2d')!;

  const stoneColors: Record<SdgCode, { base: string; border: string; inlay: string; dark: string }> = {
    SDG7: { base: '#a58b67', border: '#6e573b', inlay: '#3d2c19', dark: '#543e25' },
    SDG13: { base: '#a48d6d', border: '#756046', inlay: '#463724', dark: '#5c482e' },
    SDG14: { base: '#8c9693', border: '#5c6664', inlay: '#2c3d3f', dark: '#3c4746' },
    SDG15: { base: '#9e8b71', border: '#6b5a44', inlay: '#3d311f', dark: '#52422d' },
  };
  const sc = stoneColors[sdg];

  ctx.fillStyle = sc.base;
  ctx.fillRect(0, 0, 256, 512);
  bctx.fillStyle = '#c8c8c8';
  bctx.fillRect(0, 0, 256, 512);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 256, 512);

  // Weathering stone strata & speckles
  for (let i = 0; i < 320; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 512;
    const w = 6 + (i % 18);
    const h = 2 + (i % 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(38, 28, 18, 0.16)' : 'rgba(235, 222, 198, 0.15)';
    ctx.fillRect(x, y, w, h);
    bctx.fillStyle = i % 2 === 0 ? 'rgba(90,90,90,0.22)' : 'rgba(220,220,220,0.2)';
    bctx.fillRect(x, y, w, h);
  }

  // Carved inner arch frame
  ctx.strokeStyle = sc.border;
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 18, 224, 476);
  ctx.strokeStyle = sc.dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 28, 204, 456);

  bctx.strokeStyle = '#606060';
  bctx.lineWidth = 8;
  bctx.strokeRect(16, 18, 224, 476);

  const drawCarvedDetails = (
    c: CanvasRenderingContext2D,
    strokeColor: string,
    lineWidth: number,
    offset = 0
  ) => {
    c.strokeStyle = strokeColor;
    c.lineWidth = lineWidth;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    // Top all-seeing / sun-eye triangle sigil (seen in Images 2 & 4)
    c.beginPath();
    c.moveTo(128 + offset, 48 + offset);
    c.lineTo(172 + offset, 118 + offset);
    c.lineTo(84 + offset, 118 + offset);
    c.closePath();
    c.stroke();

    c.beginPath();
    c.arc(128 + offset, 92 + offset, 16, 0, Math.PI * 2);
    c.stroke();

    if (sdg === 'SDG15') {
      // Botanical twisting tree-branch relief (Image 1)
      c.beginPath();
      c.moveTo(128 + offset, 445 + offset);
      c.bezierCurveTo(100 + offset, 360, 155 + offset, 280, 128 + offset, 145 + offset);
      c.moveTo(128 + offset, 320 + offset);
      c.quadraticCurveTo(75 + offset, 280, 68 + offset, 225 + offset);
      c.moveTo(128 + offset, 270 + offset);
      c.quadraticCurveTo(182 + offset, 230, 190 + offset, 180 + offset);
      c.moveTo(128 + offset, 385 + offset);
      c.quadraticCurveTo(80 + offset, 355, 70 + offset, 315 + offset);
      c.stroke();
    } else {
      // Horizontal chiseled glyph tiers (Images 2, 3, 4)
      for (let row = 0; row < 7; row++) {
        const ry = 152 + row * 44 + offset;
        c.beginPath();
        c.moveTo(58 + offset, ry - 14);
        c.lineTo(198 + offset, ry - 14);
        // Pseudo-runes varied by stele index
        for (let g = 0; g < 4; g++) {
          const gx = 68 + g * 34 + offset;
          const pat = (row + g + index) % 4;
          if (pat === 0) {
            c.moveTo(gx, ry);
            c.lineTo(gx + 18, ry);
            c.moveTo(gx + 9, ry - 6);
            c.lineTo(gx + 9, ry + 14);
          } else if (pat === 1) {
            c.moveTo(gx + 2, ry + 12);
            c.lineTo(gx + 10, ry - 4);
            c.lineTo(gx + 18, ry + 12);
          } else if (pat === 2) {
            c.moveTo(gx, ry - 4);
            c.lineTo(gx + 16, ry - 4);
            c.lineTo(gx, ry + 12);
            c.lineTo(gx + 16, ry + 12);
          } else {
            c.moveTo(gx + 8, ry - 6);
            c.lineTo(gx + 8, ry + 14);
            c.moveTo(gx, ry + 4);
            c.lineTo(gx + 18, ry + 4);
          }
        }
        c.stroke();
      }
    }
  };

  // Chiseled recessed shadow + crisp stone face
  drawCarvedDetails(ctx, sc.inlay, 6, 1.5);
  drawCarvedDetails(ctx, sc.dark, 3, 0);
  drawCarvedDetails(bctx, '#2b2b2b', 6, 0);
  drawCarvedDetails(ectx, '#a8843f', 3, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.anisotropy = maxAnisotropy;

  return { map, bumpMap, emissiveMap };
}

export function createMagicCircleTexture(
  maxAnisotropy: number,
  sdg: SdgCode
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);
  const bg = ctx.createRadialGradient(256, 256, 30, 256, 256, 244);
  bg.addColorStop(0, 'rgba(5, 7, 10, 0.99)');
  bg.addColorStop(0.88, 'rgba(9, 11, 15, 0.97)');
  bg.addColorStop(1, 'rgba(9, 11, 15, 0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(256, 256, 244, 0, Math.PI * 2);
  ctx.fill();

  const glyphColor =
    sdg === 'SDG14'
      ? 'rgba(130, 210, 232, 0.72)'
      : sdg === 'SDG13'
      ? 'rgba(130, 180, 210, 0.65)'
      : sdg === 'SDG15'
      ? 'rgba(218, 186, 112, 0.76)'
      : 'rgba(212, 168, 92, 0.58)';

  ctx.strokeStyle = glyphColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(256, 256, 192, 0, Math.PI * 2);
  ctx.stroke();

  if (sdg === 'SDG14') {
    // Sea whirlpool spiral in center (Image 2)
    ctx.beginPath();
    for (let t = 0; t < Math.PI * 6; t += 0.1) {
      const r = 6 + t * 7.2;
      const x = 256 + Math.cos(t) * r;
      const y = 256 + Math.sin(t) * r;
      if (t === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (sdg === 'SDG13') {
    // Crisp pentagram star inside obsidian circle (Image 4)
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const x = 256 + Math.cos(angle) * 186;
      const y = 256 + Math.sin(angle) * 186;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (sdg === 'SDG15') {
    // Zodiac / botanical rune ticks (Image 1)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 194, 256 + Math.sin(a) * 194);
      ctx.lineTo(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(256, 256, 128, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Subtle gear/arcane notches on rim (Image 3)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 198, 256 + Math.sin(a) * 198);
      ctx.lineTo(256 + Math.cos(a) * 218, 256 + Math.sin(a) * 218);
      ctx.stroke();
    }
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
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(24, 14, 6, 0.56)');
  grad.addColorStop(0.65, 'rgba(24, 14, 6, 0.22)');
  grad.addColorStop(1, 'rgba(24, 14, 6, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Arch-topped beveled monolith geometry (shared across all 5 steles)
function createRoundedSteleGeometry(): THREE.ExtrudeGeometry {
  const w = 0.78;
  const h = 3.25;
  const shape = new THREE.Shape();
  shape.moveTo(-w, 0);
  shape.lineTo(w, 0);
  shape.lineTo(w, h);
  shape.absarc(0, h, w, 0, Math.PI, false);
  shape.lineTo(-w, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.56,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.08,
  });
  geo.center();
  return geo;
}

export interface SteleRig {
  group: THREE.Group;
  crystal: THREE.Mesh;
  halo: THREE.Mesh;
  ring: THREE.Mesh;
  crystalMat: THREE.MeshStandardMaterial;
  ringMat: THREE.MeshStandardMaterial;
}

export function buildThemeSteles(
  scene: THREE.Scene,
  sdg: SdgCode,
  maxAniso: number,
  contactShadowTex: THREE.CanvasTexture,
  disposableTextures: THREE.Texture[]
): SteleRig[] {
  const steleGroups: SteleRig[] = [];

  const stoneHex =
    sdg === 'SDG14'
      ? '#7c8684'
      : sdg === 'SDG15'
      ? '#8a7a63'
      : sdg === 'SDG13'
      ? '#9a8466'
      : '#9d8360';
  const stoneMat = new THREE.MeshStandardMaterial({
    color: stoneHex,
    roughness: 0.88,
    metalness: 0.04,
  });
  const sandDriftMat = new THREE.MeshStandardMaterial({
    color: '#c69e6a',
    roughness: 0.86,
    metalness: 0.02,
  });
  const meltWaxMat = new THREE.MeshStandardMaterial({
    color: '#b8a58b',
    roughness: 0.62,
    metalness: 0.05,
  });
  const coralDecorMat = new THREE.MeshStandardMaterial({ color: '#d4665d', roughness: 0.58 });
  const shellMat = new THREE.MeshStandardMaterial({ color: '#e6dcc8', roughness: 0.45 });
  const kelpDecorMat = new THREE.MeshStandardMaterial({
    color: '#2c4d35',
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const vineDecorMat = new THREE.MeshStandardMaterial({ color: '#3b6e2d', roughness: 0.82 });
  const leafDecorMat = new THREE.MeshStandardMaterial({ color: '#558c38', roughness: 0.76 });

  // Shared geometries across all 5 steles
  const shadowGeo = new THREE.PlaneGeometry(3.8, 3.4);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.58,
  });
  const plinthGeo = new THREE.CylinderGeometry(1.18, 1.42, 0.44, 8);
  const archSlabGeo = createRoundedSteleGeometry();
  const facePanelGeo = new THREE.PlaneGeometry(1.38, 3.45);
  const crystalGeo = new THREE.OctahedronGeometry(0.32);
  const haloGeo = new THREE.TorusGeometry(0.52, 0.032, 6, 22);
  const ringGeo = new THREE.RingGeometry(1.58, 1.84, 32);

  STELE_COORDS.forEach(([sx, sz], idx) => {
    const g = new THREE.Group();
    g.position.set(sx, 0, sz);
    g.lookAt(0, 0, 12);

    const stShadow = new THREE.Mesh(shadowGeo, shadowMat);
    stShadow.rotation.x = -Math.PI / 2;
    stShadow.position.y = 0.02;
    g.add(stShadow);

    const plinth = new THREE.Mesh(plinthGeo, stoneMat);
    plinth.scale.set(1.05, 1, 0.72);
    plinth.position.y = 0.22;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    const archSlab = new THREE.Mesh(archSlabGeo, stoneMat);
    archSlab.position.y = 2.22;
    archSlab.castShadow = true;
    archSlab.receiveShadow = true;
    g.add(archSlab);

    const { map: slabMap, bumpMap: slabBump, emissiveMap: slabEmissive } = createRuneSlabTextures(
      idx,
      maxAniso,
      sdg
    );
    disposableTextures.push(slabMap, slabBump, slabEmissive);

    const faceMat = new THREE.MeshStandardMaterial({
      map: slabMap,
      bumpMap: slabBump,
      bumpScale: 0.06,
      emissive: '#c49849',
      emissiveMap: slabEmissive,
      emissiveIntensity: 0.14,
      roughness: 0.85,
      metalness: 0.05,
    });
    const frontFace = new THREE.Mesh(facePanelGeo, faceMat);
    frontFace.position.set(0, 2.08, 0.37);
    const backFace = new THREE.Mesh(facePanelGeo, faceMat);
    backFace.position.set(0, 2.08, -0.37);
    backFace.rotation.y = Math.PI;
    g.add(frontFace, backFace);

    // Theme-specific 3D organic/surreal surface details matching the 4 images
    if (sdg === 'SDG15') {
      // Ivy vines & moss tufts climbing the stone (Image 1)
      for (let v = 0; v < 4; v++) {
        const side = v % 2 === 0 ? -1 : 1;
        const vineCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.92, 0.15, 0.35),
          new THREE.Vector3(side * 0.76, 1.3 + v * 0.2, 0.42),
          new THREE.Vector3(side * (0.45 - v * 0.1), 2.5 + v * 0.3, 0.38),
        ]);
        const vineMesh = new THREE.Mesh(
          new THREE.TubeGeometry(vineCurve, 12, 0.05, 5, false),
          vineDecorMat
        );
        vineMesh.castShadow = true;
        g.add(vineMesh);
      }
      for (let m = 0; m < 6; m++) {
        const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24), leafDecorMat);
        moss.scale.set(1.4, 0.65, 1.1);
        moss.position.set(
          (m % 2 === 0 ? -1 : 1) * (0.65 + (m % 3) * 0.12),
          0.35 + m * 0.55,
          0.36
        );
        g.add(moss);
      }
    } else if (sdg === 'SDG14') {
      // Draped dark kelp over top arch + barnacles, seashells & corals at base (Image 2)
      for (let k = 0; k < 3; k++) {
        const kelp = new THREE.Mesh(
          new THREE.PlaneGeometry(0.32, 1.55 + k * 0.25, 2, 4),
          kelpDecorMat
        );
        kelp.position.set(-0.35 + k * 0.34, 3.25 - k * 0.15, 0.38);
        kelp.rotation.z = (k - 1) * 0.14;
        kelp.rotation.x = -0.08;
        g.add(kelp);
      }
      for (let c = 0; c < 4; c++) {
        const shell = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 7, 6),
          c % 2 === 0 ? shellMat : coralDecorMat
        );
        shell.scale.set(1.3, 0.6, 1.1);
        shell.position.set(-0.78 + c * 0.52, 0.3 + (c % 2) * 0.18, 0.52);
        g.add(shell);
      }
      const coralTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 5), coralDecorMat);
      coralTip.position.set(0.84, 0.72, 0.42);
      coralTip.rotation.z = -0.35;
      g.add(coralTip);
    } else if (sdg === 'SDG7') {
      // Wind-blown golden sand drifts heaped around sandstone base (Image 3)
      for (let d = 0; d < 4; d++) {
        const drift = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.65, 7), sandDriftMat);
        drift.scale.set(1.4, 0.75, 1.15);
        drift.position.set((d - 1.5) * 0.62, 0.22, d % 2 === 0 ? 0.42 : -0.42);
        g.add(drift);
      }
    } else {
      // SDG13: Dalí melting/dripping stone tendrils at base & sides (Image 4)
      for (let r = 0; r < 6; r++) {
        const angle = (r / 6) * Math.PI * 2;
        const drip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.25, 6), meltWaxMat);
        drip.position.set(Math.cos(angle) * 0.88, 0.52, Math.sin(angle) * 0.58);
        drip.rotation.z = -Math.cos(angle) * 0.42;
        drip.rotation.x = Math.sin(angle) * 0.42;
        g.add(drip);
      }
    }

    const crystalMat = new THREE.MeshStandardMaterial({
      color: '#e6c073',
      emissive: '#b58431',
      emissiveIntensity: 0.9,
      roughness: 0.18,
      metalness: 0.5,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.y = 5.0;
    g.add(crystal);

    const halo = new THREE.Mesh(haloGeo, crystalMat);
    halo.position.y = 5.0;
    g.add(halo);

    const ringMat = new THREE.MeshStandardMaterial({
      color: '#cfa655',
      emissive: '#9e762d',
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.42,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    g.add(ring);

    scene.add(g);
    steleGroups.push({ group: g, crystal, halo, ring, crystalMat, ringMat });
  });

  return steleGroups;
}

export function buildThemeBookshelves(
  scene: THREE.Scene,
  sdg: SdgCode,
  contactShadowTex: THREE.CanvasTexture
) {
  const woodMat = new THREE.MeshStandardMaterial({
    color: sdg === 'SDG14' ? '#2c3c42' : sdg === 'SDG15' ? '#362314' : '#322218',
    roughness: 0.84,
    metalness: 0.06,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: sdg === 'SDG14' ? '#212e33' : '#24170d',
    roughness: 0.78,
    metalness: 0.1,
  });
  const meltMat = new THREE.MeshStandardMaterial({
    color: sdg === 'SDG13' ? '#c9c4ba' : '#8f7d65',
    roughness: 0.54,
    metalness: 0.05,
  });
  const coralMat = new THREE.MeshStandardMaterial({ color: '#d46b62', roughness: 0.62 });
  const coralAltMat = new THREE.MeshStandardMaterial({ color: '#bfa693', roughness: 0.68 });
  const kelpMat = new THREE.MeshStandardMaterial({
    color: '#2b4d34',
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const mossMat = new THREE.MeshStandardMaterial({ color: '#427331', roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#5b943a', roughness: 0.8 });

  // Shared book geometries & 6 antique leather materials (zero duplicate allocations)
  const bookGeos = [
    new THREE.BoxGeometry(0.28, 0.74, 0.62),
    new THREE.BoxGeometry(0.34, 0.84, 0.66),
    new THREE.BoxGeometry(0.24, 0.66, 0.58),
  ];
  const bookMats = ['#6e251e', '#234a57', '#39542b', '#806127', '#4a2e57', '#7d4421'].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.68 })
  );

  const shadowGeo = new THREE.PlaneGeometry(5.8, 3.8);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.58,
  });
  const backGeo = new THREE.BoxGeometry(3.85, 4.95, 0.24);
  const corniceGeo = new THREE.BoxGeometry(4.32, 0.34, 1.38);
  const crownCapGeo = new THREE.BoxGeometry(4.06, 0.22, 1.24);
  const sideGeo = new THREE.BoxGeometry(0.3, 4.95, 1.18);
  const plankGeo = new THREE.BoxGeometry(3.62, 0.16, 1.08);
  const ringGeo = new THREE.RingGeometry(2.3, 2.54, 32);
  const ringMat = new THREE.MeshStandardMaterial({
    color: '#c49645',
    emissive: '#946c26',
    emissiveIntensity: 0.34,
    transparent: true,
    opacity: 0.32,
  });

  BOOKSHELF_COORDS.forEach(([bx, bz, rotY]) => {
    const shelf = new THREE.Group();
    shelf.position.set(bx, 0, bz);
    shelf.rotation.y = rotY;

    const shelfShadow = new THREE.Mesh(shadowGeo, shadowMat);
    shelfShadow.rotation.x = -Math.PI / 2;
    shelfShadow.position.y = 0.02;
    shelf.add(shelfShadow);

    const backBoard = new THREE.Mesh(backGeo, woodMat);
    backBoard.position.set(0, 2.48, -0.46);
    backBoard.castShadow = true;
    shelf.add(backBoard);

    const cornice = new THREE.Mesh(corniceGeo, trimMat);
    cornice.position.set(0, 5.04, 0.02);
    cornice.castShadow = true;
    const crownCap = new THREE.Mesh(crownCapGeo, woodMat);
    crownCap.position.set(0, 5.24, 0.02);
    shelf.add(cornice, crownCap);

    const sideL = new THREE.Mesh(sideGeo, trimMat);
    sideL.position.set(-1.78, 2.48, 0);
    sideL.castShadow = true;
    const sideR = sideL.clone();
    sideR.position.x = 1.78;
    shelf.add(sideL, sideR);

    for (let tier = 0; tier < 4; tier++) {
      const plank = new THREE.Mesh(plankGeo, woodMat);
      plank.position.set(0, 0.4 + tier * 1.25, 0);
      plank.receiveShadow = true;
      shelf.add(plank);

      for (let b = 0; b < 8; b++) {
        if ((tier + b) % 7 === 0) continue; // natural gaps between books
        const geo = bookGeos[(b + tier) % bookGeos.length];
        const mat = bookMats[(tier * 2 + b) % bookMats.length];
        const book = new THREE.Mesh(geo, mat);
        book.position.set(-1.38 + b * 0.39, 0.85 + tier * 1.25, 0.06 + (b % 2) * 0.04);
        if ((b + tier) % 4 === 0) book.rotation.z = 0.16;
        book.castShadow = true;
        shelf.add(book);
      }
    }

    if (sdg === 'SDG15') {
      // Dense moss pads, ferns & hanging ivy vines (Image 1)
      for (let m = 0; m < 5; m++) {
        const mossPad = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45), mossMat);
        mossPad.scale.set(1.8, 0.42, 1.15);
        mossPad.position.set(-1.3 + m * 0.65, 5.38, 0.12);
        shelf.add(mossPad);
      }
      for (let v = 0; v < 4; v++) {
        const vine = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.03, 2.2 + (v % 2) * 1.1, 5),
          leafMat
        );
        vine.position.set(v < 2 ? -1.85 + v * 0.25 : 1.65 + (v - 2) * 0.2, 3.6 - v * 0.25, 0.55);
        vine.rotation.z = (v % 2 === 0 ? 1 : -1) * 0.08;
        shelf.add(vine);
      }
    } else if (sdg === 'SDG14') {
      // Encrusted sea-fans, staghorn coral & draped kelp (Image 2)
      for (let c = 0; c < 5; c++) {
        const coral = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 1.05 + (c % 2) * 0.45, 5),
          c % 2 === 0 ? coralMat : coralAltMat
        );
        coral.position.set(-1.2 + c * 0.58, 5.72, 0.08);
        coral.rotation.z = (c - 2) * 0.16;
        shelf.add(coral);
      }
      const kelpDrape = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 2.2, 2, 4), kelpMat);
      kelpDrape.position.set(-1.72, 4.15, 0.58);
      kelpDrape.rotation.z = 0.08;
      const baseCoral = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45), coralMat);
      baseCoral.scale.set(1.3, 0.8, 1);
      baseCoral.position.set(1.85, 0.4, 0.45);
      shelf.add(kelpDrape, baseCoral);
    } else {
      // SDG7 & SDG13: Surreal Dalí melting wax/frost cascades spilling off shelves (Images 3 & 4)
      const dripLocations: [number, number, number, number, number][] = [
        [-1.48, 4.95, 0.58, 1.35, 0.14],
        [1.52, 4.95, 0.58, 1.65, 0.18],
        [0.42, 3.9, 0.54, 1.05, 0.11],
        [1.76, 2.25, 0.54, 1.25, 0.15],
      ];
      dripLocations.forEach(([dx, dy, dz, len, rad]) => {
        const drip = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 7), meltMat);
        drip.rotation.x = Math.PI;
        drip.position.set(dx, dy - len * 0.5, dz);
        shelf.add(drip);
      });
      const puddle = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 0.12, 10), meltMat);
      puddle.position.set(1.35, 0.06, 0.65);
      shelf.add(puddle);
    }

    const bookGlowRing = new THREE.Mesh(ringGeo, ringMat);
    bookGlowRing.rotation.x = -Math.PI / 2;
    bookGlowRing.position.y = 0.04;
    shelf.add(bookGlowRing);

    scene.add(shelf);
  });
}

export interface FloatingPropEntry {
  mesh: THREE.Object3D;
  baseY: number;
  speed: number;
  phase: number;
}

/**
 * Builds the theme-specific surreal Dalí-esque objects suspended from thin sky threads
 * seen in all 4 reference paintings.
 */
export function buildFloatingSkyRelics(
  scene: THREE.Scene,
  sdg: SdgCode
): FloatingPropEntry[] {
  const floatingProps: FloatingPropEntry[] = [];

  const propWoodMat = new THREE.MeshStandardMaterial({ color: '#5c3c22', roughness: 0.78 });
  const propBrassMat = new THREE.MeshStandardMaterial({
    color: '#c99f4d',
    roughness: 0.28,
    metalness: 0.85,
  });
  const propGlassMat = new THREE.MeshStandardMaterial({
    color: '#bde4ec',
    transparent: true,
    opacity: 0.45,
    roughness: 0.12,
    metalness: 0.1,
  });
  const propBoneMat = new THREE.MeshStandardMaterial({ color: '#e2d7c1', roughness: 0.6 });
  const propRedMat = new THREE.MeshStandardMaterial({
    color: '#b83225',
    emissive: '#75150c',
    emissiveIntensity: 0.38,
  });
  const filamentMat = new THREE.MeshStandardMaterial({
    color: '#ffe89e',
    emissive: '#ffaa2b',
    emissiveIntensity: 1.8,
  });
  const mossMat = new THREE.MeshStandardMaterial({ color: '#467a34', roughness: 0.85 });
  const stringMat = new THREE.MeshBasicMaterial({
    color: '#3a322a',
    transparent: true,
    opacity: 0.55,
  });
  const clothBannerMat = new THREE.MeshStandardMaterial({
    color: sdg === 'SDG14' ? '#365863' : '#735b43',
    roughness: 0.92,
    side: THREE.DoubleSide,
  });

  const threadGeo = new THREE.CylinderGeometry(0.015, 0.015, 24, 4);

  // Tattered banner custom silhouette
  const bannerShape = new THREE.Shape();
  bannerShape.moveTo(-0.75, 1.0);
  bannerShape.lineTo(0.75, 1.0);
  bannerShape.lineTo(0.72, -0.85);
  bannerShape.lineTo(0.42, -0.45);
  bannerShape.lineTo(0.18, -1.05);
  bannerShape.lineTo(-0.08, -0.55);
  bannerShape.lineTo(-0.36, -0.95);
  bannerShape.lineTo(-0.72, -0.42);
  bannerShape.closePath();
  const tatteredClothGeo = new THREE.ShapeGeometry(bannerShape);

  for (let i = 0; i < 10; i++) {
    const itemGroup = new THREE.Group();
    const angle = -2.48 + (i / 9) * 1.82;
    const radius = 13.8 + (i % 3) * 4.0;
    const baseY = 9.0 + (i % 4) * 1.45;
    itemGroup.position.set(
      Math.cos(angle) * radius * 0.96,
      baseY,
      Math.sin(angle) * radius * 0.65 - 6
    );

    const thread = new THREE.Mesh(threadGeo, stringMat);
    thread.position.y = 12.2;
    itemGroup.add(thread);

    if (i === 0 || (i === 9 && sdg !== 'SDG15')) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.0, 6), propWoodMat);
      rod.rotation.z = Math.PI / 2;
      rod.position.y = 1.02;
      const cloth = new THREE.Mesh(tatteredClothGeo, clothBannerMat);
      itemGroup.add(rod, cloth);
    } else if (sdg === 'SDG7') {
      // Image 3: Pressure gauges, glowing lightbulbs, open wooden drawers, skull
      if (i % 4 === 1) {
        // Glass lightbulb with glowing filament
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 12), propGlassMat);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.42, 10), propBrassMat);
        cap.position.y = 0.62;
        const fil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12), filamentMat);
        itemGroup.add(bulb, cap, fil);
      } else if (i % 4 === 2) {
        // Brass pressure gauge with needle & dripping pipe
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.84, 0.24, 16), propBrassMat);
        rim.rotation.x = Math.PI / 2;
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.72, 16), propBoneMat);
        face.position.z = 0.13;
        const needle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.58, 0.04), propRedMat);
        needle.position.set(0.08, 0.08, 0.16);
        needle.rotation.z = -0.6;
        const valvePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.04, 0.85, 6), propBrassMat);
        valvePipe.position.y = -1.1;
        itemGroup.add(rim, face, needle, valvePipe);
      } else if (i % 4 === 3) {
        // Wooden cabinet with open drawer & drip
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.0), propWoodMat);
        const ajarDrawer = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 0.85), propWoodMat);
        ajarDrawer.position.set(0, -0.15, 0.48);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), propBrassMat);
        knob.position.set(0, -0.15, 0.94);
        const drip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 6), propWoodMat);
        drip.rotation.x = Math.PI;
        drip.position.set(0.3, -0.72, 0.2);
        itemGroup.add(box, ajarDrawer, knob, drip);
      } else {
        // Melting pocket watch
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.8, 0.2, 16), propBrassMat);
        rim.rotation.x = Math.PI / 2;
        rim.scale.set(0.82, 1.35, 1);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.74, 16), propBoneMat);
        face.position.z = 0.11;
        face.scale.set(0.82, 1.35, 1);
        itemGroup.add(rim, face);
      }
    } else if (sdg === 'SDG13') {
      // Image 4: Giant thermometers, melting clocks, drawers, floating bones
      if (i % 4 === 1) {
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.0, 0.12), propBoneMat);
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.55, 8), propRedMat);
        tube.position.z = 0.09;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), propRedMat);
        bulb.position.set(0, -0.82, 0.1);
        const meltTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 6), propBoneMat);
        meltTip.rotation.x = Math.PI;
        meltTip.position.y = -1.25;
        itemGroup.add(board, tube, bulb, meltTip);
      } else if (i % 4 === 2) {
        // Melting Dalí clock
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.8, 0.22, 16), propBrassMat);
        rim.rotation.x = Math.PI / 2;
        rim.scale.set(0.84, 1.35, 1);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.74, 16), propBoneMat);
        face.position.z = 0.12;
        face.scale.set(0.84, 1.35, 1);
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.04), propWoodMat);
        hand.position.set(0, 0.12, 0.15);
        hand.rotation.z = 0.5;
        itemGroup.add(rim, face, hand);
      } else if (i % 4 === 3) {
        // Floating open drawer
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 1.0), propWoodMat);
        const drawer = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 0.8), propWoodMat);
        drawer.position.set(0, -0.15, 0.45);
        itemGroup.add(box, drawer);
      } else {
        // Floating bone
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.5, 8), propBoneMat);
        shaft.rotation.z = Math.PI / 3;
        [-0.65, 0.65].forEach((bx) => {
          const jointA = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), propBoneMat);
          jointA.position.set(bx, bx * 0.56 + 0.1, 0);
          const jointB = jointA.clone();
          jointB.position.y -= 0.2;
          itemGroup.add(jointA, jointB);
        });
        itemGroup.add(shaft);
      }
    } else if (sdg === 'SDG14') {
      // Image 2: Messages in bottles, melting compasses, fish skeletons
      if (i % 3 === 0) {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.3, 12), propGlassMat);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.42, 10), propGlassMat);
        neck.position.y = 0.84;
        const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.2, 8), propWoodMat);
        cork.position.y = 1.08;
        const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.85, 8), propBoneMat);
        scroll.rotation.z = 0.25;
        itemGroup.add(body, neck, cork, scroll);
      } else if (i % 3 === 1) {
        // Articulated fish skeleton
        const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 1.9, 8), propBoneMat);
        spine.rotation.z = Math.PI / 2;
        itemGroup.add(spine);
        for (let r = -2; r <= 2; r++) {
          const rib = new THREE.Mesh(
            new THREE.TorusGeometry(0.28 - Math.abs(r) * 0.04, 0.036, 6, 10, Math.PI),
            propBoneMat
          );
          rib.position.x = r * 0.26;
          rib.rotation.y = Math.PI / 2;
          itemGroup.add(rib);
        }
        const skull = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.48, 6), propBoneMat);
        skull.rotation.z = -Math.PI / 2;
        skull.position.x = 1.08;
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.4, 4), propBoneMat);
        tail.rotation.z = Math.PI / 2;
        tail.position.x = -1.05;
        itemGroup.add(skull, tail);
      } else {
        // Melting pocket compass
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.82, 0.2, 16), propBrassMat);
        rim.rotation.x = Math.PI / 2;
        rim.scale.set(0.86, 1.3, 1);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.75, 16), propBoneMat);
        face.position.z = 0.11;
        face.scale.set(0.86, 1.3, 1);
        const needle = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), propRedMat);
        needle.scale.set(0.45, 2.2, 0.2);
        needle.position.z = 0.14;
        itemGroup.add(rim, face, needle);
      }
    } else {
      // SDG15 (Image 1): Gnarled tree branches, open mossy wooden drawers, antique hourglasses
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
        for (let p = 0; p < 3; p++) {
          const ang = (p / 3) * Math.PI * 2;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.44, 6), propWoodMat);
          post.position.set(Math.cos(ang) * 0.46, 0, Math.sin(ang) * 0.46);
          itemGroup.add(post);
        }
        itemGroup.add(topPlate, botPlate, glassTop, glassBot);
      } else if (i % 3 === 1) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.0), propWoodMat);
        const drawer = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.35, 0.8), propWoodMat);
        drawer.position.set(0, -0.15, 0.48);
        const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46), mossMat);
        moss.scale.set(1.55, 0.48, 1.15);
        moss.position.y = 0.54;
        itemGroup.add(box, drawer, moss);
      } else {
        const mainBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 2.2, 8), propWoodMat);
        mainBranch.rotation.z = Math.PI / 3;
        const twig1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.0, 6), propWoodMat);
        twig1.position.set(0.3, 0.35, 0);
        twig1.rotation.z = -0.35;
        const twig2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.8, 6), propWoodMat);
        twig2.position.set(-0.35, -0.25, 0.15);
        twig2.rotation.z = 0.8;
        itemGroup.add(mainBranch, twig1, twig2);
      }
    }

    scene.add(itemGroup);
    floatingProps.push({
      mesh: itemGroup,
      baseY,
      speed: 0.72 + (i % 3) * 0.22,
      phase: i * 1.15,
    });
  }

  return floatingProps;
}

/**
 * Adds subtle theme-accurate environmental ground accents around the ritual circle or distant sands
 * (e.g., sea-salt/ice crystals around SDG14 ritual circle, buried skeletal relic in SDG7 desert).
 */
export function buildArenaExtraProps(scene: THREE.Scene, sdg: SdgCode) {
  if (sdg === 'SDG14') {
    const saltCrystalGeo = new THREE.OctahedronGeometry(0.16, 0);
    const saltMat = new THREE.MeshStandardMaterial({
      color: '#e6f7fa',
      emissive: '#78d2e0',
      emissiveIntensity: 0.35,
      roughness: 0.15,
      metalness: 0.25,
    });
    const inst = new THREE.InstancedMesh(saltCrystalGeo, saltMat, 26);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + (i % 3) * 0.15;
      const r = 3.7 + (i % 4) * 0.28;
      dummy.position.set(BOSS_POS.x + Math.cos(a) * r, 0.08, BOSS_POS.z + Math.sin(a) * r);
      dummy.rotation.set(i * 0.5, i * 1.1, i * 0.3);
      dummy.scale.set(0.7 + (i % 3) * 0.45, 0.5 + (i % 2) * 0.4, 0.7 + (i % 3) * 0.35);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    scene.add(inst);
  } else if (sdg === 'SDG7') {
    // Half-buried skeletal relic resting in background desert sand (Image 3)
    const boneMat = new THREE.MeshStandardMaterial({ color: '#ddd2bc', roughness: 0.68 });
    const relicGroup = new THREE.Group();
    relicGroup.position.set(16.5, 0.12, -16.5);
    relicGroup.rotation.y = -0.5;
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 2.2, 7), boneMat);
    spine.rotation.z = Math.PI / 2;
    relicGroup.add(spine);
    for (let r = -2; r <= 2; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 6, 10, Math.PI), boneMat);
      rib.position.set(r * 0.24, 0.08, 0);
      rib.rotation.y = Math.PI / 2;
      relicGroup.add(rib);
    }
    scene.add(relicGroup);
  }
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
    new THREE.PlaneGeometry(2.2, 2.2),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.6,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  playerGroup.add(shadowPlane);

  const tunicMat = new THREE.MeshStandardMaterial({
    color: '#194f42',
    roughness: 0.65,
    metalness: 0.14,
  });
  const cloakMat = new THREE.MeshStandardMaterial({
    color: '#10362c',
    roughness: 0.78,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const armorGoldMat = new THREE.MeshStandardMaterial({
    color: '#e8c16d',
    roughness: 0.22,
    metalness: 0.88,
  });
  const darkLeatherMat = new THREE.MeshStandardMaterial({
    color: '#3a2a1d',
    roughness: 0.7,
    metalness: 0.16,
  });
  const bladeGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff2bd',
    emissive: '#f5bc42',
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });

  const bodyTiltGroup = new THREE.Group();
  playerGroup.add(bodyTiltGroup);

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

  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.82;
  bodyTiltGroup.add(torsoPivot);

  const tunicSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 0.58, 12), tunicMat);
  tunicSkirt.position.y = 0.12;
  tunicSkirt.castShadow = true;
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.68, 12), tunicMat);
  chest.position.y = 0.56;
  chest.castShadow = true;
  const breastplate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.42), armorGoldMat);
  breastplate.position.set(0, 0.62, 0.04);
  breastplate.castShadow = true;
  const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), bladeGlowMat);
  coreGem.position.set(0, 0.65, 0.27);
  torsoPivot.add(tunicSkirt, chest, breastplate, coreGem);

  [-1, 1].forEach((side) => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), armorGoldMat);
    pauldron.scale.set(1.18, 0.72, 1.0);
    pauldron.position.set(side * 0.45, 0.86, 0);
    pauldron.castShadow = true;
    torsoPivot.add(pauldron);
  });

  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.88, -0.22);
  const capeGeo = new THREE.PlaneGeometry(0.86, 1.34, 4, 6);
  capeGeo.translate(0, -0.67, 0);
  const capeMesh = new THREE.Mesh(capeGeo, cloakMat);
  capeMesh.castShadow = true;
  const capeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.04), armorGoldMat);
  capeTrim.position.set(0, -1.3, -0.01);
  capePivot.add(capeMesh, capeTrim);
  torsoPivot.add(capePivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.04, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), darkLeatherMat);
  head.position.y = 0.18;
  head.castShadow = true;
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.44, 10), tunicMat);
  hood.position.set(0, 0.34, -0.04);
  hood.rotation.x = -0.18;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.14), bladeGlowMat);
  visor.position.set(0, 0.18, 0.24);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 8, 20), bladeGlowMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 0.46;
  headPivot.add(head, hood, visor, crown);
  torsoPivot.add(headPivot);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.46, 0.82, 0);
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.56, 8), tunicMat);
  leftArm.position.y = -0.26;
  const buckler = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.07, 12), armorGoldMat);
  buckler.rotation.z = Math.PI / 2;
  buckler.position.set(-0.1, -0.42, 0.12);
  leftArmPivot.add(leftArm, buckler);
  torsoPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.46, 0.82, 0.04);
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.56, 8), tunicMat);
  rightArm.position.y = -0.26;
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.04, -0.45, 0.12);
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.038, 1.78, 8), armorGoldMat);
  staff.rotation.x = Math.PI / 2;
  staff.position.z = 0.48;
  const blade = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), bladeGlowMat);
  blade.scale.set(0.55, 0.35, 2.25);
  blade.position.z = 1.48;
  const guardRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 14), armorGoldMat);
  guardRing.position.z = 1.16;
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

      if (isMoving) {
        const targetAngle = Math.atan2(moveX, moveZ);
        let diff = targetAngle - facingAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const nextAngle = facingAngle + diff * (1 - Math.exp(-16 * dt));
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

      const legSwing = Math.sin(stridePhase) * 0.78 * smoothSpeed;
      leftLegPivot.rotation.x = legSwing;
      rightLegPivot.rotation.x = -legSwing;

      const strideLift = Math.abs(Math.sin(stridePhase)) * 0.18 * smoothSpeed;
      const idleBreath = Math.sin(elapsed * 3.1) * 0.03 * (1 - smoothSpeed);
      bodyTiltGroup.position.y = strideLift + idleBreath;

      if (hitRecoil > 0) hitRecoil = Math.max(0, hitRecoil - dt);
      const hitPitch = hitRecoil > 0 ? -Math.sin((hitRecoil / 0.35) * Math.PI) * 0.42 : 0;
      bodyTiltGroup.rotation.x = THREE.MathUtils.damp(
        bodyTiltGroup.rotation.x,
        smoothSpeed * 0.24 + hitPitch,
        14,
        dt
      );

      capePivot.rotation.x =
        0.14 +
        smoothSpeed * 0.56 +
        Math.sin(elapsed * (3.2 + smoothSpeed * 7.5)) * (0.06 + smoothSpeed * 0.14);

      leftArmPivot.rotation.x = -legSwing * 0.75 - 0.15;

      if (slashAnim > 0) {
        slashAnim = Math.max(0, slashAnim - dt);
        const progress = 1 - slashAnim / 0.36;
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

export interface HitMaterialEntry {
  mat: THREE.MeshStandardMaterial;
  baseEmissive: THREE.Color;
  baseIntensity: number;
}

export interface BossBuildResult {
  bossGroup: THREE.Group;
  hitMaterials: HitMaterialEntry[];
  auraRing: THREE.Mesh;
  projectileColor: string;
  projectileEmissive: string;
  animate: (
    elapsed: number,
    dt: number,
    state: {
      playerPos: THREE.Vector3;
      attackCharge: number;
      hitRecoil: number;
      victoryCollapse: number;
    }
  ) => void;
}

function registerHitMaterials(
  target: HitMaterialEntry[],
  ...mats: THREE.MeshStandardMaterial[]
) {
  for (const mat of mats) {
    target.push({
      mat,
      baseEmissive: mat.emissive.clone(),
      baseIntensity: mat.emissiveIntensity,
    });
  }
}

export function buildThemeBoss(sdg: SdgCode, shadowTex: THREE.CanvasTexture): BossBuildResult {
  const bossGroup = new THREE.Group();
  bossGroup.position.copy(BOSS_POS);
  const hitMaterials: HitMaterialEntry[] = [];

  const bossContact = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 4.6),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  bossContact.rotation.x = -Math.PI / 2;
  bossContact.position.y = 0.03;
  bossGroup.add(bossContact);

  const bodyRoot = new THREE.Group();
  bossGroup.add(bodyRoot);

  // =====================================================================
  // SDG 7: 過載與黑煙魔君 (Image 3 — Steampunk Colossus with Solar Core,
  //        Dual Barrels, Wind-Turbine Blades & Coiled Cables)
  // =====================================================================
  if (sdg === 'SDG7') {
    const coalIronMat = new THREE.MeshStandardMaterial({
      color: '#25262d',
      roughness: 0.42,
      metalness: 0.78,
    });
    const weatheredSteelMat = new THREE.MeshStandardMaterial({
      color: '#5a6068',
      roughness: 0.55,
      metalness: 0.62,
    });
    const rustBarrelMat = new THREE.MeshStandardMaterial({
      color: '#9c4b22',
      roughness: 0.6,
      metalness: 0.42,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d9a84c',
      roughness: 0.24,
      metalness: 0.88,
    });
    const bladeWhiteMat = new THREE.MeshStandardMaterial({
      color: '#dce2e6',
      roughness: 0.38,
      metalness: 0.28,
    });
    const solarCoreMat = new THREE.MeshStandardMaterial({
      color: '#ffe073',
      emissive: '#ff961a',
      emissiveIntensity: 2.5,
      roughness: 0.14,
    });
    const cableMat = new THREE.MeshStandardMaterial({
      color: '#18181c',
      roughness: 0.72,
      metalness: 0.2,
    });
    const smokeMat = new THREE.MeshStandardMaterial({
      color: '#34333a',
      transparent: true,
      opacity: 0.55,
      roughness: 0.95,
    });
    registerHitMaterials(hitMaterials, coalIronMat, rustBarrelMat, weatheredSteelMat);

    // Tattered jagged battle skirt (Image 3)
    const skirtBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.35, 1.95, 12),
      weatheredSteelMat
    );
    skirtBase.position.y = 1.02;
    skirtBase.castShadow = true;
    bodyRoot.add(skirtBase);
    for (let s = 0; s < 8; s++) {
      const ang = (s / 8) * Math.PI * 2;
      const plate = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.75, 4), coalIronMat);
      plate.rotation.x = Math.PI;
      plate.position.set(Math.sin(ang) * 1.15, 0.95, Math.cos(ang) * 1.15);
      plate.rotation.z = -Math.sin(ang) * 0.22;
      plate.castShadow = true;
      bodyRoot.add(plate);
    }

    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 2.0;
    bodyRoot.add(torsoPivot);

    // Sculpted broad armored breastplate
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 0.82, 1.65, 12), brassMat);
    torso.scale.set(1.05, 1, 0.74);
    torso.position.y = 0.76;
    torso.castShadow = true;
    torsoPivot.add(torso);

    const coreBezel = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.09, 10, 24), brassMat);
    coreBezel.position.set(0, 0.84, 0.72);
    const coreGlow = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), solarCoreMat);
    coreGlow.position.set(0, 0.84, 0.68);
    torsoPivot.add(coreBezel, coreGlow);

    // Broad asymmetric dark iron pauldrons
    [-1, 1].forEach((side) => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), coalIronMat);
      pauldron.scale.set(1.25, 0.78, 1.05);
      pauldron.position.set(side * 1.24, 1.38, 0);
      pauldron.castShadow = true;
      torsoPivot.add(pauldron);
    });

    // Dual back industrial drums (one black, one rusty orange — Image 3)
    const drumL = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.38, 14), coalIronMat);
    drumL.position.set(-0.36, 1.55, -0.78);
    drumL.rotation.z = 0.14;
    drumL.castShadow = true;
    const drumR = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 1.42, 14), rustBarrelMat);
    drumR.position.set(0.48, 1.48, -0.76);
    drumR.rotation.z = -0.2;
    drumR.castShadow = true;
    torsoPivot.add(drumL, drumR);

    // Giant 4-blade wind turbine X-cross mounted behind shoulders (Image 3)
    const turbineHub = new THREE.Group();
    turbineHub.position.set(0, 1.45, -0.55);
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + Math.PI / 4;
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = ang;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.35, 0.08), bladeWhiteMat);
      blade.position.y = 1.35;
      blade.castShadow = true;
      bladePivot.add(blade);
      turbineHub.add(bladePivot);
    }
    torsoPivot.add(turbineHub);

    // Coiled industrial power cables around waist & arms
    const cableCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.98, 0.05, 0.6),
        new THREE.Vector3(0, -0.14, 0.85),
        new THREE.Vector3(0.98, 0.16, 0.55),
        new THREE.Vector3(0.9, 0.35, -0.68),
        new THREE.Vector3(-0.9, 0.25, -0.68),
      ],
      true
    );
    torsoPivot.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 28, 0.08, 8, true), cableMat));

    // Slotted iron knight helm with fiery amber eye slits
    const headPivot = new THREE.Group();
    headPivot.position.y = 1.94;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.78, 10), coalIronMat);
    const hatRim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 14), brassMat);
    hatRim.position.y = 0.36;
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.45, 0.62), coalIronMat);
    crest.position.y = 0.42;
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.08), solarCoreMat);
    eyeL.position.set(-0.15, 0.08, 0.44);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.15;
    headPivot.add(head, hatRim, crest, eyeL, eyeR);
    torsoPivot.add(headPivot);

    const puffs: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24 + i * 0.06, 8, 8), smokeMat);
      puff.position.set(-0.3 + 0.05 * i, 1.2 + i * 0.45, -0.55 - 0.08 * i);
      headPivot.add(puff);
      puffs.push(puff);
    }

    // Spiked Sun-Reactor Staff
    const staffArmPivot = new THREE.Group();
    staffArmPivot.position.set(-1.38, 1.32, 0.3);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 4.4, 8), coalIronMat);
    shaft.position.y = -0.35;
    const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 14), solarCoreMat);
    sunOrb.position.y = 2.02;
    const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.045, 8, 20), brassMat);
    sunRing.position.y = 2.02;
    for (let sp = 0; sp < 8; sp++) {
      const sa = (sp / 8) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 4), brassMat);
      spike.position.set(Math.cos(sa) * 0.56, 2.02 + Math.sin(sa) * 0.56, 0);
      spike.rotation.z = sa - Math.PI / 2;
      staffArmPivot.add(spike);
    }
    staffArmPivot.add(shaft, sunOrb, sunRing);
    torsoPivot.add(staffArmPivot);

    const offArmPivot = new THREE.Group();
    offArmPivot.position.set(1.32, 1.22, 0.22);
    const offArm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 1.35, 8), cableMat);
    offArm.position.y = -0.58;
    const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.32), coalIronMat);
    gauntlet.position.y = -1.25;
    offArmPivot.add(offArm, gauntlet);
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

        const hover =
          Math.sin(elapsed * 2.2) * 0.14 + state.attackCharge * 0.34 + state.victoryCollapse * 3.5;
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
        turbineHub.rotation.z += dt * (0.45 + state.attackCharge * 1.8);
        puffs.forEach((p, idx) => {
          const cycle = (elapsed * 0.65 + idx * 0.25) % 1;
          p.position.y = 1.15 + cycle * 1.8;
          p.position.x = -0.3 + Math.sin(elapsed * 1.8 + idx) * 0.22;
          p.scale.setScalar(0.75 + cycle * 0.9);
        });
      },
    };
  }

  // =====================================================================
  // SDG 13: 極端天災魔君 (Image 4 — 50/50 Split Volcanic Magma & Glacial Ice
  //         with Volumetric Storm Cloud Shoulder & Spinning Weathervane Crown)
  // =====================================================================
  if (sdg === 'SDG13') {
    const lavaRockMat = new THREE.MeshStandardMaterial({
      color: '#2a1612',
      roughness: 0.72,
      metalness: 0.22,
    });
    const magmaGlowMat = new THREE.MeshStandardMaterial({
      color: '#ff7b24',
      emissive: '#ff3b00',
      emissiveIntensity: 2.6,
      roughness: 0.2,
    });
    const iceCrystalMat = new THREE.MeshStandardMaterial({
      color: '#9ee8ff',
      emissive: '#2297d1',
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.22,
      transparent: true,
      opacity: 0.9,
    });
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#7f9aad',
      roughness: 0.94,
      metalness: 0.02,
    });
    const vaneBrassMat = new THREE.MeshStandardMaterial({
      color: '#a8763e',
      roughness: 0.38,
      metalness: 0.78,
    });
    const flameMat = new THREE.MeshStandardMaterial({
      color: '#ffe57f',
      emissive: '#ff9514',
      emissiveIntensity: 2.4,
      roughness: 0.15,
    });
    registerHitMaterials(hitMaterials, lavaRockMat, iceCrystalMat);

    // Split elemental lower legs & armored skirt
    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 2.0, 8), lavaRockMat);
    leftLeg.position.set(-0.46, 1.0, 0);
    leftLeg.castShadow = true;
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 2.0, 8), iceCrystalMat);
    rightLeg.position.set(0.46, 1.0, 0);
    rightLeg.castShadow = true;
    const lavaHip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 1.1, 1.2, 8, 1, false, Math.PI, Math.PI),
      lavaRockMat
    );
    lavaHip.position.y = 1.45;
    const iceHip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 1.1, 1.2, 8, 1, false, 0, Math.PI),
      iceCrystalMat
    );
    iceHip.position.y = 1.45;
    bodyRoot.add(leftLeg, rightLeg, lavaHip, iceHip);

    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 2.0;
    bodyRoot.add(torsoPivot);

    const leftTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 1.65, 8, 1, false, Math.PI, Math.PI), lavaRockMat);
    leftTorso.scale.set(1.25, 1, 0.92);
    leftTorso.position.y = 0.78;
    leftTorso.castShadow = true;
    const rightTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 1.65, 8, 1, false, 0, Math.PI), iceCrystalMat);
    rightTorso.scale.set(1.25, 1, 0.92);
    rightTorso.position.y = 0.78;
    rightTorso.castShadow = true;
    torsoPivot.add(leftTorso, rightTorso);

    // Glowing magma fissure veins across the left chest/shoulder
    for (let v = 0; v < 5; v++) {
      const fissure = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.14), magmaGlowMat);
      fissure.position.set(-0.34 - (v % 2) * 0.16, 0.3 + v * 0.28, 0.46);
      fissure.rotation.z = (v % 2 === 0 ? 1 : -1) * 0.45;
      torsoPivot.add(fissure);
    }

    // Molten volcanic shoulder spikes
    for (let i = 0; i < 4; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.78, 5), magmaGlowMat);
      spike.position.set(-0.88 - (i % 2) * 0.16, 0.45 + i * 0.38, 0.08);
      spike.rotation.z = 0.78;
      torsoPivot.add(spike);
    }

    // Glacial crystalline spikes & billowing storm cloud on right shoulder (Image 4)
    for (let i = 0; i < 4; i++) {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.95, 5), iceCrystalMat);
      shard.position.set(0.88 + (i % 2) * 0.18, 1.25 + i * 0.26, -0.05);
      shard.rotation.z = -0.62 - i * 0.1;
      torsoPivot.add(shard);
    }

    const stormCluster = new THREE.Group();
    const cloudOffsets: [number, number, number, number][] = [
      [1.05, 1.48, 0.08, 0.46],
      [1.46, 1.56, 0.2, 0.42],
      [1.24, 1.12, -0.18, 0.38],
      [0.88, 1.72, -0.1, 0.34],
      [1.56, 1.24, -0.05, 0.32],
    ];
    cloudOffsets.forEach(([cx, cy, cz, cr]) => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), cloudMat);
      puff.position.set(cx, cy, cz);
      stormCluster.add(puff);
    });
    torsoPivot.add(stormCluster);

    // Split Head + Curved Horns + Spinning Weathervane Crown
    const headPivot = new THREE.Group();
    headPivot.position.y = 1.98;
    const leftHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 12, 12, Math.PI, Math.PI),
      lavaRockMat
    );
    const rightHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 12, 12, 0, Math.PI),
      iceCrystalMat
    );
    const lavaEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), magmaGlowMat);
    lavaEye.position.set(-0.17, 0.05, 0.42);
    const frostEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), iceCrystalMat);
    frostEye.position.set(0.17, 0.05, 0.42);

    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.72, 6), lavaRockMat);
    hornL.position.set(-0.34, 0.56, 0);
    hornL.rotation.z = 0.38;
    const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.72, 6), iceCrystalMat);
    hornR.position.set(0.34, 0.56, 0);
    hornR.rotation.z = -0.38;

    const crownPivot = new THREE.Group();
    crownPivot.position.y = 0.85;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 6), vaneBrassMat);
    const crossA = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.06), vaneBrassMat);
    crossA.position.y = 0.14;
    const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.18), vaneBrassMat);
    crossB.position.y = 0.14;
    const vaneArrow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 4), vaneBrassMat);
    vaneArrow.rotation.z = -Math.PI / 2;
    vaneArrow.position.set(0.36, 0.45, 0);
    const vaneTail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.04), vaneBrassMat);
    vaneTail.position.set(-0.32, 0.45, 0);
    crownPivot.add(mast, crossA, crossB, vaneArrow, vaneTail);

    headPivot.add(leftHead, rightHead, lavaEye, frostEye, hornL, hornR, crownPivot);
    torsoPivot.add(headPivot);

    // Volcanic Staff topped with Blazing Flame Crystal
    const staffArmPivot = new THREE.Group();
    staffArmPivot.position.set(-1.32, 1.25, 0.35);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 4.2, 8), lavaRockMat);
    shaft.position.y = -0.35;
    const flameCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), flameMat);
    flameCore.scale.set(0.8, 1.65, 0.8);
    flameCore.position.y = 2.02;
    const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65, 5), magmaGlowMat);
    flameL.position.set(-0.12, 2.25, 0);
    flameL.rotation.z = 0.25;
    const flameR = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.68, 5), flameMat);
    flameR.position.set(0.12, 2.35, 0);
    flameR.rotation.z = -0.25;
    staffArmPivot.add(shaft, flameCore, flameL, flameR);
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

        bodyRoot.position.y =
          Math.sin(elapsed * 2.4) * 0.16 + state.attackCharge * 0.36 + state.victoryCollapse * 3.5;
        bodyRoot.rotation.x = state.attackCharge * 0.2 - state.hitRecoil * 0.32;
        if (state.victoryCollapse > 0) {
          bodyRoot.rotation.y += dt * 8 * state.victoryCollapse;
          bodyRoot.scale.setScalar(Math.max(0.05, 1 - state.victoryCollapse * 0.85));
        }

        staffArmPivot.rotation.x = -0.2 - state.attackCharge * 0.8 + Math.sin(elapsed * 2.5) * 0.1;
        crownPivot.rotation.y += dt * (1.5 + state.attackCharge * 3.8);
        flameCore.rotation.y += dt * 3.0;
        stormCluster.position.y = Math.sin(elapsed * 1.9) * 0.08;
      },
    };
  }

  // =====================================================================
  // SDG 14: 潮汐與珊瑚女神 (Image 2 — Flowing Cerulean Hair, Coral Tiara,
  //         Translucent Sea-Silk Gown, & Water-Ribbon Trident)
  // =====================================================================
  if (sdg === 'SDG14') {
    const deepTealRobeMat = new THREE.MeshStandardMaterial({
      color: '#196973',
      roughness: 0.38,
      metalness: 0.18,
    });
    const seafoamSilkMat = new THREE.MeshStandardMaterial({
      color: '#88f5eb',
      emissive: '#1e858f',
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.72,
      roughness: 0.22,
      side: THREE.DoubleSide,
    });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#c4e6ea', roughness: 0.38, metalness: 0.06 });
    const hairGlowMat = new THREE.MeshStandardMaterial({
      color: '#4de8f0',
      emissive: '#18b8d4',
      emissiveIntensity: 1.35,
      roughness: 0.22,
    });
    const coralMat = new THREE.MeshStandardMaterial({ color: '#f07c74', roughness: 0.5, metalness: 0.08 });
    const pearlMat = new THREE.MeshStandardMaterial({
      color: '#fff8ef',
      emissive: '#9eeaf5',
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.3,
    });
    const tentacleMat = new THREE.MeshStandardMaterial({
      color: '#a8f9ff',
      emissive: '#42d9ff',
      emissiveIntensity: 1.4,
      transparent: true,
      opacity: 0.82,
    });
    registerHitMaterials(hitMaterials, deepTealRobeMat, seafoamSilkMat);

    // Flared multi-layered sea-silk gown (LatheGeometry silhouette!)
    const gownPoints = [
      new THREE.Vector2(1.75, 0),
      new THREE.Vector2(1.38, 0.75),
      new THREE.Vector2(0.88, 1.75),
      new THREE.Vector2(0.48, 2.55),
      new THREE.Vector2(0.38, 3.05),
    ];
    const gown = new THREE.Mesh(new THREE.LatheGeometry(gownPoints, 18), deepTealRobeMat);
    gown.castShadow = true;
    const outerSilk = new THREE.Mesh(new THREE.LatheGeometry(gownPoints, 18), seafoamSilkMat);
    outerSilk.scale.set(1.12, 0.94, 1.12);
    bodyRoot.add(gown, outerSilk);

    // Coral & shell clusters adorning gown hem (Image 2)
    for (let c = 0; c < 6; c++) {
      const ang = (c / 6) * Math.PI * 1.4 - Math.PI * 0.2;
      const hemCoral = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22), coralMat);
      hemCoral.position.set(Math.sin(ang) * 1.45, 0.35 + (c % 2) * 0.22, Math.cos(ang) * 1.45);
      bodyRoot.add(hemCoral);
    }

    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 2.25;
    bodyRoot.add(torsoPivot);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.32, 12), deepTealRobeMat);
    torso.position.y = 0.68;
    torso.castShadow = true;
    torsoPivot.add(torso);

    [-1, 1].forEach((side) => {
      const drape = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), seafoamSilkMat);
      drape.scale.set(1.3, 0.62, 0.9);
      drape.position.set(side * 0.72, 1.2, 0);
      const shoulderCoral = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 5), coralMat);
      shoulderCoral.position.set(side * 0.62, 1.35, 0.15);
      shoulderCoral.rotation.z = side * -0.5;
      torsoPivot.add(drape, shoulderCoral);
    });

    const headPivot = new THREE.Group();
    headPivot.position.y = 1.72;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), skinMat);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), hairGlowMat);
    eyeL.position.set(-0.14, 0.04, 0.37);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.14;
    headPivot.add(head, eyeL, eyeR);

    // Sweeping dynamic wave-hair flowing sideways (Image 2!)
    const hairGroup = new THREE.Group();
    for (let h = 0; h < 5; h++) {
      const waveCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.05, 0.28 - h * 0.06, -0.05),
        new THREE.Vector3(0.85 + h * 0.22, 0.18 - h * 0.18, -0.15),
        new THREE.Vector3(1.65 + h * 0.25, -0.12 - h * 0.25, 0.08),
        new THREE.Vector3(2.25 + h * 0.2, 0.15 - h * 0.28, -0.18),
      ]);
      hairGroup.add(
        new THREE.Mesh(new THREE.TubeGeometry(waveCurve, 18, 0.14 - h * 0.018, 8, false), hairGlowMat)
      );
    }
    // Left side locks
    for (let h = 0; h < 2; h++) {
      const lockCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.22, 0.22 - h * 0.1, 0),
        new THREE.Vector3(-0.68 - h * 0.18, -0.35 - h * 0.22, 0.06),
        new THREE.Vector3(-0.85 - h * 0.15, -1.15 - h * 0.18, -0.12),
      ]);
      hairGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lockCurve, 14, 0.11, 7, false), hairGlowMat));
    }
    headPivot.add(hairGroup);

    // Coral & Pearl Crown
    const nautilus = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.075, 10, 18), pearlMat);
    nautilus.position.set(0, 0.52, 0.22);
    headPivot.add(nautilus);
    for (let c = -2; c <= 2; c++) {
      const coralBranch = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.72 - Math.abs(c) * 0.1, 6), coralMat);
      coralBranch.position.set(c * 0.22, 0.58, 0.06);
      coralBranch.rotation.z = -c * 0.28;
      const coralTip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), pearlMat);
      coralTip.position.set(c * 0.34, 0.9 - Math.abs(c) * 0.08, 0.06);
      headPivot.add(coralBranch, coralTip);
    }
    torsoPivot.add(headPivot);

    // Pearl & Coral Trident wrapped in Bioluminescent Water Streams
    const tridentArmPivot = new THREE.Group();
    tridentArmPivot.position.set(-1.25, 1.05, 0.35);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 4.35, 10), pearlMat);
    shaft.position.y = -0.35;
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.12), coralMat);
    cross.position.y = 1.8;
    const centerProng = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.96, 8), pearlMat);
    centerProng.position.y = 2.3;
    const sideProngL = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.76, 8), coralMat);
    sideProngL.position.set(-0.42, 2.18, 0);
    const sideProngR = sideProngL.clone();
    sideProngR.position.x = 0.42;
    const centerPearl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), hairGlowMat);
    centerPearl.position.y = 1.82;
    tridentArmPivot.add(shaft, cross, centerProng, sideProngL, sideProngR, centerPearl);

    for (let t = 0; t < 2; t++) {
      const tentCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(t === 0 ? -0.18 : 0.18, 1.75, 0),
        new THREE.Vector3(t === 0 ? 0.28 : -0.28, 0.95, 0.2),
        new THREE.Vector3(t === 0 ? -0.25 : 0.25, 0, -0.18),
        new THREE.Vector3(0, -1.05, 0.15),
      ]);
      tridentArmPivot.add(new THREE.Mesh(new THREE.TubeGeometry(tentCurve, 18, 0.042, 6, false), tentacleMat));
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

        bodyRoot.position.y =
          Math.sin(elapsed * 2.1) * 0.2 + state.attackCharge * 0.38 + state.victoryCollapse * 3.5;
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

  // =====================================================================
  // SDG 15: 林野與大地女神 (Image 1 — Bark & Root Gown, Fern-Leaf Hair,
  //         Branching Stag Antlers with Flowers, Jade Crystal Staff)
  // =====================================================================
  const barkMat = new THREE.MeshStandardMaterial({ color: '#785735', roughness: 0.85, metalness: 0.06 });
  const robeBarkMat = new THREE.MeshStandardMaterial({ color: '#9c7847', roughness: 0.78, metalness: 0.05 });
  const amberVeinMat = new THREE.MeshStandardMaterial({
    color: '#ffbe4d',
    emissive: '#e08b19',
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });
  const vineLeafMat = new THREE.MeshStandardMaterial({ color: '#42853a', roughness: 0.72, metalness: 0.04 });
  const fernLeafMat = new THREE.MeshStandardMaterial({ color: '#5fa142', roughness: 0.68 });
  const flowerGoldMat = new THREE.MeshStandardMaterial({
    color: '#ffc636',
    emissive: '#cc8814',
    emissiveIntensity: 0.65,
    roughness: 0.32,
  });
  const seedCrystalMat = new THREE.MeshStandardMaterial({
    color: '#b8ffc4',
    emissive: '#4de870',
    emissiveIntensity: 2.2,
    roughness: 0.14,
  });
  const forestSkinMat = new THREE.MeshStandardMaterial({ color: '#ede0cc', roughness: 0.52 });
  registerHitMaterials(hitMaterials, barkMat, robeBarkMat, vineLeafMat);

  // Flowing pleated bark-and-root gown (Image 1)
  const barkGownPoints = [
    new THREE.Vector2(1.9, 0),
    new THREE.Vector2(1.42, 0.85),
    new THREE.Vector2(0.82, 1.85),
    new THREE.Vector2(0.46, 2.65),
    new THREE.Vector2(0.4, 3.08),
  ];
  const barkSkirt = new THREE.Mesh(new THREE.LatheGeometry(barkGownPoints, 16), robeBarkMat);
  barkSkirt.castShadow = true;
  bodyRoot.add(barkSkirt);

  // Sculpted flowing sleeve/root ridges
  for (let f = 0; f < 6; f++) {
    const ang = (f / 6) * Math.PI * 2;
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.8, 6), barkMat);
    ridge.position.set(Math.sin(ang) * 0.95, 1.35, Math.cos(ang) * 0.95);
    ridge.rotation.z = -Math.sin(ang) * 0.25;
    ridge.rotation.x = Math.cos(ang) * 0.25;
    ridge.castShadow = true;
    bodyRoot.add(ridge);
  }

  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 2.25;
  bodyRoot.add(torsoPivot);

  const barkTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 1.38, 12), robeBarkMat);
  barkTorso.position.y = 0.7;
  barkTorso.castShadow = true;
  torsoPivot.add(barkTorso);

  // Green vine waist belt & shoulder fern mantle (Image 1)
  const vineBelt = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 8, 20), vineLeafMat);
  vineBelt.rotation.x = Math.PI / 2;
  vineBelt.position.y = 0.08;
  torsoPivot.add(vineBelt);

  [-1, 1].forEach((side) => {
    const sleeveDrape = new THREE.Mesh(new THREE.ConeGeometry(0.44, 2.25, 8), robeBarkMat);
    sleeveDrape.position.set(side * 0.96, 0.05, 0);
    sleeveDrape.rotation.z = side * 0.26;
    sleeveDrape.castShadow = true;
    torsoPivot.add(sleeveDrape);

    const veinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.2, 1.1, 0.45),
      new THREE.Vector3(side * 0.42, 0.2, 0.62),
      new THREE.Vector3(side * 0.65, -0.9, 0.95),
      new THREE.Vector3(side * 0.85, -1.9, 1.32),
    ]);
    torsoPivot.add(new THREE.Mesh(new THREE.TubeGeometry(veinCurve, 16, 0.045, 6, false), vineLeafMat));
  });

  const headPivot = new THREE.Group();
  headPivot.position.y = 1.72;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 14), forestSkinMat);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), amberVeinMat);
  eyeL.position.set(-0.14, 0.04, 0.36);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.14;
  headPivot.add(head, eyeL, eyeR);

  // Lush leafy fern hair cascade + yellow wildflowers
  const hairVines = new THREE.Group();
  [-1, 1].forEach((side) => {
    for (let v = 0; v < 4; v++) {
      const vineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.2, 0.25 - v * 0.08, 0),
        new THREE.Vector3(side * (0.72 + v * 0.18), -0.35 - v * 0.18, -0.06),
        new THREE.Vector3(side * (1.02 + v * 0.16), -1.45 - v * 0.22, 0.08),
      ]);
      hairVines.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(vineCurve, 14, 0.12 - v * 0.012, 7, false),
          v % 2 === 0 ? vineLeafMat : fernLeafMat
        )
      );
      if (v < 3) {
        const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11), flowerGoldMat);
        blossom.position.set(side * (0.72 + v * 0.15), -0.42 - v * 0.38, 0.18);
        hairVines.add(blossom);
      }
    }
  });
  headPivot.add(hairVines);

  // Grand Multi-Pronged Stag Antlers + Flower Crown (Image 1)
  [-1, 1].forEach((side) => {
    const mainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.35, 7), barkMat);
    mainBeam.position.set(side * 0.48, 0.78, 0);
    mainBeam.rotation.z = side * -0.52;
    const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, 0.65, 6), barkMat);
    tine1.position.set(side * 0.66, 1.05, 0.08);
    tine1.rotation.z = side * 0.28;
    const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.048, 0.55, 6), barkMat);
    tine2.position.set(side * 0.94, 1.18, -0.05);
    tine2.rotation.z = side * -0.15;
    const crownFlower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12), flowerGoldMat);
    crownFlower.position.set(side * 0.24, 0.44, 0.3);
    headPivot.add(mainBeam, tine1, tine2, crownFlower);
  });
  torsoPivot.add(headPivot);

  // Twisted Gnarled Root-Staff cradling Jade Seed Crystal (Image 1)
  const staffArmPivot = new THREE.Group();
  staffArmPivot.position.set(-1.32, 1.05, 0.35);
  const woodShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 4.3, 8), barkMat);
  woodShaft.position.y = -0.35;
  const seedCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 1), seedCrystalMat);
  seedCrystal.scale.set(0.85, 1.45, 0.85);
  seedCrystal.position.y = 2.12;
  for (let p = 0; p < 3; p++) {
    const ang = (p / 3) * Math.PI * 2;
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.78, 6), barkMat);
    prong.position.set(Math.cos(ang) * 0.25, 2.02, Math.sin(ang) * 0.25);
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

      bodyRoot.position.y =
        Math.sin(elapsed * 2.0) * 0.16 + state.attackCharge * 0.34 + state.victoryCollapse * 3.5;
      bodyRoot.rotation.x = state.attackCharge * 0.16 - state.hitRecoil * 0.28;
      if (state.victoryCollapse > 0) {
        bodyRoot.rotation.y += dt * 8 * state.victoryCollapse;
        bodyRoot.scale.setScalar(Math.max(0.05, 1 - state.victoryCollapse * 0.85));
      }

      staffArmPivot.rotation.x = -0.15 - state.attackCharge * 0.72 + Math.sin(elapsed * 2.1) * 0.07;
      seedCrystal.rotation.y += dt * (1.8 + state.attackCharge * 4.5);
      seedCrystal.scale.set(
        0.85 * (1 + Math.sin(elapsed * 3.5) * 0.1 + state.attackCharge * 0.25),
        1.45 * (1 + Math.sin(elapsed * 3.5) * 0.1 + state.attackCharge * 0.25),
        0.85 * (1 + Math.sin(elapsed * 3.5) * 0.1 + state.attackCharge * 0.25)
      );
      hairVines.rotation.z = Math.sin(elapsed * 1.6) * 0.04;
    },
  };
}
