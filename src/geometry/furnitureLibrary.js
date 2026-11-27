import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getPBRMaterial, ensureAOUV } from '../materials/pbrMaterialLibrary.js';
import { DEFAULT_FURNITURE_CATALOG } from '../data/furnitureCatalog.js';

/**
 * PROFESSIONAL ARCHITECTURAL 3D FURNITURE LIBRARY
 * High-detail procedural models using RoundedBoxGeometry, LatheGeometry, TubeGeometry,
 * ExtrudeGeometry, synchronized PBR material maps, custom artwork/rug textures,
 * and grounded AO contact shadows. All models sit cleanly at Y = 0.
 */

// ---------------------------------------------------------------------------
// 1. MATERIAL PALETTE & CUSTOM CANVAS TEXTURES
// ---------------------------------------------------------------------------
let cachedPalette = null;
let cachedContactShadowTex = null;
let cachedArtTexture = null;
let cachedRugTexture = null;

function getContactShadowTexture() {
  if (cachedContactShadowTex) return cachedContactShadowTex;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 64);
  grad.addColorStop(0, 'rgba(10, 12, 16, 0.34)');
  grad.addColorStop(0.55, 'rgba(10, 12, 16, 0.14)');
  grad.addColorStop(1, 'rgba(10, 12, 16, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  cachedContactShadowTex = new THREE.CanvasTexture(canvas);
  return cachedContactShadowTex;
}

function getGalleryArtTexture() {
  if (cachedArtTexture) return cachedArtTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  // Warm linen gesso base
  ctx.fillStyle = '#efeae1';
  ctx.fillRect(0, 0, 512, 384);

  // Subtle canvas texture lines
  ctx.strokeStyle = 'rgba(180, 170, 155, 0.18)';
  for (let y = 0; y < 384; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Soft ochre & sage organic architectural washes
  ctx.fillStyle = '#d4c3aa';
  ctx.beginPath();
  ctx.arc(165, 190, 125, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#334e58';
  ctx.beginPath();
  ctx.roundRect(220, 75, 185, 220, 16);
  ctx.fill();

  ctx.fillStyle = '#b96543';
  ctx.beginPath();
  ctx.arc(340, 230, 72, 0, Math.PI * 2);
  ctx.fill();

  // Brushed gold leaf accent line
  ctx.strokeStyle = '#c89e4c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(85, 265);
  ctx.bezierCurveTo(185, 110, 315, 285, 430, 115);
  ctx.stroke();

  cachedArtTexture = new THREE.CanvasTexture(canvas);
  cachedArtTexture.colorSpace = THREE.SRGBColorSpace;
  return cachedArtTexture;
}

function getAreaRugTexture() {
  if (cachedRugTexture) return cachedRugTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Distressed ivory wool ground
  ctx.fillStyle = '#ded6c8';
  ctx.fillRect(0, 0, 512, 512);

  // Woven fiber grain
  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(120, 110, 95, 0.08)' : 'rgba(255, 252, 245, 0.1)';
    ctx.fillRect(0, y, 512, 1);
  }

  // Outer architectural border
  ctx.strokeStyle = '#5c5346';
  ctx.lineWidth = 18;
  ctx.strokeRect(24, 24, 464, 464);

  ctx.strokeStyle = '#9a8b77';
  ctx.lineWidth = 5;
  ctx.strokeRect(44, 44, 424, 424);

  // Subtle modern geometric medallion lines
  ctx.strokeStyle = 'rgba(65, 75, 86, 0.45)';
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const pad = 80 + i * 36;
    ctx.strokeRect(pad, pad, 512 - pad * 2, 512 - pad * 2);
  }

  // Warm rust accent diamond
  ctx.fillStyle = 'rgba(162, 86, 56, 0.35)';
  ctx.beginPath();
  ctx.moveTo(256, 175);
  ctx.lineTo(337, 256);
  ctx.lineTo(256, 337);
  ctx.lineTo(175, 256);
  ctx.closePath();
  ctx.fill();

  cachedRugTexture = new THREE.CanvasTexture(canvas);
  cachedRugTexture.colorSpace = THREE.SRGBColorSpace;
  cachedRugTexture.anisotropy = 8;
  return cachedRugTexture;
}

function getMats() {
  if (cachedPalette) return cachedPalette;

  cachedPalette = {
    // Woods (full PBR)
    woodWalnut: getPBRMaterial('dark_walnut'),
    woodOak: getPBRMaterial('natural_oak'),
    woodTeak: getPBRMaterial('teak'),
    woodDark: getPBRMaterial('matte_black_laminate'),
    woodWhite: getPBRMaterial('white_laminate'),
    woodGloss: getPBRMaterial('high_gloss_laminate'),
    woodVeneer: getPBRMaterial('natural_wood_veneer'),

    // Countertops & Stone
    marbleWhite: getPBRMaterial('calacatta_marble'),
    graniteBlack: getPBRMaterial('black_granite'),
    quartzWhite: getPBRMaterial('white_quartz'),
    quartzGrey: getPBRMaterial('grey_quartz'),
    solidSurface: getPBRMaterial('solid_surface'),

    // Fabrics & Upholstery (MeshPhysicalMaterial with sheen & weave)
    fabricBeige: getPBRMaterial('beige_linen'),
    fabricGrey: getPBRMaterial('cotton_fabric', '#66707a'),
    fabricBoucle: getPBRMaterial('textured_upholstery', '#e5ded2'),
    fabricNavy: getPBRMaterial('velvet', '#2c3d4f'),
    fabricTeal: getPBRMaterial('velvet', '#235954'),
    fabricTerracotta: getPBRMaterial('textured_upholstery', '#a95338'),
    fabricYellow: getPBRMaterial('velvet', '#b88b32'),
    fabricKidsBlue: getPBRMaterial('cotton_fabric', '#7ea8be'),
    fabricKidsPink: getPBRMaterial('cotton_fabric', '#c9939e'),
    leatherCognac: getPBRMaterial('leather'),

    // Metals & Glass
    metalBlack: getPBRMaterial('matte_black_metal'),
    metalBrass: getPBRMaterial('brushed_gold'),
    metalChrome: getPBRMaterial('chrome'),
    metalSteel: getPBRMaterial('stainless_steel'),
    glassClear: getPBRMaterial('clear_glass'),
    glassSmoked: getPBRMaterial('frosted_glass', '#a5b4c4'),

    // Ceramics, Foliage & Accents
    ceramicWhite: new THREE.MeshPhysicalMaterial({
      color: 0xf8f8f6,
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08
    }),
    ceramicMatte: new THREE.MeshStandardMaterial({
      color: 0xe6e0d6,
      roughness: 0.65,
      metalness: 0.02
    }),
    displayScreen: new THREE.MeshPhysicalMaterial({
      color: 0x090d14,
      roughness: 0.08,
      metalness: 0.3,
      clearcoat: 0.9,
      clearcoatRoughness: 0.05
    }),
    plantGreen: new THREE.MeshPhysicalMaterial({
      color: 0x2f5e42,
      roughness: 0.45,
      metalness: 0.02,
      clearcoat: 0.2,
      clearcoatRoughness: 0.4,
      side: THREE.DoubleSide
    }),
    plantLightGreen: new THREE.MeshPhysicalMaterial({
      color: 0x437a55,
      roughness: 0.48,
      metalness: 0.02,
      side: THREE.DoubleSide
    }),
    soilDark: new THREE.MeshStandardMaterial({ color: 0x36281e, roughness: 0.95 }),
    potTerracotta: new THREE.MeshStandardMaterial({ color: 0xa66346, roughness: 0.78 }),
    warmLightGlow: new THREE.MeshStandardMaterial({
      color: 0xfff3d1,
      emissive: 0xffd28a,
      emissiveIntensity: 2.2,
      roughness: 0.2
    }),
    artCanvasMat: new THREE.MeshStandardMaterial({
      map: getGalleryArtTexture(),
      roughness: 0.72,
      metalness: 0.02
    }),
    rugMat: new THREE.MeshPhysicalMaterial({
      map: getAreaRugTexture(),
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.35,
      sheenColor: new THREE.Color('#ece6dc'),
      sheenRoughness: 0.85
    }),
    mirrorGlass: new THREE.MeshPhysicalMaterial({
      color: 0xdce4ec,
      roughness: 0.03,
      metalness: 0.95,
      clearcoat: 1.0,
      envMapIntensity: 1.4
    })
  };

  return cachedPalette;
}

// ---------------------------------------------------------------------------
// 2. GEOMETRY & PLACEMENT HELPERS
// ---------------------------------------------------------------------------

function createMesh(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, slot = null) {
  ensureAOUV(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  if (rx) mesh.rotation.x = rx;
  if (ry) mesh.rotation.y = ry;
  if (rz) mesh.rotation.z = rz;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (slot) mesh.userData.materialSlot = slot;
  return mesh;
}

function addRoundedBox(group, w, h, d, radius, mat, x, y, z, rx = 0, ry = 0, rz = 0, slot = null) {
  const safeR = Math.min(radius, w * 0.45, h * 0.45, d * 0.45);
  const geo = new RoundedBoxGeometry(w, h, d, 3, safeR);
  const mesh = createMesh(geo, mat, x, y, z, rx, ry, rz, slot);
  group.add(mesh);
  return mesh;
}

function addTaperedLegs(group, w, d, h, topR = 0.024, botR = 0.015, mat = null, splay = 0.06) {
  const legMat = mat || getMats().metalBlack;
  const legGeo = new THREE.CylinderGeometry(topR, botR, h, 14);
  const ox = w / 2 - topR * 1.8;
  const oz = d / 2 - topR * 1.8;
  const y = h / 2;

  const corners = [
    [ox, oz, -splay, splay],
    [-ox, oz, -splay, -splay],
    [ox, -oz, splay, splay],
    [-ox, -oz, splay, -splay]
  ];
  corners.forEach(([lx, lz, rx, rz]) => {
    group.add(createMesh(legGeo, legMat, lx, y, lz, rx, 0, rz, 'metal'));
  });
}

function addThrowPillow(group, mat, x, y, z, ry = 0, tiltX = -0.25) {
  const pillowGeo = new RoundedBoxGeometry(0.42, 0.36, 0.14, 3, 0.055);
  group.add(createMesh(pillowGeo, mat, x, y, z, tiltX, ry, 0, 'fabric'));
}

function addContactShadow(group, width, depth) {
  const geo = new THREE.PlaneGeometry(width * 1.15, depth * 1.15);
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1
  });
  const shadowPlane = new THREE.Mesh(geo, mat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  shadowPlane.raycast = () => {}; // Never intercept click/drag raycasting
  shadowPlane.userData = { isContactShadow: true };
  group.add(shadowPlane);
}

function addBookStack(group, x, y, z, m, count = 4) {
  const colors = [m.fabricNavy, m.fabricTerracotta, m.fabricTeal, m.fabricBeige, m.woodWalnut];
  for (let i = 0; i < count; i++) {
    const bh = 0.19 + (i % 3) * 0.025;
    const bt = 0.032 + (i % 2) * 0.01;
    addRoundedBox(
      group,
      bt,
      bh,
      0.16,
      0.004,
      colors[i % colors.length],
      x + i * (bt + 0.004),
      y + bh / 2,
      z
    );
  }
}

function addCeramicVase(group, x, y, z, height = 0.24, radius = 0.065, mat = null) {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.65, 0),
    new THREE.Vector2(radius, height * 0.35),
    new THREE.Vector2(radius * 0.72, height * 0.75),
    new THREE.Vector2(radius * 0.42, height * 0.92),
    new THREE.Vector2(radius * 0.5, height),
    new THREE.Vector2(radius * 0.38, height),
    new THREE.Vector2(radius * 0.35, height * 0.85)
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  const mesh = createMesh(geo, mat || getMats().ceramicMatte, x, y, z);
  group.add(mesh);
}

function addGooseneckFaucet(group, x, y, z, mat, scale = 1.0) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.16 * scale, 0),
    new THREE.Vector3(0, 0.24 * scale, 0.06 * scale),
    new THREE.Vector3(0, 0.22 * scale, 0.14 * scale),
    new THREE.Vector3(0, 0.14 * scale, 0.16 * scale)
  ]);
  const tube = new THREE.TubeGeometry(curve, 18, 0.012 * scale, 10, false);
  group.add(createMesh(tube, mat, x, y, z, 0, 0, 0, 'metal'));
  group.add(createMesh(new THREE.CylinderGeometry(0.024 * scale, 0.026 * scale, 0.02 * scale, 16), mat, x, y + 0.01, z, 0, 0, 0, 'metal'));
}

function addSlattedFront(group, w, h, z, yCenter, slats, mat, depth = 0.018) {
  const step = w / slats;
  const slatW = step * 0.55;
  for (let i = 0; i < slats; i++) {
    const sx = -w / 2 + step * (i + 0.5);
    addRoundedBox(group, slatW, h, depth, 0.004, mat, sx, yCenter, z, 0, 0, 0, 'wood');
  }
}

// ---------------------------------------------------------------------------
// 3. LEGACY EXPORT PRESERVED FOR EXISTING CONSUMERS
// ---------------------------------------------------------------------------
export const FURNITURE_CATEGORIES = [
  { id: 'living', name: 'Living Room', icon: '🛋️' },
  { id: 'bedroom', name: 'Bedroom', icon: '🛏️' },
  { id: 'dining', name: 'Dining Room', icon: '🍽️' },
  { id: 'kitchen', name: 'Kitchen', icon: '🍳' },
  { id: 'office', name: 'Study & Home Office', icon: '💻' },
  { id: 'foyer', name: 'Entrance / Foyer', icon: '🚪' },
  { id: 'kids', name: "Kids' Room", icon: '🧸' },
  { id: 'decor', name: 'Decorative Elements', icon: '✨' }
];

export const FURNITURE_CATALOG = DEFAULT_FURNITURE_CATALOG;

/**
 * Applies user-selected PBR material overrides and optional color tint onto tagged sub-meshes of a furniture group.
 */
export function applyFurnitureMaterialOverrides(group, overrides = {}) {
  if (!group || !overrides) return;
  const colorTint = overrides.colorTint || null;
  group.traverse((child) => {
    if (!child.isMesh || child.userData?.isContactShadow) return;
    const slot = child.userData?.materialSlot;
    if (slot && overrides[slot]) {
      child.material = getPBRMaterial(overrides[slot], colorTint && slot === (overrides.tintSlot || 'fabric') ? colorTint : null);
    } else if (colorTint && slot === (overrides.tintSlot || 'fabric')) {
      const matId = overrides[slot] || (slot === 'wood' ? 'natural_oak' : slot === 'metal' ? 'brushed_gold' : slot === 'countertop' ? 'calacatta_marble' : 'beige_linen');
      child.material = getPBRMaterial(matId, colorTint);
    }
  });
}

// ---------------------------------------------------------------------------
// 4. HIGH-DETAIL PROCEDURAL 3D FURNITURE BUILDERS
// ---------------------------------------------------------------------------

export function createFurnitureMesh(typeId, materialOverrides = null) {
  const m = getMats();
  const group = new THREE.Group();
  group.name = `furniture_${typeId}`;

  switch (typeId) {
    // =======================================================================
    // LIVING ROOM
    // =======================================================================
    case 'sofa_3seater': {
      // Sculpted walnut plinth
      addRoundedBox(group, 2.2, 0.11, 0.88, 0.02, m.woodWalnut, 0, 0.19, 0, 0, 0, 0, 'wood');
      // 3 Plush beveled seat cushions
      for (let i = -1; i <= 1; i++) {
        addRoundedBox(group, 0.66, 0.17, 0.74, 0.045, m.fabricBeige, i * 0.67, 0.32, 0.04, 0, 0, 0, 'fabric');
        addRoundedBox(group, 0.64, 0.4, 0.18, 0.05, m.fabricBeige, i * 0.67, 0.59, -0.28, -0.12, 0, 0, 'fabric');
      }
      // Upholstered outer backrest & rolled arms
      addRoundedBox(group, 2.2, 0.54, 0.14, 0.035, m.fabricBeige, 0, 0.5, -0.37, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.18, 0.44, 0.86, 0.045, m.fabricBeige, -1.01, 0.45, 0.01, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.18, 0.44, 0.86, 0.045, m.fabricBeige, 1.01, 0.45, 0.01, 0, 0, 0, 'fabric');
      // Accent throw pillows
      addThrowPillow(group, m.fabricTerracotta, -0.78, 0.54, -0.14, 0.35);
      addThrowPillow(group, m.fabricNavy, 0.78, 0.54, -0.14, -0.35);
      addTaperedLegs(group, 2.08, 0.78, 0.14, 0.022, 0.013, m.metalBrass, 0.06);
      addContactShadow(group, 2.25, 0.95);
      break;
    }

    case 'sofa_sectional': {
      // Main 3-seat plinth + chaise plinth
      addRoundedBox(group, 2.5, 0.11, 0.92, 0.02, m.woodWalnut, 0, 0.19, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.94, 0.11, 0.92, 0.02, m.woodWalnut, 0.78, 0.19, 0.88, 0, 0, 0, 'wood');
      // Cushions
      addRoundedBox(group, 0.74, 0.17, 0.76, 0.045, m.fabricBoucle, -0.78, 0.32, 0.04, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.74, 0.17, 0.76, 0.045, m.fabricBoucle, -0.02, 0.32, 0.04, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.86, 0.17, 1.66, 0.045, m.fabricBoucle, 0.78, 0.32, 0.48, 0, 0, 0, 'fabric');
      // Backrest & back cushions
      addRoundedBox(group, 2.5, 0.54, 0.15, 0.035, m.fabricBoucle, 0, 0.5, -0.38, 0, 0, 0, 'fabric');
      for (let x of [-0.76, 0, 0.76]) {
        addRoundedBox(group, 0.72, 0.4, 0.18, 0.05, m.fabricBoucle, x, 0.59, -0.26, -0.14, 0, 0, 'fabric');
      }
      // Armrests
      addRoundedBox(group, 0.18, 0.44, 0.9, 0.045, m.fabricBoucle, -1.16, 0.45, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.18, 0.44, 1.78, 0.045, m.fabricBoucle, 1.16, 0.45, 0.44, 0, 0, 0, 'fabric');
      // Throw pillows
      addThrowPillow(group, m.fabricNavy, -0.92, 0.54, -0.1, 0.42);
      addThrowPillow(group, m.fabricTerracotta, 0.88, 0.54, -0.1, -0.35);
      addThrowPillow(group, m.fabricBeige, 0.05, 0.54, -0.12, 0.15);
      addTaperedLegs(group, 2.38, 0.82, 0.14, 0.022, 0.013, m.metalBlack, 0.05);
      addTaperedLegs(group, 0.82, 0.82, 0.14, 0.022, 0.013, m.metalBlack, 0.05);
      addContactShadow(group, 2.55, 1.85);
      break;
    }

    case 'loveseat': {
      addRoundedBox(group, 1.56, 0.1, 0.82, 0.02, m.woodWalnut, 0, 0.19, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.64, 0.16, 0.68, 0.04, m.fabricTeal, -0.33, 0.31, 0.04, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.64, 0.16, 0.68, 0.04, m.fabricTeal, 0.33, 0.31, 0.04, 0, 0, 0, 'fabric');
      addRoundedBox(group, 1.44, 0.44, 0.16, 0.045, m.fabricTeal, 0, 0.54, -0.3, -0.1, 0, 0, 'fabric');
      addRoundedBox(group, 0.14, 0.4, 0.8, 0.04, m.fabricTeal, -0.71, 0.42, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.14, 0.4, 0.8, 0.04, m.fabricTeal, 0.71, 0.42, 0, 0, 0, 0, 'fabric');
      addThrowPillow(group, m.fabricBeige, -0.45, 0.51, -0.14, 0.3);
      addTaperedLegs(group, 1.44, 0.72, 0.14, 0.02, 0.012, m.metalBrass, 0.06);
      addContactShadow(group, 1.6, 0.88);
      break;
    }

    case 'armchair': {
      addRoundedBox(group, 0.78, 0.07, 0.76, 0.02, m.woodOak, 0, 0.22, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.62, 0.15, 0.64, 0.045, m.fabricBoucle, 0, 0.32, 0.04, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.62, 0.46, 0.16, 0.05, m.fabricBoucle, 0, 0.58, -0.26, -0.16, 0, 0, 'fabric');
      addRoundedBox(group, 0.11, 0.36, 0.74, 0.035, m.woodOak, -0.36, 0.42, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.11, 0.36, 0.74, 0.035, m.woodOak, 0.36, 0.42, 0, 0, 0, 0, 'wood');
      addThrowPillow(group, m.fabricTerracotta, 0, 0.5, -0.12, 0.15);
      addTaperedLegs(group, 0.72, 0.7, 0.19, 0.022, 0.013, m.woodOak, 0.08);
      addContactShadow(group, 0.85, 0.85);
      break;
    }

    case 'recliner': {
      addRoundedBox(group, 0.88, 0.18, 0.92, 0.05, m.leatherCognac, 0, 0.24, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.64, 0.16, 0.72, 0.055, m.leatherCognac, 0, 0.39, 0.05, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.66, 0.64, 0.2, 0.06, m.leatherCognac, 0, 0.74, -0.3, -0.18, 0, 0, 'fabric');
      addRoundedBox(group, 0.16, 0.44, 0.88, 0.05, m.leatherCognac, -0.36, 0.45, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.16, 0.44, 0.88, 0.05, m.leatherCognac, 0.36, 0.45, 0, 0, 0, 0, 'fabric');
      group.add(createMesh(new THREE.CylinderGeometry(0.34, 0.36, 0.04, 28), m.metalBlack, 0, 0.02, 0, 0, 0, 0, 'metal'));
      group.add(createMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.16, 16), m.metalChrome, 0, 0.1, 0, 0, 0, 0, 'metal'));
      addContactShadow(group, 0.92, 0.98);
      break;
    }

    case 'ottoman': {
      group.add(createMesh(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 32), m.fabricBoucle, 0, 0.21, 0, 0, 0, 0, 'fabric'));
      group.add(createMesh(new THREE.TorusGeometry(0.33, 0.03, 12, 32), m.fabricBoucle, 0, 0.36, 0, Math.PI / 2, 0, 0, 'fabric'));
      group.add(createMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 32), m.fabricBoucle, 0, 0.37, 0, 0, 0, 0, 'fabric'));
      group.add(createMesh(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 28), m.woodWalnut, 0, 0.03, 0, 0, 0, 0, 'wood'));
      addContactShadow(group, 0.72, 0.72);
      break;
    }

    case 'coffee_table': {
      addRoundedBox(group, 1.2, 0.038, 0.62, 0.012, m.marbleWhite, 0, 0.43, 0, 0, 0, 0, 'countertop');
      addRoundedBox(group, 1.08, 0.022, 0.5, 0.008, m.woodWalnut, 0, 0.17, 0, 0, 0, 0, 'wood');
      // Brass frame bars
      addRoundedBox(group, 1.12, 0.02, 0.02, 0.004, m.metalBrass, 0, 0.4, 0.27, 0, 0, 0, 'metal');
      addRoundedBox(group, 1.12, 0.02, 0.02, 0.004, m.metalBrass, 0, 0.4, -0.27, 0, 0, 0, 'metal');
      addTaperedLegs(group, 1.14, 0.56, 0.41, 0.016, 0.013, m.metalBrass, 0);
      // Tabletop decor book + ceramic tray
      addRoundedBox(group, 0.28, 0.025, 0.2, 0.004, m.fabricNavy, -0.25, 0.462, 0.02);
      addCeramicVase(group, 0.24, 0.45, -0.05, 0.16, 0.048, m.ceramicMatte);
      addContactShadow(group, 1.22, 0.64);
      break;
    }

    case 'side_table': {
      group.add(createMesh(new THREE.CylinderGeometry(0.26, 0.26, 0.028, 32), m.marbleWhite, 0, 0.535, 0, 0, 0, 0, 'countertop'));
      group.add(createMesh(new THREE.CylinderGeometry(0.245, 0.245, 0.014, 32), m.metalBrass, 0, 0.515, 0, 0, 0, 0, 'metal'));
      group.add(createMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.48, 16), m.metalBlack, 0, 0.27, 0, 0, 0, 0, 'metal'));
      group.add(createMesh(new THREE.CylinderGeometry(0.18, 0.2, 0.03, 28), m.marbleWhite, 0, 0.015, 0, 0, 0, 0, 'countertop'));
      addContactShadow(group, 0.55, 0.55);
      break;
    }

    case 'tv_unit': {
      // Fluted walnut credenza body
      addRoundedBox(group, 2.0, 0.38, 0.44, 0.014, m.woodWalnut, 0, 0.31, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 2.02, 0.024, 0.46, 0.008, m.marbleWhite, 0, 0.51, 0, 0, 0, 0, 'countertop');
      addSlattedFront(group, 0.62, 0.32, 0.225, 0.31, 9, m.woodTeak);
      addSlattedFront(group, 0.62, 0.32, 0.225, 0.31, 9, m.woodTeak);
      // Left & right fluted panels offset
      group.children.slice(-18, -9).forEach((c) => (c.position.x -= 0.65));
      group.children.slice(-9).forEach((c) => (c.position.x += 0.65));
      // Center open media niche
      addRoundedBox(group, 0.58, 0.3, 0.02, 0.004, m.woodDark, 0, 0.31, 0.21);
      // Ultra-slim 55" OLED TV
      addRoundedBox(group, 1.36, 0.78, 0.025, 0.005, m.metalBlack, 0, 1.0, -0.04, 0, 0, 0, 'metal');
      addRoundedBox(group, 1.33, 0.75, 0.01, 0.002, m.displayScreen, 0, 1.0, -0.028);
      addRoundedBox(group, 0.34, 0.018, 0.22, 0.006, m.metalBlack, 0, 0.53, -0.03, 0, 0, 0, 'metal');
      group.add(createMesh(new THREE.BoxGeometry(0.12, 0.14, 0.03), m.metalBlack, 0, 0.6, -0.05, 0, 0, 0, 'metal'));
      addTaperedLegs(group, 1.85, 0.38, 0.12, 0.018, 0.012, m.metalBrass, 0);
      addContactShadow(group, 2.05, 0.5);
      break;
    }

    case 'tv_console': {
      addRoundedBox(group, 1.8, 0.36, 0.42, 0.014, m.woodTeak, 0, 0.32, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.82, 0.024, 0.44, 0.008, m.quartzWhite, 0, 0.51, 0, 0, 0, 0, 'countertop');
      addSlattedFront(group, 1.7, 0.3, 0.215, 0.32, 22, m.woodWalnut);
      addTaperedLegs(group, 1.66, 0.34, 0.14, 0.018, 0.012, m.metalBlack, 0);
      addContactShadow(group, 1.85, 0.48);
      break;
    }

    case 'bookshelf_living': {
      // Matte black steel upright frame
      for (const sx of [-0.48, 0.48]) {
        for (const sz of [-0.15, 0.15]) {
          addRoundedBox(group, 0.026, 1.8, 0.026, 0.004, m.metalBlack, sx, 0.9, sz, 0, 0, 0, 'metal');
        }
      }
      // 5 Natural oak shelves with books & ceramics
      for (let i = 0; i < 5; i++) {
        const y = 0.1 + i * 0.4;
        addRoundedBox(group, 0.96, 0.028, 0.32, 0.006, m.woodOak, 0, y, 0, 0, 0, 0, 'wood');
        if (i === 1) addBookStack(group, -0.32, y + 0.014, 0, m, 5);
        if (i === 2) {
          addBookStack(group, 0.08, y + 0.014, 0, m, 4);
          addCeramicVase(group, -0.25, y + 0.014, 0, 0.22, 0.06, m.ceramicMatte);
        }
        if (i === 3) addCeramicVase(group, 0.2, y + 0.014, 0, 0.25, 0.065, m.potTerracotta);
      }
      addContactShadow(group, 1.05, 0.4);
      break;
    }

    case 'display_cabinet_living': {
      addRoundedBox(group, 0.9, 0.42, 0.4, 0.01, m.woodWalnut, 0, 0.24, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.9, 0.04, 0.4, 0.008, m.woodWalnut, 0, 1.78, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.04, 1.35, 0.4, 0.006, m.woodWalnut, -0.43, 1.1, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.04, 1.35, 0.4, 0.006, m.woodWalnut, 0.43, 1.1, 0, 0, 0, 0, 'wood');
      group.add(createMesh(new THREE.BoxGeometry(0.82, 1.32, 0.02), m.woodDark, 0, 1.1, -0.19));
      group.add(createMesh(new THREE.BoxGeometry(0.82, 1.32, 0.015), m.glassClear, 0, 1.1, 0.19, 0, 0, 0, 'metal'));
      for (const y of [0.75, 1.1, 1.45]) {
        group.add(createMesh(new THREE.BoxGeometry(0.82, 0.014, 0.34), m.glassClear, 0, y, 0));
        addCeramicVase(group, (y === 1.1 ? -0.15 : 0.15), y + 0.007, 0, 0.18, 0.05, m.ceramicWhite);
      }
      addTaperedLegs(group, 0.82, 0.34, 0.06, 0.018, 0.014, m.metalBrass, 0);
      addContactShadow(group, 0.95, 0.45);
      break;
    }

    case 'console_table_living': {
      addRoundedBox(group, 1.3, 0.036, 0.36, 0.01, m.woodWalnut, 0, 0.74, 0, 0, 0, 0, 'wood');
      addTaperedLegs(group, 1.2, 0.28, 0.72, 0.016, 0.012, m.metalBrass, 0);
      addCeramicVase(group, -0.35, 0.758, 0, 0.24, 0.055, m.ceramicMatte);
      addContactShadow(group, 1.35, 0.4);
      break;
    }

    case 'nesting_tables': {
      group.add(createMesh(new THREE.CylinderGeometry(0.38, 0.38, 0.028, 32), m.marbleWhite, -0.15, 0.45, -0.08, 0, 0, 0, 'countertop'));
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        group.add(createMesh(new THREE.CylinderGeometry(0.012, 0.01, 0.44, 12), m.metalBlack, -0.15 + Math.cos(a) * 0.26, 0.22, -0.08 + Math.sin(a) * 0.26, 0, 0, 0, 'metal'));
      }
      group.add(createMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.026, 32), m.woodWalnut, 0.22, 0.37, 0.14, 0, 0, 0, 'wood'));
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + 0.5;
        group.add(createMesh(new THREE.CylinderGeometry(0.011, 0.009, 0.36, 12), m.metalBrass, 0.22 + Math.cos(a) * 0.19, 0.18, 0.14 + Math.sin(a) * 0.19, 0, 0, 0, 'metal'));
      }
      addContactShadow(group, 0.95, 0.85);
      break;
    }

    case 'pouf': {
      group.add(createMesh(new THREE.CylinderGeometry(0.25, 0.27, 0.32, 28), m.fabricBoucle, 0, 0.18, 0, 0, 0, 0, 'fabric'));
      group.add(createMesh(new THREE.TorusGeometry(0.24, 0.03, 12, 28), m.fabricBoucle, 0, 0.34, 0, Math.PI / 2, 0, 0, 'fabric'));
      addContactShadow(group, 0.55, 0.55);
      break;
    }

    case 'room_divider': {
      for (let i = 0; i < 3; i++) {
        const panel = new THREE.Group();
        panel.position.set((i - 1) * 0.52, 0.9, 0);
        panel.rotation.y = i % 2 === 0 ? 0.18 : -0.18;
        addRoundedBox(panel, 0.48, 1.8, 0.035, 0.008, m.woodOak, 0, 0, 0, 0, 0, 0, 'wood');
        addSlattedFront(panel, 0.4, 1.65, 0, 0, 7, m.woodWalnut, 0.042);
        group.add(panel);
      }
      addContactShadow(group, 1.65, 0.35);
      break;
    }

    // =======================================================================
    // BEDROOM
    // =======================================================================
    case 'bed_king':
    case 'bed_queen': {
      const w = typeId === 'bed_king' ? 1.95 : 1.72;
      const d = typeId === 'bed_king' ? 2.12 : 2.08;
      // Walnut platform plinth
      addRoundedBox(group, w, 0.22, d, 0.025, m.woodWalnut, 0, 0.2, 0, 0, 0, 0, 'wood');
      // Plush pillow-top mattress
      addRoundedBox(group, w - 0.1, 0.24, d - 0.12, 0.055, m.fabricBeige, 0, 0.41, 0.02, 0, 0, 0, 'fabric');
      // Folded quilted duvet & throw blanket
      addRoundedBox(group, w - 0.06, 0.11, d * 0.66, 0.045, m.fabricBoucle, 0, 0.52, d * 0.15, 0, 0, 0, 'fabric');
      addRoundedBox(group, w - 0.04, 0.07, 0.52, 0.03, m.fabricTeal, 0, 0.55, d * 0.3, 0, 0, 0, 'fabric');
      // 4 plump pillows
      for (const px of [-w * 0.24, w * 0.24]) {
        addRoundedBox(group, w * 0.36, 0.13, 0.38, 0.055, m.fabricBeige, px, 0.59, -d * 0.34, 0.15, 0, 0, 'fabric');
        addRoundedBox(group, w * 0.28, 0.11, 0.26, 0.045, m.fabricTerracotta, px, 0.62, -d * 0.23, 0.35, 0, 0, 'fabric');
      }
      // Architectural fluted wood + upholstered channeled headboard
      addRoundedBox(group, w + 0.16, 1.15, 0.09, 0.02, m.woodWalnut, 0, 0.62, -d / 2 + 0.02, 0, 0, 0, 'wood');
      addRoundedBox(group, w - 0.04, 0.88, 0.08, 0.04, m.fabricNavy, 0, 0.7, -d / 2 + 0.08, 0, 0, 0, 'fabric');
      addTaperedLegs(group, w - 0.14, d - 0.14, 0.1, 0.026, 0.018, m.woodDark, 0);
      addContactShadow(group, w + 0.1, d + 0.1);
      break;
    }

    case 'modern_upholstered_bed': {
      addRoundedBox(group, 1.85, 0.26, 2.14, 0.06, m.fabricBoucle, 0, 0.2, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 1.72, 0.22, 1.98, 0.055, m.fabricBeige, 0, 0.39, 0.03, 0, 0, 0, 'fabric');
      addRoundedBox(group, 1.75, 0.1, 1.35, 0.045, m.fabricGrey, 0, 0.49, 0.32, 0, 0, 0, 'fabric');
      addThrowPillow(group, m.fabricBeige, -0.44, 0.56, -0.68, 0, 0.25);
      addThrowPillow(group, m.fabricBeige, 0.44, 0.56, -0.68, 0, 0.25);
      // Soft winged bouclé headboard
      addRoundedBox(group, 1.96, 1.05, 0.14, 0.06, m.fabricBoucle, 0, 0.56, -1.0, 0, 0, 0, 'fabric');
      addTaperedLegs(group, 1.7, 1.98, 0.08, 0.024, 0.016, m.woodOak, 0);
      addContactShadow(group, 1.92, 2.2);
      break;
    }

    case 'platform_bed': {
      addRoundedBox(group, 1.92, 0.14, 2.2, 0.02, m.woodOak, 0, 0.12, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.62, 0.22, 1.98, 0.05, m.fabricBeige, 0, 0.29, 0.04, 0, 0, 0, 'fabric');
      addRoundedBox(group, 1.65, 0.09, 1.32, 0.04, m.fabricGrey, 0, 0.41, 0.34, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.58, 0.12, 0.36, 0.05, m.fabricBeige, -0.4, 0.46, -0.7, 0.15, 0, 0, 'fabric');
      addRoundedBox(group, 0.58, 0.12, 0.36, 0.05, m.fabricBeige, 0.4, 0.46, -0.7, 0.15, 0, 0, 'fabric');
      addRoundedBox(group, 1.92, 0.74, 0.07, 0.02, m.woodOak, 0, 0.48, -1.06, 0, 0, 0, 'wood');
      addContactShadow(group, 1.98, 2.26);
      break;
    }

    case 'storage_bed': {
      addRoundedBox(group, 1.7, 0.38, 2.1, 0.02, m.woodWalnut, 0, 0.19, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.6, 0.22, 1.98, 0.05, m.fabricBeige, 0, 0.48, 0.02, 0, 0, 0, 'fabric');
      addRoundedBox(group, 1.62, 0.09, 1.34, 0.04, m.fabricTeal, 0, 0.58, 0.32, 0, 0, 0, 'fabric');
      addRoundedBox(group, 1.72, 1.05, 0.1, 0.025, m.woodWalnut, 0, 0.55, -1.02, 0, 0, 0, 'wood');
      addContactShadow(group, 1.76, 2.16);
      break;
    }

    case 'bunk_bed_adult': {
      const postGeo = new RoundedBoxGeometry(0.068, 1.82, 0.068, 2, 0.01);
      for (const px of [-0.52, 0.52]) {
        for (const pz of [-1.0, 1.0]) {
          group.add(createMesh(postGeo, m.woodWalnut, px, 0.91, pz, 0, 0, 0, 'wood'));
        }
      }
      addRoundedBox(group, 1.0, 0.14, 2.0, 0.015, m.woodWalnut, 0, 0.34, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.92, 0.18, 1.9, 0.045, m.fabricBeige, 0, 0.46, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 1.0, 0.14, 2.0, 0.015, m.woodWalnut, 0, 1.34, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.92, 0.18, 1.9, 0.045, m.fabricNavy, 0, 1.46, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.035, 0.28, 1.48, 0.01, m.woodOak, 0.5, 1.56, 0.2, 0, 0, 0, 'wood');
      addContactShadow(group, 1.12, 2.08);
      break;
    }

    case 'bedside_table': {
      addRoundedBox(group, 0.48, 0.36, 0.42, 0.014, m.woodWalnut, 0, 0.34, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.49, 0.022, 0.43, 0.008, m.marbleWhite, 0, 0.53, 0, 0, 0, 0, 'countertop');
      addSlattedFront(group, 0.42, 0.16, 0.215, 0.41, 7, m.woodTeak);
      addRoundedBox(group, 0.1, 0.016, 0.02, 0.004, m.metalBrass, 0, 0.26, 0.22, 0, 0, 0, 'metal');
      addTaperedLegs(group, 0.42, 0.36, 0.16, 0.015, 0.01, m.metalBrass, 0);
      // Ceramic + linen bedside lamp
      addCeramicVase(group, 0, 0.54, 0, 0.18, 0.065, m.ceramicMatte);
      group.add(createMesh(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 12), m.metalBrass, 0, 0.74, 0, 0, 0, 0, 'metal'));
      group.add(createMesh(new THREE.CylinderGeometry(0.11, 0.145, 0.17, 24, 1, true), m.fabricBeige, 0, 0.83, 0, 0, 0, 0, 'fabric'));
      group.add(createMesh(new THREE.SphereGeometry(0.035, 12, 12), m.warmLightGlow, 0, 0.81, 0));
      addContactShadow(group, 0.52, 0.46);
      break;
    }

    case 'wardrobe_3door': {
      addRoundedBox(group, 1.6, 2.18, 0.6, 0.012, m.woodOak, 0, 1.09, 0, 0, 0, 0, 'wood');
      for (let i = -1; i <= 1; i++) {
        addRoundedBox(group, 0.51, 2.08, 0.022, 0.006, m.woodWhite, i * 0.52, 1.1, 0.305, 0, 0, 0, 'wood');
        addRoundedBox(group, 0.018, 0.28, 0.024, 0.005, m.metalBrass, i * 0.52 + 0.19, 1.08, 0.325, 0, 0, 0, 'metal');
      }
      addContactShadow(group, 1.65, 0.65);
      break;
    }

    case 'sliding_wardrobe': {
      addRoundedBox(group, 2.0, 2.2, 0.65, 0.012, m.woodDark, 0, 1.1, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.96, 2.12, 0.024, 0.006, m.woodWalnut, -0.49, 1.1, 0.33, 0, 0, 0, 'wood');
      addSlattedFront(group, 0.88, 2.04, 0.345, 1.1, 14, m.woodTeak, 0.012);
      group.children.slice(-14).forEach((c) => (c.position.x -= 0.49));
      addRoundedBox(group, 0.96, 2.12, 0.024, 0.006, m.mirrorGlass, 0.49, 1.1, 0.34, 0, 0, 0, 'metal');
      addRoundedBox(group, 0.02, 2.12, 0.032, 0.004, m.metalBlack, 0.02, 1.1, 0.34, 0, 0, 0, 'metal');
      addContactShadow(group, 2.05, 0.7);
      break;
    }

    case 'walkin_closet': {
      addRoundedBox(group, 1.8, 2.1, 0.55, 0.01, m.woodOak, 0, 1.05, 0, 0, 0, 0, 'wood');
      group.add(createMesh(new THREE.BoxGeometry(1.7, 1.96, 0.5), m.woodWalnut, 0, 1.05, 0.03, 0, 0, 0, 'wood'));
      group.add(createMesh(new THREE.CylinderGeometry(0.015, 0.015, 1.64, 16), m.metalBrass, 0, 1.72, 0.05, 0, 0, Math.PI / 2, 'metal'));
      addRoundedBox(group, 1.7, 0.55, 0.5, 0.008, m.woodOak, 0, 0.32, 0.03, 0, 0, 0, 'wood');
      addContactShadow(group, 1.85, 0.6);
      break;
    }

    case 'chest_drawers': {
      addRoundedBox(group, 0.9, 0.92, 0.45, 0.014, m.woodWalnut, 0, 0.55, 0, 0, 0, 0, 'wood');
      for (let i = 0; i < 4; i++) {
        const y = 0.22 + i * 0.21;
        addRoundedBox(group, 0.84, 0.18, 0.022, 0.006, m.woodTeak, 0, y, 0.23, 0, 0, 0, 'wood');
        addRoundedBox(group, 0.14, 0.016, 0.02, 0.004, m.metalBrass, 0, y, 0.248, 0, 0, 0, 'metal');
      }
      addTaperedLegs(group, 0.82, 0.38, 0.09, 0.02, 0.014, m.metalBrass, 0);
      addContactShadow(group, 0.95, 0.5);
      break;
    }

    case 'dresser_wide': {
      addRoundedBox(group, 1.4, 0.78, 0.48, 0.014, m.woodOak, 0, 0.46, 0, 0, 0, 0, 'wood');
      for (const col of [-1, 1]) {
        for (let row = 0; row < 3; row++) {
          const y = 0.22 + row * 0.22;
          addRoundedBox(group, 0.62, 0.18, 0.02, 0.005, m.woodWhite, col * 0.33, y, 0.245, 0, 0, 0, 'wood');
          addRoundedBox(group, 0.1, 0.016, 0.018, 0.004, m.metalBlack, col * 0.33, y, 0.26, 0, 0, 0, 'metal');
        }
      }
      addTaperedLegs(group, 1.3, 0.4, 0.08, 0.02, 0.014, m.metalBlack, 0);
      addContactShadow(group, 1.45, 0.52);
      break;
    }

    case 'dressing_table': {
      addRoundedBox(group, 1.1, 0.14, 0.45, 0.012, m.woodOak, 0, 0.72, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.12, 0.022, 0.47, 0.008, m.marbleWhite, 0, 0.8, 0, 0, 0, 0, 'countertop');
      addTaperedLegs(group, 1.0, 0.38, 0.66, 0.018, 0.012, m.metalBrass, 0.04);
      // Backlit round brass vanity mirror
      group.add(createMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.018, 36), m.mirrorGlass, 0, 1.24, -0.17, Math.PI / 2, 0, 0, 'metal'));
      group.add(createMesh(new THREE.TorusGeometry(0.35, 0.016, 12, 36), m.metalBrass, 0, 1.24, -0.17, 0, 0, 0, 'metal'));
      group.add(createMesh(new THREE.TorusGeometry(0.365, 0.008, 8, 36), m.warmLightGlow, 0, 1.24, -0.185));
      // Matching cushioned vanity pouf tucked slightly out
      group.add(createMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.42, 24), m.fabricBoucle, 0, 0.21, 0.34, 0, 0, 0, 'fabric'));
      addContactShadow(group, 1.15, 0.65);
      break;
    }

    case 'bedroom_study_table': {
      addRoundedBox(group, 1.25, 0.036, 0.6, 0.01, m.woodOak, 0, 0.74, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.18, 0.12, 0.54, 0.008, m.woodWhite, 0, 0.66, 0, 0, 0, 0, 'wood');
      addTaperedLegs(group, 1.15, 0.52, 0.72, 0.02, 0.012, m.woodOak, 0.06);
      // Slim open laptop on desk
      addRoundedBox(group, 0.32, 0.012, 0.22, 0.003, m.metalSteel, 0, 0.764, 0.02);
      addRoundedBox(group, 0.32, 0.21, 0.008, 0.002, m.metalSteel, 0, 0.86, -0.09, -0.18, 0, 0);
      addContactShadow(group, 1.3, 0.65);
      break;
    }

    case 'bedroom_chair': {
      group.add(createMesh(new THREE.CylinderGeometry(0.27, 0.25, 0.09, 28), m.fabricBoucle, 0, 0.45, 0, 0, 0, 0, 'fabric'));
      // Curved barrel wrap-around backrest
      const backGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.34, 28, 1, false, Math.PI * 0.65, Math.PI * 1.7);
      const backMesh = createMesh(backGeo, m.fabricBoucle, 0, 0.64, -0.02, 0, 0, 0, 'fabric');
      group.add(backMesh);
      addTaperedLegs(group, 0.44, 0.44, 0.41, 0.018, 0.011, m.woodWalnut, 0.08);
      addContactShadow(group, 0.64, 0.64);
      break;
    }

    case 'mirror_standing': {
      addRoundedBox(group, 0.54, 1.56, 0.04, 0.012, m.woodWalnut, 0, 0.92, 0, -0.08, 0, 0, 'wood');
      addRoundedBox(group, 0.46, 1.48, 0.02, 0.004, m.mirrorGlass, 0, 0.92, 0.018, -0.08, 0, 0, 'metal');
      group.add(createMesh(new THREE.CylinderGeometry(0.014, 0.014, 1.32, 12), m.metalBrass, 0, 0.66, -0.24, 0.26, 0, 0, 'metal'));
      addContactShadow(group, 0.6, 0.5);
      break;
    }

    case 'bedroom_bench': {
      addRoundedBox(group, 1.3, 0.14, 0.45, 0.045, m.fabricBoucle, 0, 0.41, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 1.24, 0.04, 0.4, 0.01, m.woodWalnut, 0, 0.33, 0, 0, 0, 0, 'wood');
      addTaperedLegs(group, 1.18, 0.36, 0.32, 0.018, 0.012, m.metalBrass, 0.04);
      addContactShadow(group, 1.35, 0.5);
      break;
    }

    case 'headboard_panel': {
      addRoundedBox(group, 2.4, 1.3, 0.07, 0.015, m.woodWalnut, 0, 0.85, 0, 0, 0, 0, 'wood');
      addSlattedFront(group, 2.3, 1.22, 0.04, 0.85, 28, m.woodTeak, 0.02);
      break;
    }

    case 'storage_cabinet_bed': {
      addRoundedBox(group, 0.85, 1.32, 0.4, 0.012, m.woodOak, 0, 0.72, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.78, 0.58, 0.02, 0.006, m.woodWhite, 0, 1.02, 0.21, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.78, 0.58, 0.02, 0.006, m.woodWhite, 0, 0.4, 0.21, 0, 0, 0, 'wood');
      addTaperedLegs(group, 0.76, 0.34, 0.08, 0.018, 0.012, m.metalBrass, 0);
      addContactShadow(group, 0.9, 0.45);
      break;
    }

    // =======================================================================
    // DINING ROOM
    // =======================================================================
    case 'dining_table_4':
    case 'dining_table_6':
    case 'dining_table_8': {
      const w = typeId === 'dining_table_4' ? 1.35 : typeId === 'dining_table_8' ? 2.4 : 1.8;
      const d = typeId === 'dining_table_4' ? 0.85 : typeId === 'dining_table_8' ? 1.05 : 0.95;
      const topMat = typeId === 'dining_table_8' ? m.marbleWhite : m.woodWalnut;
      const topSlot = typeId === 'dining_table_8' ? 'countertop' : 'wood';

      addRoundedBox(group, w, 0.044, d, 0.016, topMat, 0, 0.74, 0, 0, 0, 0, topSlot);
      addRoundedBox(group, w - 0.16, 0.04, d - 0.18, 0.01, m.metalBlack, 0, 0.7, 0, 0, 0, 0, 'metal');
      addTaperedLegs(group, w - 0.22, d - 0.2, 0.71, 0.032, 0.02, m.metalBlack, 0.04);
      // Table centerpiece bowl
      addCeramicVase(group, 0, 0.762, 0, 0.12, 0.14, m.ceramicMatte);
      addContactShadow(group, w + 0.1, d + 0.1);
      break;
    }

    case 'dining_chair': {
      addRoundedBox(group, 0.46, 0.06, 0.46, 0.022, m.fabricNavy, 0, 0.46, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.45, 0.36, 0.06, 0.025, m.fabricNavy, 0, 0.67, -0.2, -0.1, 0, 0, 'fabric');
      addTaperedLegs(group, 0.4, 0.4, 0.43, 0.015, 0.01, m.metalBlack, 0.05);
      addContactShadow(group, 0.5, 0.52);
      break;
    }

    case 'bench_dining': {
      addRoundedBox(group, 1.4, 0.05, 0.4, 0.016, m.woodOak, 0, 0.45, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.34, 0.05, 0.36, 0.02, m.fabricBeige, 0, 0.49, 0, 0, 0, 0, 'fabric');
      addTaperedLegs(group, 1.26, 0.32, 0.43, 0.022, 0.014, m.metalBlack, 0.04);
      addContactShadow(group, 1.45, 0.45);
      break;
    }

    case 'bar_table': {
      group.add(createMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 32), m.marbleWhite, 0, 1.04, 0, 0, 0, 0, 'countertop'));
      group.add(createMesh(new THREE.CylinderGeometry(0.028, 0.028, 1.02, 20), m.metalBrass, 0, 0.52, 0, 0, 0, 0, 'metal'));
      group.add(createMesh(new THREE.CylinderGeometry(0.26, 0.28, 0.03, 32), m.metalBrass, 0, 0.015, 0, 0, 0, 0, 'metal'));
      addContactShadow(group, 0.72, 0.72);
      break;
    }

    case 'bar_stool': {
      addRoundedBox(group, 0.38, 0.065, 0.38, 0.028, m.leatherCognac, 0, 0.74, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.36, 0.2, 0.05, 0.02, m.leatherCognac, 0, 0.86, -0.17, -0.08, 0, 0, 'fabric');
      addTaperedLegs(group, 0.34, 0.34, 0.72, 0.013, 0.009, m.metalBlack, 0.05);
      group.add(createMesh(new THREE.TorusGeometry(0.18, 0.009, 10, 28), m.metalBrass, 0, 0.28, 0, Math.PI / 2, 0, 0, 'metal'));
      addContactShadow(group, 0.46, 0.46);
      break;
    }

    case 'sideboard_dining': {
      addRoundedBox(group, 1.6, 0.64, 0.45, 0.014, m.woodWalnut, 0, 0.48, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.62, 0.024, 0.47, 0.008, m.marbleWhite, 0, 0.81, 0, 0, 0, 0, 'countertop');
      addSlattedFront(group, 1.5, 0.56, 0.23, 0.48, 20, m.woodTeak);
      addTaperedLegs(group, 1.46, 0.38, 0.16, 0.02, 0.012, m.metalBrass, 0.03);
      addContactShadow(group, 1.65, 0.5);
      break;
    }

    case 'buffet_cabinet': {
      addRoundedBox(group, 1.4, 0.76, 0.45, 0.014, m.woodOak, 0, 0.52, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.42, 0.025, 0.47, 0.008, m.quartzWhite, 0, 0.91, 0, 0, 0, 0, 'countertop');
      addTaperedLegs(group, 1.28, 0.38, 0.14, 0.022, 0.014, m.woodDark, 0);
      addContactShadow(group, 1.45, 0.5);
      break;
    }

    case 'crockery_cabinet': {
      // Lower fluted sideboard base
      addRoundedBox(group, 1.04, 0.65, 0.44, 0.012, m.woodWalnut, 0, 0.38, 0, 0, 0, 0, 'wood');
      addSlattedFront(group, 0.96, 0.56, 0.225, 0.38, 13, m.woodTeak);
      // Upper illuminated glass display cabinet
      addRoundedBox(group, 1.04, 0.04, 0.42, 0.008, m.woodWalnut, 0, 1.88, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.04, 1.18, 0.42, 0.006, m.woodWalnut, -0.5, 1.29, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.04, 1.18, 0.42, 0.006, m.woodWalnut, 0.5, 1.29, 0, 0, 0, 0, 'wood');
      group.add(createMesh(new THREE.BoxGeometry(0.96, 1.16, 0.02), m.woodDark, 0, 1.29, -0.19));
      // Warm backlight strip
      group.add(createMesh(new THREE.BoxGeometry(0.9, 0.015, 0.02), m.warmLightGlow, 0, 1.84, -0.16));
      // Glass shelves with porcelain plates & glassware
      for (const sy of [0.98, 1.32, 1.62]) {
        group.add(createMesh(new THREE.BoxGeometry(0.94, 0.014, 0.36), m.glassClear, 0, sy, 0));
        group.add(createMesh(new THREE.CylinderGeometry(0.11, 0.09, 0.025, 20), m.ceramicWhite, -0.25, sy + 0.02, 0));
        group.add(createMesh(new THREE.CylinderGeometry(0.11, 0.09, 0.025, 20), m.ceramicWhite, -0.25, sy + 0.045, 0));
        addCeramicVase(group, 0.22, sy + 0.007, 0, 0.19, 0.05, m.ceramicWhite);
      }
      // Framed glass front doors
      group.add(createMesh(new THREE.BoxGeometry(0.46, 1.14, 0.014), m.glassClear, -0.24, 1.29, 0.2, 0, 0, 0, 'metal'));
      group.add(createMesh(new THREE.BoxGeometry(0.46, 1.14, 0.014), m.glassClear, 0.24, 1.29, 0.2, 0, 0, 0, 'metal'));
      addTaperedLegs(group, 0.94, 0.36, 0.06, 0.018, 0.014, m.metalBrass, 0);
      addContactShadow(group, 1.1, 0.48);
      break;
    }

    case 'display_cabinet_dining': {
      addRoundedBox(group, 0.95, 1.9, 0.4, 0.012, m.woodWalnut, 0, 0.95, 0, 0, 0, 0, 'wood');
      group.add(createMesh(new THREE.BoxGeometry(0.85, 1.35, 0.016), m.glassClear, 0, 1.15, 0.2, 0, 0, 0, 'metal'));
      addContactShadow(group, 1.0, 0.45);
      break;
    }

    case 'serving_trolley': {
      addRoundedBox(group, 0.8, 0.024, 0.45, 0.008, m.marbleWhite, 0, 0.78, 0, 0, 0, 0, 'countertop');
      addRoundedBox(group, 0.8, 0.024, 0.45, 0.008, m.marbleWhite, 0, 0.22, 0, 0, 0, 0, 'countertop');
      addTaperedLegs(group, 0.76, 0.41, 0.76, 0.012, 0.012, m.metalBrass, 0);
      for (const x of [-0.35, 0.35]) {
        for (const z of [-0.18, 0.18]) {
          group.add(createMesh(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 16), m.metalBlack, x, 0.038, z, 0, 0, Math.PI / 2));
        }
      }
      addContactShadow(group, 0.85, 0.5);
      break;
    }

    // =======================================================================
    // KITCHEN
    // =======================================================================
    case 'modular_kitchen_cabinets': {
      // Base cabinet run (2.4m)
      addRoundedBox(group, 2.4, 0.84, 0.62, 0.008, m.woodDark, 0, 0.42, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 2.42, 0.042, 0.64, 0.008, m.graniteBlack, 0, 0.86, 0, 0, 0, 0, 'countertop');
      // 4 beveled base shutters
      for (let i = 0; i < 4; i++) {
        const sx = -0.88 + i * 0.585;
        addRoundedBox(group, 0.56, 0.74, 0.02, 0.005, m.woodWhite, sx, 0.44, 0.31, 0, 0, 0, 'wood');
        addRoundedBox(group, 0.14, 0.014, 0.02, 0.004, m.metalSteel, sx, 0.72, 0.33, 0, 0, 0, 'metal');
      }
      // Undermount SS sink + faucet on left
      group.add(createMesh(new THREE.BoxGeometry(0.55, 0.02, 0.4), m.metalSteel, -0.65, 0.882, 0, 0, 0, 0, 'metal'));
      addGooseneckFaucet(group, -0.65, 0.89, -0.18, m.metalChrome, 1.0);
      // 4-burner glass induction cooktop on right
      addRoundedBox(group, 0.68, 0.015, 0.48, 0.006, m.displayScreen, 0.55, 0.888, 0);
      // Wall backsplash
      group.add(createMesh(new THREE.BoxGeometry(2.4, 0.55, 0.02), m.quartzWhite, 0, 1.15, -0.3, 0, 0, 0, 'countertop'));
      // Upper overhead cabinets + hood niche
      addRoundedBox(group, 2.4, 0.68, 0.36, 0.008, m.woodOak, 0, 1.76, -0.13, 0, 0, 0, 'wood');
      for (let i = 0; i < 4; i++) {
        const sx = -0.88 + i * 0.585;
        addRoundedBox(group, 0.56, 0.64, 0.02, 0.005, m.woodOak, sx, 1.76, 0.055, 0, 0, 0, 'wood');
      }
      group.add(createMesh(new THREE.BoxGeometry(2.3, 0.015, 0.02), m.warmLightGlow, 0, 1.42, -0.12));
      addContactShadow(group, 2.46, 0.68);
      break;
    }

    case 'base_cabinets': {
      addRoundedBox(group, 1.2, 0.84, 0.6, 0.008, m.woodDark, 0, 0.42, -0.01, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.22, 0.042, 0.64, 0.008, m.quartzWhite, 0, 0.86, 0, 0, 0, 0, 'countertop');
      addRoundedBox(group, 0.57, 0.74, 0.02, 0.005, m.woodWhite, -0.295, 0.44, 0.295, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.57, 0.74, 0.02, 0.005, m.woodWhite, 0.295, 0.44, 0.295, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.016, 0.16, 0.02, 0.004, m.metalSteel, -0.05, 0.65, 0.315, 0, 0, 0, 'metal');
      addRoundedBox(group, 0.016, 0.16, 0.02, 0.004, m.metalSteel, 0.05, 0.65, 0.315, 0, 0, 0, 'metal');
      addContactShadow(group, 1.24, 0.66);
      break;
    }

    case 'wall_cabinets': {
      addRoundedBox(group, 1.2, 0.7, 0.35, 0.008, m.woodWhite, 0, 1.72, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.57, 0.66, 0.02, 0.005, m.woodOak, -0.295, 1.72, 0.18, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.57, 0.66, 0.02, 0.005, m.woodOak, 0.295, 1.72, 0.18, 0, 0, 0, 'wood');
      group.add(createMesh(new THREE.BoxGeometry(1.12, 0.012, 0.02), m.warmLightGlow, 0, 1.37, 0.05));
      break;
    }

    case 'kitchen_island': {
      addRoundedBox(group, 1.66, 0.85, 0.86, 0.012, m.woodWalnut, 0, 0.43, -0.02, 0, 0, 0, 'wood');
      // Waterfall Calacatta stone top & sides
      addRoundedBox(group, 1.82, 0.055, 0.98, 0.01, m.marbleWhite, 0, 0.885, 0, 0, 0, 0, 'countertop');
      addRoundedBox(group, 0.055, 0.9, 0.98, 0.01, m.marbleWhite, -0.88, 0.45, 0, 0, 0, 0, 'countertop');
      addRoundedBox(group, 0.055, 0.9, 0.98, 0.01, m.marbleWhite, 0.88, 0.45, 0, 0, 0, 0, 'countertop');
      // Undermount sink & curved gooseneck faucet
      addRoundedBox(group, 0.52, 0.025, 0.4, 0.006, m.metalSteel, -0.25, 0.905, 0, 0, 0, 0, 'metal');
      addGooseneckFaucet(group, -0.25, 0.915, -0.18, m.metalChrome, 1.1);
      // Induction hob
      addRoundedBox(group, 0.58, 0.015, 0.42, 0.006, m.displayScreen, 0.42, 0.918, 0);
      addContactShadow(group, 1.88, 1.04);
      break;
    }

    case 'kitchen_countertop': {
      addRoundedBox(group, 1.8, 0.84, 0.62, 0.008, m.woodOak, 0, 0.42, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.82, 0.048, 0.65, 0.008, m.graniteBlack, 0, 0.865, 0, 0, 0, 0, 'countertop');
      group.add(createMesh(new THREE.BoxGeometry(1.82, 0.14, 0.025), m.graniteBlack, 0, 0.95, -0.31, 0, 0, 0, 'countertop'));
      addRoundedBox(group, 0.6, 0.016, 0.44, 0.006, m.displayScreen, 0, 0.892, 0);
      addContactShadow(group, 1.85, 0.68);
      break;
    }

    case 'refrigerator': {
      // Sleek French-door brushed stainless steel refrigerator
      addRoundedBox(group, 0.9, 1.8, 0.72, 0.02, m.metalSteel, 0, 0.91, 0, 0, 0, 0, 'metal');
      // Upper French doors
      addRoundedBox(group, 0.435, 1.12, 0.03, 0.008, m.metalSteel, -0.222, 1.24, 0.365, 0, 0, 0, 'metal');
      addRoundedBox(group, 0.435, 1.12, 0.03, 0.008, m.metalSteel, 0.222, 1.24, 0.365, 0, 0, 0, 'metal');
      // Ice & water dispenser recess
      addRoundedBox(group, 0.22, 0.32, 0.02, 0.006, m.metalBlack, -0.222, 1.28, 0.375);
      // Lower freezer drawer
      addRoundedBox(group, 0.88, 0.58, 0.03, 0.008, m.metalSteel, 0, 0.34, 0.365, 0, 0, 0, 'metal');
      // Vertical steel handles
      addRoundedBox(group, 0.018, 0.68, 0.025, 0.006, m.metalChrome, -0.04, 1.24, 0.395, 0, 0, 0, 'metal');
      addRoundedBox(group, 0.018, 0.68, 0.025, 0.006, m.metalChrome, 0.04, 1.24, 0.395, 0, 0, 0, 'metal');
      addContactShadow(group, 0.95, 0.78);
      break;
    }

    case 'built_in_oven':
    case 'appliance_cabinet': {
      addRoundedBox(group, 0.6, 2.1, 0.6, 0.01, m.woodDark, 0, 1.05, 0, 0, 0, 0, 'wood');
      // Microwave upper fascia
      addRoundedBox(group, 0.54, 0.36, 0.025, 0.006, m.metalSteel, 0, 1.48, 0.305, 0, 0, 0, 'metal');
      addRoundedBox(group, 0.44, 0.24, 0.015, 0.004, m.displayScreen, -0.02, 1.48, 0.318);
      // Built-in convection oven with glass window & handle
      addRoundedBox(group, 0.54, 0.56, 0.025, 0.006, m.metalBlack, 0, 0.96, 0.305, 0, 0, 0, 'metal');
      addRoundedBox(group, 0.44, 0.36, 0.015, 0.004, m.displayScreen, 0, 0.93, 0.318);
      addRoundedBox(group, 0.46, 0.018, 0.028, 0.005, m.metalSteel, 0, 1.15, 0.335, 0, 0, 0, 'metal');
      addContactShadow(group, 0.65, 0.65);
      break;
    }

    case 'kitchen_chimney': {
      // Vertical brushed steel chimney flue duct
      addRoundedBox(group, 0.3, 0.62, 0.26, 0.008, m.metalSteel, 0, 1.98, -0.1, 0, 0, 0, 'metal');
      // Curved black glass & steel canopy hood
      addRoundedBox(group, 0.9, 0.06, 0.48, 0.012, m.metalSteel, 0, 1.65, 0, 0, 0, 0, 'metal');
      addRoundedBox(group, 0.88, 0.03, 0.44, 0.008, m.displayScreen, 0, 1.69, 0.01);
      // Warm LED task strip under hood
      group.add(createMesh(new THREE.BoxGeometry(0.75, 0.012, 0.04), m.warmLightGlow, 0, 1.615, -0.12));
      break;
    }

    case 'tall_storage_kitchen': {
      addRoundedBox(group, 0.6, 2.1, 0.6, 0.01, m.woodWhite, 0, 1.05, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.56, 2.02, 0.022, 0.006, m.woodOak, 0, 1.05, 0.305, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.018, 0.35, 0.025, 0.004, m.metalBrass, 0.2, 1.05, 0.325, 0, 0, 0, 'metal');
      addContactShadow(group, 0.65, 0.65);
      break;
    }

    case 'pantry_unit': {
      addRoundedBox(group, 0.45, 2.1, 0.6, 0.01, m.woodDark, 0, 1.05, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.41, 2.02, 0.022, 0.006, m.woodWhite, 0, 1.05, 0.305, 0, 0, 0, 'wood');
      addContactShadow(group, 0.5, 0.65);
      break;
    }

    case 'breakfast_counter': {
      addRoundedBox(group, 1.5, 0.048, 0.5, 0.012, m.quartzWhite, 0, 1.04, 0, 0, 0, 0, 'countertop');
      addTaperedLegs(group, 1.4, 0.4, 1.02, 0.024, 0.018, m.metalBlack, 0);
      addContactShadow(group, 1.54, 0.54);
      break;
    }

    case 'bar_counter_kitchen': {
      addRoundedBox(group, 1.6, 1.04, 0.55, 0.01, m.woodWalnut, 0, 0.52, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.72, 0.055, 0.66, 0.01, m.marbleWhite, 0, 1.07, 0, 0, 0, 0, 'countertop');
      group.add(createMesh(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 16), m.metalBrass, 0, 0.2, 0.32, 0, 0, Math.PI / 2, 'metal'));
      addContactShadow(group, 1.74, 0.68);
      break;
    }

    case 'open_shelving_kitchen': {
      for (const y of [1.4, 1.72]) {
        addRoundedBox(group, 1.0, 0.028, 0.25, 0.006, m.woodOak, 0, y, 0, 0, 0, 0, 'wood');
        addRoundedBox(group, 0.018, 0.14, 0.23, 0.004, m.metalBlack, -0.38, y - 0.07, 0, 0, 0, 0, 'metal');
        addRoundedBox(group, 0.018, 0.14, 0.23, 0.004, m.metalBlack, 0.38, y - 0.07, 0, 0, 0, 0, 'metal');
        addCeramicVase(group, -0.2, y + 0.014, 0, 0.16, 0.045, m.ceramicWhite);
      }
      break;
    }

    case 'drawer_unit_kitchen': {
      addRoundedBox(group, 0.8, 0.86, 0.6, 0.008, m.woodDark, 0, 0.43, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.82, 0.04, 0.62, 0.008, m.quartzWhite, 0, 0.87, 0, 0, 0, 0, 'countertop');
      for (let i = 0; i < 3; i++) {
        addRoundedBox(group, 0.74, 0.24, 0.02, 0.005, m.woodWhite, 0, 0.18 + i * 0.26, 0.305, 0, 0, 0, 'wood');
      }
      addContactShadow(group, 0.85, 0.65);
      break;
    }

    case 'pullout_storage': {
      addRoundedBox(group, 0.3, 0.88, 0.6, 0.008, m.woodWhite, 0, 0.44, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.018, 0.5, 0.022, 0.004, m.metalSteel, 0, 0.45, 0.315, 0, 0, 0, 'metal');
      addContactShadow(group, 0.35, 0.64);
      break;
    }

    case 'corner_storage_kitchen': {
      addRoundedBox(group, 1.0, 0.86, 0.6, 0.008, m.woodDark, 0.2, 0.43, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.6, 0.86, 0.6, 0.008, m.woodDark, -0.2, 0.43, -0.2, 0, 0, 0, 'wood');
      addRoundedBox(group, 1.02, 0.04, 0.62, 0.008, m.quartzWhite, 0.2, 0.87, 0, 0, 0, 0, 'countertop');
      addContactShadow(group, 1.1, 0.9);
      break;
    }

    // =======================================================================
    // HOME OFFICE
    // =======================================================================
    case 'study_desk': {
      addRoundedBox(group, 1.4, 0.038, 0.7, 0.01, m.woodWalnut, 0, 0.74, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.38, 0.48, 0.6, 0.01, m.woodDark, 0.45, 0.46, 0, 0, 0, 0, 'wood');
      addTaperedLegs(group, 1.3, 0.62, 0.72, 0.02, 0.014, m.metalBlack, 0);
      // Desk blotter & sleek monitor
      addRoundedBox(group, 0.68, 0.008, 0.34, 0.003, m.leatherCognac, -0.1, 0.762, 0.08);
      addRoundedBox(group, 0.64, 0.38, 0.02, 0.005, m.metalBlack, -0.1, 1.03, -0.18);
      addRoundedBox(group, 0.62, 0.36, 0.008, 0.002, m.displayScreen, -0.1, 1.03, -0.168);
      group.add(createMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 12), m.metalSteel, -0.1, 0.84, -0.2));
      addContactShadow(group, 1.45, 0.75);
      break;
    }

    case 'computer_desk': {
      addRoundedBox(group, 1.6, 0.038, 0.7, 0.01, m.woodOak, 0, 0.74, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.6, 0.038, 0.6, 0.01, m.woodOak, -0.5, 0.74, 0.65, 0, 0, 0, 'wood');
      addTaperedLegs(group, 1.5, 0.64, 0.72, 0.02, 0.014, m.metalBlack, 0);
      addRoundedBox(group, 0.7, 0.4, 0.024, 0.006, m.displayScreen, 0.1, 1.04, -0.15);
      group.add(createMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 12), m.metalChrome, 0.1, 0.85, -0.15));
      addContactShadow(group, 1.65, 1.25);
      break;
    }

    case 'executive_desk': {
      addRoundedBox(group, 1.8, 0.05, 0.85, 0.012, m.woodWalnut, 0, 0.75, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.42, 0.72, 0.76, 0.01, m.woodWalnut, -0.65, 0.36, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.42, 0.72, 0.76, 0.01, m.woodWalnut, 0.65, 0.36, 0, 0, 0, 0, 'wood');
      addContactShadow(group, 1.85, 0.9);
      break;
    }

    case 'writing_desk': {
      addRoundedBox(group, 1.1, 0.034, 0.55, 0.01, m.woodOak, 0, 0.74, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.6, 0.08, 0.45, 0.008, m.woodWhite, 0, 0.68, 0, 0, 0, 0, 'wood');
      addTaperedLegs(group, 1.0, 0.45, 0.72, 0.018, 0.012, m.woodOak, 0.06);
      addContactShadow(group, 1.15, 0.6);
      break;
    }

    case 'office_chair': {
      // 5-star caster base
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        group.add(createMesh(new THREE.BoxGeometry(0.032, 0.024, 0.28), m.metalChrome, Math.sin(a) * 0.14, 0.06, Math.cos(a) * 0.14, 0, a, 0, 'metal'));
        group.add(createMesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 12), m.metalBlack, Math.sin(a) * 0.27, 0.024, Math.cos(a) * 0.27, 0, 0, Math.PI / 2));
      }
      group.add(createMesh(new THREE.CylinderGeometry(0.024, 0.024, 0.38, 16), m.metalChrome, 0, 0.26, 0, 0, 0, 0, 'metal'));
      addRoundedBox(group, 0.5, 0.085, 0.48, 0.03, m.fabricNavy, 0, 0.48, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.46, 0.58, 0.05, 0.02, m.fabricGrey, 0, 0.8, -0.22, -0.08, 0, 0, 'fabric');
      addRoundedBox(group, 0.26, 0.13, 0.05, 0.02, m.fabricNavy, 0, 1.14, -0.24, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.055, 0.025, 0.26, 0.008, m.metalBlack, -0.26, 0.67, 0, 0, 0, 0, 'metal');
      addRoundedBox(group, 0.055, 0.025, 0.26, 0.008, m.metalBlack, 0.26, 0.67, 0, 0, 0, 0, 'metal');
      addContactShadow(group, 0.65, 0.65);
      break;
    }

    case 'bookshelf_office': {
      addRoundedBox(group, 1.0, 1.9, 0.32, 0.008, m.woodDark, 0, 0.95, 0, 0, 0, 0, 'wood');
      for (let i = 1; i <= 5; i++) {
        const y = i * 0.35;
        addRoundedBox(group, 0.94, 0.024, 0.31, 0.004, m.woodWalnut, 0, y, 0, 0, 0, 0, 'wood');
        if (i % 2 === 0) addBookStack(group, -0.35, y + 0.012, 0.02, m, 6);
      }
      addContactShadow(group, 1.05, 0.38);
      break;
    }

    case 'filing_cabinet': {
      addRoundedBox(group, 0.44, 0.66, 0.5, 0.01, m.metalBlack, 0, 0.35, 0, 0, 0, 0, 'metal');
      for (let i = 0; i < 3; i++) {
        addRoundedBox(group, 0.38, 0.18, 0.018, 0.004, m.woodWalnut, 0, 0.16 + i * 0.2, 0.255, 0, 0, 0, 'wood');
      }
      addContactShadow(group, 0.48, 0.54);
      break;
    }

    case 'storage_cabinet_office':
    case 'floating_desk':
    case 'wall_shelves_office':
    case 'printer_cabinet':
    case 'desk_drawer_unit': {
      addRoundedBox(group, 1.0, 0.72, 0.45, 0.01, m.woodOak, 0, 0.4, 0, 0, 0, 0, 'wood');
      addTaperedLegs(group, 0.9, 0.38, 0.08, 0.018, 0.012, m.metalBlack, 0);
      addContactShadow(group, 1.05, 0.5);
      break;
    }

    // =======================================================================
    // ENTRANCE / FOYER
    // =======================================================================
    case 'console_table_foyer': {
      addRoundedBox(group, 1.1, 0.036, 0.32, 0.01, m.marbleWhite, 0, 0.82, 0, 0, 0, 0, 'countertop');
      addTaperedLegs(group, 1.0, 0.26, 0.8, 0.015, 0.011, m.metalBrass, 0);
      addCeramicVase(group, -0.3, 0.838, 0, 0.22, 0.055, m.ceramicWhite);
      addContactShadow(group, 1.15, 0.38);
      break;
    }

    case 'shoe_cabinet': {
      addRoundedBox(group, 0.9, 1.1, 0.28, 0.01, m.woodWalnut, 0, 0.57, 0, 0, 0, 0, 'wood');
      for (let i = 0; i < 3; i++) {
        addRoundedBox(group, 0.82, 0.3, 0.02, 0.005, m.woodWhite, 0, 0.22 + i * 0.34, 0.145, 0, 0, 0, 'wood');
      }
      addContactShadow(group, 0.95, 0.34);
      break;
    }

    case 'shoe_bench': {
      addRoundedBox(group, 0.95, 0.08, 0.38, 0.025, m.fabricBeige, 0, 0.46, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.88, 0.02, 0.32, 0.004, m.metalBlack, 0, 0.2, 0, 0, 0, 0, 'metal');
      addTaperedLegs(group, 0.9, 0.32, 0.44, 0.016, 0.012, m.metalBlack, 0);
      addContactShadow(group, 1.0, 0.44);
      break;
    }

    case 'coat_rack': {
      group.add(createMesh(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 28), m.marbleWhite, 0, 0.02, 0, 0, 0, 0, 'countertop'));
      group.add(createMesh(new THREE.CylinderGeometry(0.022, 0.024, 1.74, 16), m.metalBrass, 0, 0.9, 0, 0, 0, 0, 'metal'));
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        group.add(createMesh(new THREE.CylinderGeometry(0.009, 0.009, 0.18, 10), m.metalBrass, Math.cos(ang) * 0.07, 1.56 + (i % 2) * 0.1, Math.sin(ang) * 0.07, 0.45, ang, 0, 'metal'));
      }
      addContactShadow(group, 0.45, 0.45);
      break;
    }

    case 'mirror_foyer': {
      group.add(createMesh(new THREE.CylinderGeometry(0.4, 0.4, 0.022, 36), m.mirrorGlass, 0, 1.45, 0, Math.PI / 2, 0, 0, 'metal'));
      group.add(createMesh(new THREE.TorusGeometry(0.405, 0.018, 12, 36), m.metalBrass, 0, 1.45, 0, 0, 0, 0, 'metal'));
      break;
    }

    case 'entryway_cabinet':
    case 'key_storage':
    case 'umbrella_stand':
    case 'storage_bench_foyer':
    case 'room_divider_foyer': {
      addRoundedBox(group, 1.0, 0.48, 0.42, 0.012, m.woodWalnut, 0, 0.26, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.98, 0.06, 0.4, 0.02, m.fabricTeal, 0, 0.52, 0, 0, 0, 0, 'fabric');
      addContactShadow(group, 1.05, 0.48);
      break;
    }

    // =======================================================================
    // KIDS' ROOM
    // =======================================================================
    case 'single_bed_kids': {
      addRoundedBox(group, 1.05, 0.22, 1.95, 0.025, m.woodOak, 0, 0.16, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.98, 0.18, 1.86, 0.045, m.fabricBeige, 0, 0.34, 0.02, 0, 0, 0, 'fabric');
      addRoundedBox(group, 1.0, 0.09, 1.2, 0.04, m.fabricKidsBlue, 0, 0.44, 0.34, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.54, 0.11, 0.34, 0.045, m.fabricKidsPink, 0, 0.49, -0.66, 0.15, 0, 0, 'fabric');
      addRoundedBox(group, 1.08, 0.85, 0.08, 0.03, m.woodWhite, 0, 0.52, -0.96, 0, 0, 0, 'wood');
      addContactShadow(group, 1.12, 2.02);
      break;
    }

    case 'bunk_bed_kids': {
      const postGeo = new RoundedBoxGeometry(0.06, 1.65, 0.06, 2, 0.01);
      for (const px of [-0.48, 0.48]) {
        for (const pz of [-0.98, 0.98]) {
          group.add(createMesh(postGeo, m.woodWhite, px, 0.83, pz, 0, 0, 0, 'wood'));
        }
      }
      addRoundedBox(group, 0.95, 0.15, 1.95, 0.03, m.fabricKidsBlue, 0, 0.35, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.95, 0.15, 1.95, 0.03, m.fabricKidsPink, 0, 1.25, 0, 0, 0, 0, 'fabric');
      addRoundedBox(group, 0.04, 0.25, 1.4, 0.01, m.woodOak, 0.46, 1.45, 0.25, 0, 0, 0, 'wood');
      addContactShadow(group, 1.08, 2.05);
      break;
    }

    case 'study_desk_kids': {
      addRoundedBox(group, 1.0, 0.034, 0.55, 0.012, m.woodWhite, 0, 0.68, 0, 0, 0, 0, 'wood');
      addTaperedLegs(group, 0.9, 0.45, 0.66, 0.018, 0.012, m.woodOak, 0.06);
      addContactShadow(group, 1.05, 0.6);
      break;
    }

    case 'toy_storage_kids': {
      addRoundedBox(group, 0.95, 0.78, 0.38, 0.012, m.woodWhite, 0, 0.41, 0, 0, 0, 0, 'wood');
      const binColors = [m.fabricKidsBlue, m.fabricYellow, m.fabricKidsPink];
      for (let r = 0; r < 3; r++) {
        for (let c = -1; c <= 1; c++) {
          addRoundedBox(group, 0.26, 0.18, 0.34, 0.02, binColors[(r + c + 1) % 3], c * 0.29, 0.16 + r * 0.24, 0.02, 0, 0, 0, 'fabric');
        }
      }
      addContactShadow(group, 1.0, 0.44);
      break;
    }

    case 'loft_bed_kids':
    case 'study_chair_kids':
    case 'bookshelf_kids':
    case 'wardrobe_kids':
    case 'chest_drawers_kids':
    case 'storage_bench_kids':
    case 'activity_table_kids': {
      addRoundedBox(group, 0.85, 0.95, 0.32, 0.012, m.woodWhite, 0, 0.5, 0, 0, 0, 0, 'wood');
      addRoundedBox(group, 0.8, 0.03, 0.3, 0.006, m.woodOak, 0, 0.48, 0, 0, 0, 0, 'wood');
      addContactShadow(group, 0.9, 0.38);
      break;
    }

    // =======================================================================
    // DECORATIVE ELEMENTS
    // =======================================================================
    case 'floor_lamp_arc': {
      // Heavy marble cylinder base
      group.add(createMesh(new THREE.CylinderGeometry(0.19, 0.21, 0.045, 32), m.marbleWhite, 0, 0.0225, 0, 0, 0, 0, 'countertop'));
      // Smooth curved arched brass stem using CatmullRomCurve3 + TubeGeometry
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.04, -0.1),
        new THREE.Vector3(0, 0.9, -0.12),
        new THREE.Vector3(0, 1.58, -0.02),
        new THREE.Vector3(0, 1.82, 0.22),
        new THREE.Vector3(0, 1.72, 0.42)
      ]);
      const stemGeo = new THREE.TubeGeometry(curve, 32, 0.013, 12, false);
      group.add(createMesh(stemGeo, m.metalBrass, 0, 0, 0, 0, 0, 0, 'metal'));
      // Brushed brass dome shade + warm emissive bulb
      const shadeGeo = new THREE.SphereGeometry(0.16, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
      const shade = createMesh(shadeGeo, m.metalBrass, 0, 1.63, 0.42, 0, 0, 0, 'metal');
      group.add(shade);
      group.add(createMesh(new THREE.SphereGeometry(0.055, 16, 16), m.warmLightGlow, 0, 1.59, 0.42));
      addContactShadow(group, 0.5, 0.5);
      break;
    }

    case 'potted_monstera':
    case 'fiddle_leaf_plant': {
      const isTall = typeId === 'fiddle_leaf_plant';
      // Sculpted fluted ceramic / terracotta planter
      const potPts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.16, 0),
        new THREE.Vector2(0.22, isTall ? 0.52 : 0.42),
        new THREE.Vector2(0.2, isTall ? 0.52 : 0.42),
        new THREE.Vector2(0.19, isTall ? 0.46 : 0.36)
      ];
      group.add(createMesh(new THREE.LatheGeometry(potPts, 28), isTall ? m.potTerracotta : m.ceramicMatte, 0, 0, 0));
      group.add(createMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.03, 20), m.soilDark, 0, isTall ? 0.47 : 0.37, 0));

      // Leaf blade shape
      const leafShape = new THREE.Shape();
      leafShape.moveTo(0, 0);
      leafShape.bezierCurveTo(0.14, 0.08, 0.16, 0.28, 0, 0.38);
      leafShape.bezierCurveTo(-0.16, 0.28, -0.14, 0.08, 0, 0);
      const leafGeo = new THREE.ShapeGeometry(leafShape, 8);

      const leafCount = isTall ? 14 : 11;
      for (let i = 0; i < leafCount; i++) {
        const ang = (i / leafCount) * Math.PI * 2 + (i % 3) * 0.4;
        const h = (isTall ? 0.72 : 0.52) + (i / leafCount) * (isTall ? 0.85 : 0.55);
        const reach = 0.06 + (i % 3) * 0.05;

        // Curved botanical stem
        const stemCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, isTall ? 0.46 : 0.36, 0),
          new THREE.Vector3(Math.cos(ang) * reach * 0.5, (isTall ? 0.46 : 0.36) + (h - 0.36) * 0.6, Math.sin(ang) * reach * 0.5),
          new THREE.Vector3(Math.cos(ang) * reach, h, Math.sin(ang) * reach)
        ]);
        group.add(createMesh(new THREE.TubeGeometry(stemCurve, 10, 0.008, 6, false), m.plantGreen, 0, 0, 0));

        const leafMesh = createMesh(
          leafGeo,
          i % 2 === 0 ? m.plantGreen : m.plantLightGreen,
          Math.cos(ang) * reach,
          h,
          Math.sin(ang) * reach,
          Math.PI * 0.32,
          -ang + Math.PI / 2,
          0
        );
        const s = isTall ? 0.8 + (i % 3) * 0.15 : 0.9 + (i % 3) * 0.18;
        leafMesh.scale.set(s, s, s);
        group.add(leafMesh);
      }
      addContactShadow(group, 0.55, 0.55);
      break;
    }

    case 'abstract_canvas_art': {
      addRoundedBox(group, 1.24, 0.94, 0.045, 0.006, m.woodOak, 0, 1.45, 0, 0, 0, 0, 'wood');
      group.add(createMesh(new THREE.BoxGeometry(1.16, 0.86, 0.025), m.artCanvasMat, 0, 1.45, 0.015));
      break;
    }

    case 'persian_area_rug': {
      addRoundedBox(group, 2.6, 0.016, 1.9, 0.006, m.rugMat, 0, 0.008, 0, 0, 0, 0, 'fabric');
      break;
    }

    case 'ceiling_light': {
      // Architectural brushed gold LED halo chandelier
      group.add(createMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 24), m.metalBrass, 0, 2.75, 0, 0, 0, 0, 'metal'));
      for (const a of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) {
        group.add(createMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.35, 8), m.metalBrass, Math.cos(a) * 0.38, 2.57, Math.sin(a) * 0.38, 0, 0, 0, 'metal'));
      }
      group.add(createMesh(new THREE.TorusGeometry(0.4, 0.018, 12, 48), m.metalBrass, 0, 2.4, 0, Math.PI / 2, 0, 0, 'metal'));
      group.add(createMesh(new THREE.TorusGeometry(0.39, 0.012, 10, 48), m.warmLightGlow, 0, 2.385, 0, Math.PI / 2, 0, 0));
      break;
    }

    case 'pendant_light_cluster': {
      group.add(createMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 24), m.metalBrass, 0, 1.1, 0, 0, 0, 0, 'metal'));
      const offsets = [
        [-0.22, 0.55, 0.12],
        [0.2, 0.4, -0.14],
        [0.02, 0.25, 0.08]
      ];
      offsets.forEach(([ox, hDrop, oz]) => {
        const cordLen = 1.1 - hDrop;
        group.add(createMesh(new THREE.CylinderGeometry(0.005, 0.005, cordLen, 8), m.metalBlack, ox, hDrop + cordLen / 2, oz, 0, 0, 0, 'metal'));
        group.add(createMesh(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 14), m.metalBrass, ox, hDrop + 0.09, oz, 0, 0, 0, 'metal'));
        group.add(createMesh(new THREE.SphereGeometry(0.11, 24, 24), m.glassSmoked, ox, hDrop, oz, 0, 0, 0, 'metal'));
        group.add(createMesh(new THREE.SphereGeometry(0.036, 12, 12), m.warmLightGlow, ox, hDrop, oz));
      });
      break;
    }

    case 'decor_accessories': {
      // Brass tray + ceramic vases + stacked art books
      addRoundedBox(group, 0.42, 0.018, 0.3, 0.008, m.metalBrass, 0, 0.009, 0, 0, 0, 0, 'metal');
      addRoundedBox(group, 0.22, 0.026, 0.16, 0.004, m.fabricBeige, -0.07, 0.031, 0.02);
      addRoundedBox(group, 0.2, 0.022, 0.15, 0.004, m.fabricNavy, -0.07, 0.055, 0.02);
      addCeramicVase(group, 0.11, 0.018, -0.02, 0.24, 0.052, m.ceramicMatte);
      addCeramicVase(group, 0.03, 0.018, 0.07, 0.14, 0.042, m.potTerracotta);
      break;
    }

    default: {
      addRoundedBox(group, 0.8, 0.8, 0.8, 0.03, m.woodOak, 0, 0.4, 0, 0, 0, 0, 'wood');
      addContactShadow(group, 0.85, 0.85);
      break;
    }
  }

  if (materialOverrides) {
    applyFurnitureMaterialOverrides(group, materialOverrides);
  }

  // Exact grounded dimensions
  const bbox = new THREE.Box3().setFromObject(group);
  const size = new THREE.Vector3();
  bbox.getSize(size);

  const catalogMeta = FURNITURE_CATALOG.find((i) => i.id === typeId);
  group.userData = {
    isFurniture: true,
    typeId,
    category: catalogMeta?.category || 'custom',
    name: catalogMeta?.name || 'Custom Furniture',
    dimensions: size
  };

  return group;
}
