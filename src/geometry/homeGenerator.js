import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  getFlooringTextureSet,
  getPBRTextureSet,
  cloneTextureSetWithRepeat
} from './textureGenerator.js';
import {
  FLOORING_MATERIALS,
  WALL_FINISH_MATERIALS,
  ensureAOUV
} from '../materials/pbrMaterialLibrary.js';
import {
  getRoomBounds,
  solveBuildingWallSegments
} from './roomLayoutSolver.js';
import { generateExteriorArchitecture } from './exteriorGenerator.js';

/**
 * Material presets for walls (8 realistic finishes)
 */
export const WALL_MATERIAL_PRESETS = WALL_FINISH_MATERIALS.reduce((acc, m) => {
  acc[m.id] = m;
  return acc;
}, {});

/**
 * Curated Designer Colour Palette (refined architectural interior tones)
 */
export const DESIGNER_WALL_PALETTE = [
  { name: 'Warm Alabaster', hex: '#f5f2eb' },
  { name: 'Pure Chalk', hex: '#ffffff' },
  { name: 'Soft Greige', hex: '#e4e0d8' },
  { name: 'Warm Linen', hex: '#ede8df' },
  { name: 'Desert Sand', hex: '#d6c7b2' },
  { name: 'Terracotta Clay', hex: '#b85c38' },
  { name: 'Sage Mist', hex: '#8fa896' },
  { name: 'Forest Moss', hex: '#3b624f' },
  { name: 'Deep Emerald', hex: '#14453d' },
  { name: 'Nordic Sky', hex: '#b8cad8' },
  { name: 'Slate Blue', hex: '#4f6272' },
  { name: 'Royal Navy', hex: '#253245' },
  { name: 'Midnight Charcoal', hex: '#1c222b' },
  { name: 'Dusty Rose', hex: '#c78c95' },
  { name: 'Mustard Ochre', hex: '#b88b32' }
];

// Shared Architectural Trim & Glazing Materials
const frameMaterial = new THREE.MeshStandardMaterial({
  color: 0x262b33,
  roughness: 0.36,
  metalness: 0.55,
  envMapIntensity: 0.9
});

const windowSillMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xf1eee8,
  roughness: 0.25,
  metalness: 0.02,
  clearcoat: 0.35,
  clearcoatRoughness: 0.2
});

const baseboardMaterial = new THREE.MeshStandardMaterial({
  color: 0xf4f2ed,
  roughness: 0.42,
  metalness: 0.02
});

const doorWoodMaterial = (() => {
  const tex = getPBRTextureSet('arch_door_walnut', {
    kind: 'wood',
    baseColor: '#6b472d',
    planks: 1,
    plankVariation: 10,
    baseRoughness: 0.42,
    normalStrength: 1.8,
    seed: 701
  }, 256);
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: tex.map,
    normalMap: tex.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: tex.roughnessMap,
    aoMap: tex.aoMap,
    roughness: 1.0,
    metalness: 0.02,
    clearcoat: 0.15,
    clearcoatRoughness: 0.3
  });
})();

const mainDoorWoodMaterial = (() => {
  const tex = getPBRTextureSet('arch_main_door_teak', {
    kind: 'wood',
    baseColor: '#7d4b26',
    planks: 3,
    plankVariation: 12,
    baseRoughness: 0.38,
    normalStrength: 2.0,
    seed: 702
  }, 256);
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: tex.map,
    normalMap: tex.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: tex.roughnessMap,
    aoMap: tex.aoMap,
    roughness: 1.0,
    metalness: 0.02,
    clearcoat: 0.22,
    clearcoatRoughness: 0.25
  });
})();

const doorHandleMaterial = new THREE.MeshStandardMaterial({
  color: 0xd4af5a,
  roughness: 0.24,
  metalness: 0.92,
  envMapIntensity: 1.2
});

const windowGlassMaterial = new THREE.MeshStandardMaterial({
  color: 0xcfe5f5,
  transparent: true,
  opacity: 0.28,
  roughness: 0.06,
  metalness: 0.22,
  envMapIntensity: 1.4,
  side: THREE.DoubleSide
});

/**
 * Creates a PBR Three.js material for an individual wall with synchronized maps and physical UV scaling.
 */
export function createWallMaterial(
  finish = { color: '#f5f2eb', material: 'matte' },
  wallSpanM = 4.0,
  wallHeightM = 3.0
) {
  const preset = WALL_MATERIAL_PRESETS[finish.material] || WALL_MATERIAL_PRESETS.matte;
  const baseSet = getPBRTextureSet(`wall_${preset.id}`, preset.recipe, 256);
  const scaleM = preset.tileMeters || 1.6;
  const cloned = cloneTextureSetWithRepeat(baseSet, Math.max(0.5, wallSpanM / scaleM), Math.max(0.5, wallHeightM / scaleM));

  const tint = preset.tintable !== false
    ? new THREE.Color(finish.color || '#f5f2eb')
    : new THREE.Color('#ffffff');

  const matOpts = {
    color: tint,
    map: cloned.map,
    normalMap: cloned.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: cloned.roughnessMap,
    aoMap: cloned.aoMap,
    aoMapIntensity: 0.6,
    roughness: 1.0,
    metalness: preset.metalness ?? 0.02,
    envMapIntensity: 0.65
  };

  if (preset.clearcoat) {
    matOpts.clearcoat = preset.clearcoat;
    matOpts.clearcoatRoughness = preset.clearcoatRoughness ?? 0.25;
  }

  return new THREE.MeshPhysicalMaterial(matOpts);
}

function createExteriorWallMaterial(exterior = {}, spanM = 4.0, heightM = 3.2) {
  const preset = WALL_MATERIAL_PRESETS.textured || WALL_MATERIAL_PRESETS.matte;
  const baseSet = getPBRTextureSet('ext_wall_stucco', preset.recipe, 256);
  const cloned = cloneTextureSetWithRepeat(baseSet, Math.max(0.5, spanM / 1.8), Math.max(0.5, heightM / 1.8));
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(exterior.facadeColor || '#f3efe6'),
    map: cloned.map,
    normalMap: cloned.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughnessMap: cloned.roughnessMap,
    aoMap: cloned.aoMap,
    aoMapIntensity: 0.55,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.55
  });
}

function applyPlanarWallUVs(geo, w, h, d, centerX, centerY, centerZ, isAlongZ, totalSpan, totalH, spanOrigin) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const ly = pos.getY(i);
    const lz = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const nz = Math.abs(norm.getZ(i));

    const wx = centerX + lx;
    const wy = centerY + ly;
    const wz = centerZ + lz;

    let uCoord;
    if (isAlongZ) {
      uCoord = nx > 0.5 ? (wz - spanOrigin) / totalSpan : (wx + d / 2) / totalSpan;
    } else {
      uCoord = nz > 0.5 ? (wx - spanOrigin) / totalSpan : (wz + w / 2) / totalSpan;
    }
    const vCoord = wy / totalH;
    uv.setXY(i, uCoord, vCoord);
  }
  uv.needsUpdate = true;
  ensureAOUV(geo);
}

function createWallSegmentBox(
  w,
  h,
  d,
  x,
  y,
  z,
  matArrayOrSingle,
  segMeta,
  group,
  colliders,
  totalSpan,
  totalH,
  isAlongZ,
  spanOrigin
) {
  const geo = new THREE.BoxGeometry(w, h, d);
  applyPlanarWallUVs(geo, w, h, d, x, y, z, isAlongZ, totalSpan, totalH, spanOrigin);

  const mesh = new THREE.Mesh(geo, matArrayOrSingle);
  mesh.name = `Wall_${segMeta.roomId}_${segMeta.wallSide}`;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = {
    type: 'wall',
    ...segMeta
  };
  group.add(mesh);

  mesh.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(mesh);
  colliders.push(box);
  return mesh;
}

function addBaseboard(length, x, z, T, isAlongZ, group) {
  if (length < 0.08) return;
  const bbH = 0.085;
  const bbThick = 0.014;
  const geo = isAlongZ
    ? new THREE.BoxGeometry(T + bbThick * 2, bbH, length)
    : new THREE.BoxGeometry(length, bbH, T + bbThick * 2);
  const mesh = new THREE.Mesh(geo, baseboardMaterial);
  mesh.position.set(x, bbH / 2, z);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  group.add(mesh);
}

/**
 * Builds an architectural Door Assembly with open/closed state and closed-door collision support.
 */
function buildDoorAssembly(opening, doorH, T, posX, posZ, isAlongZ, group, colliders) {
  const openingW = opening.width || 0.95;
  const isOpen = opening.open !== false;
  const isMain = Boolean(opening.isMainEntrance);
  const frameThick = 0.055;
  const architraveExtra = 0.025;

  const doorGroup = new THREE.Group();
  doorGroup.position.set(posX, 0, posZ);
  if (isAlongZ) {
    doorGroup.rotation.y = Math.PI / 2;
  }

  const casingDepth = T + architraveExtra;
  const topFrame = new THREE.Mesh(
    new RoundedBoxGeometry(openingW + 0.04, frameThick, casingDepth, 2, 0.008),
    frameMaterial
  );
  topFrame.position.set(0, doorH - frameThick / 2, 0);
  topFrame.castShadow = true;
  doorGroup.add(topFrame);

  const leftFrame = new THREE.Mesh(
    new RoundedBoxGeometry(frameThick, doorH - frameThick, casingDepth, 2, 0.008),
    frameMaterial
  );
  leftFrame.position.set(-openingW / 2 + frameThick / 2, (doorH - frameThick) / 2, 0);
  leftFrame.castShadow = true;
  doorGroup.add(leftFrame);

  const rightFrame = new THREE.Mesh(
    new RoundedBoxGeometry(frameThick, doorH - frameThick, casingDepth, 2, 0.008),
    frameMaterial
  );
  rightFrame.position.set(openingW / 2 - frameThick / 2, (doorH - frameThick) / 2, 0);
  rightFrame.castShadow = true;
  doorGroup.add(rightFrame);

  const leafW = openingW - 2 * frameThick;
  const leafH = doorH - frameThick;
  const leafT = isMain ? 0.055 : 0.046;

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-openingW / 2 + frameThick, 0, 0);
  doorPivot.rotation.y = isOpen ? -Math.PI * 0.42 : 0;

  const leafGeo = ensureAOUV(new RoundedBoxGeometry(leafW, leafH, leafT, 2, 0.006));
  const leafMesh = new THREE.Mesh(leafGeo, isMain ? mainDoorWoodMaterial : doorWoodMaterial);
  leafMesh.position.set(leafW / 2, leafH / 2, 0);
  leafMesh.castShadow = true;
  leafMesh.receiveShadow = true;
  leafMesh.userData = {
    type: 'door',
    doorId: opening.id,
    roomId: opening.ownerRoomId
  };
  doorPivot.add(leafMesh);

  // Brass vertical accent strip (double strips for main entrance door)
  const inlay = new THREE.Mesh(
    new THREE.BoxGeometry(isMain ? 0.025 : 0.015, leafH - 0.16, leafT + 0.004),
    doorHandleMaterial
  );
  inlay.position.set(leafW - 0.16, leafH / 2, 0);
  doorPivot.add(inlay);

  for (const side of [1, -1]) {
    const rosette = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.01, 16),
      doorHandleMaterial
    );
    rosette.rotation.x = Math.PI / 2;
    rosette.position.set(leafW - 0.08, leafH * 0.47, side * (leafT / 2 + 0.005));
    doorPivot.add(rosette);

    const lever = new THREE.Mesh(
      new RoundedBoxGeometry(isMain ? 0.18 : 0.125, 0.018, 0.018, 2, 0.004),
      doorHandleMaterial
    );
    lever.position.set(leafW - 0.12, leafH * 0.47, side * (leafT / 2 + 0.028));
    doorPivot.add(lever);
  }

  doorGroup.add(doorPivot);
  group.add(doorGroup);

  // Closed door blocks walkthrough movement
  if (!isOpen && colliders) {
    doorGroup.updateMatrixWorld(true);
    const doorBox = new THREE.Box3().setFromObject(leafMesh);
    colliders.push(doorBox);
  }
}

/**
 * Builds a realistic architectural Window Assembly (no curtains or blinds).
 */
function buildWindowAssembly(openingW, winH, winSill, T, posX, posZ, isAlongZ, group) {
  const frameThick = 0.045;
  const winGroup = new THREE.Group();
  winGroup.position.set(posX, winSill + winH / 2, posZ);
  if (isAlongZ) {
    winGroup.rotation.y = Math.PI / 2;
  }

  const depth = T * 1.04;

  const frameTop = new THREE.Mesh(
    new RoundedBoxGeometry(openingW, frameThick, depth, 2, 0.006),
    frameMaterial
  );
  frameTop.position.set(0, winH / 2 - frameThick / 2, 0);
  frameTop.castShadow = true;
  winGroup.add(frameTop);

  const frameBot = frameTop.clone();
  frameBot.position.set(0, -winH / 2 + frameThick / 2, 0);
  winGroup.add(frameBot);

  const sillBoard = new THREE.Mesh(
    new RoundedBoxGeometry(openingW + 0.08, 0.032, T + 0.08, 2, 0.006),
    windowSillMaterial
  );
  sillBoard.position.set(0, -winH / 2 + 0.01, 0);
  sillBoard.castShadow = true;
  sillBoard.receiveShadow = true;
  winGroup.add(sillBoard);

  const frameLeft = new THREE.Mesh(
    new RoundedBoxGeometry(frameThick, winH - 2 * frameThick, depth, 2, 0.006),
    frameMaterial
  );
  frameLeft.position.set(-openingW / 2 + frameThick / 2, 0, 0);
  frameLeft.castShadow = true;
  winGroup.add(frameLeft);

  const frameRight = frameLeft.clone();
  frameRight.position.set(openingW / 2 - frameThick / 2, 0, 0);
  winGroup.add(frameRight);

  const mullV = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, winH - 2 * frameThick, T * 0.65),
    frameMaterial
  );
  mullV.castShadow = true;
  winGroup.add(mullV);

  if (winH > 1.3) {
    const mullH = new THREE.Mesh(
      new THREE.BoxGeometry(openingW - 2 * frameThick, 0.024, T * 0.65),
      frameMaterial
    );
    mullH.position.y = winH * 0.15;
    winGroup.add(mullH);
  }

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(openingW - 2 * frameThick, winH - 2 * frameThick, 0.012),
    windowGlassMaterial
  );
  winGroup.add(glass);

  group.add(winGroup);
}

/**
 * Builds a wall segment (either horizontal along X or vertical along Z) with arbitrary multiple openings!
 */
function buildSolvedWallSegment(seg, exteriorConfig, group, colliders) {
  const { axis, coord, spanStart, spanEnd, H, T, openings = [] } = seg;
  const spanLen = spanEnd - spanStart;
  if (spanLen < 0.06) return;

  const isAlongZ = axis === 'z';

  // Build 6-face material array so interior side & exterior/opposite side have independent materials
  let matPayload;
  if (seg.isExterior) {
    const intMat = createWallMaterial(seg.interiorFinish, spanLen, H);
    const extMat = createExteriorWallMaterial(exteriorConfig, spanLen, H);
    const capMat = intMat;
    if (isAlongZ) {
      // +X = face 0, -X = face 1
      matPayload = seg.exteriorDir === 1
        ? [extMat, intMat, capMat, capMat, capMat, capMat]
        : [intMat, extMat, capMat, capMat, capMat, capMat];
    } else {
      // +Z = face 4, -Z = face 5
      matPayload = seg.exteriorDir === 1
        ? [capMat, capMat, capMat, capMat, extMat, intMat]
        : [capMat, capMat, capMat, capMat, intMat, extMat];
    }
  } else {
    const matNeg = createWallMaterial(seg.finishNeg, spanLen, H);
    const matPos = createWallMaterial(seg.finishPos, spanLen, H);
    const capMat = matNeg;
    if (isAlongZ) {
      matPayload = [matPos, matNeg, capMat, capMat, capMat, capMat];
    } else {
      matPayload = [capMat, capMat, capMat, capMat, matPos, matNeg];
    }
  }

  const segMeta = seg.isExterior
    ? { roomId: seg.roomId, roomName: seg.roomName, wallSide: seg.localSide }
    : { roomId: seg.roomAId, roomName: seg.roomAName, wallSide: seg.localSideA };

  // Sort openings along span
  const sortedOps = [...openings]
    .filter((o) => {
      const ow = Math.max(0.4, Math.min(spanLen - 0.16, o.width || 0.95));
      return o.worldCoord - ow / 2 >= spanStart + 0.04 && o.worldCoord + ow / 2 <= spanEnd - 0.04;
    })
    .sort((a, b) => a.worldCoord - b.worldCoord);

  let cursor = spanStart;

  const emitSolidBox = (s, e, yBot, yTop) => {
    const len = e - s;
    const h = yTop - yBot;
    if (len < 0.03 || h < 0.03) return;
    const mid = (s + e) / 2;
    const yMid = (yBot + yTop) / 2;
    if (isAlongZ) {
      createWallSegmentBox(T, h, len, coord, yMid, mid, matPayload, segMeta, group, colliders, spanLen, H, true, spanStart);
    } else {
      createWallSegmentBox(len, h, T, mid, yMid, coord, matPayload, segMeta, group, colliders, spanLen, H, false, spanStart);
    }
  };

  sortedOps.forEach((op) => {
    const ow = Math.max(0.4, Math.min(spanLen - 0.2, op.width || 0.95));
    const opStart = Math.max(cursor + 0.02, op.worldCoord - ow / 2);
    const opEnd = Math.min(spanEnd - 0.02, op.worldCoord + ow / 2);
    if (opEnd <= opStart + 0.3) return;

    // Solid wall piece before opening
    if (opStart - cursor > 0.04) {
      emitSolidBox(cursor, opStart, 0, H);
      const mid = (cursor + opStart) / 2;
      addBaseboard(opStart - cursor, isAlongZ ? coord : mid, isAlongZ ? mid : coord, T, isAlongZ, group);
    }

    const opCenter = (opStart + opEnd) / 2;
    const actualW = opEnd - opStart;

    if (op.type === 'door') {
      const doorH = Math.min(H - 0.1, op.height || 2.2);
      emitSolidBox(opStart, opEnd, doorH, H); // Lintel
      buildDoorAssembly(
        { ...op, width: actualW },
        doorH,
        T,
        isAlongZ ? coord : opCenter,
        isAlongZ ? opCenter : coord,
        isAlongZ,
        group,
        colliders
      );
    } else if (op.type === 'window') {
      const winH = Math.min(H - 0.5, op.height || 1.3);
      const winSill = Math.max(0.4, Math.min(H - winH - 0.15, op.sillHeight || 0.85));
      emitSolidBox(opStart, opEnd, 0, winSill); // Sill wall
      emitSolidBox(opStart, opEnd, winSill + winH, H); // Lintel
      addBaseboard(actualW, isAlongZ ? coord : opCenter, isAlongZ ? opCenter : coord, T, isAlongZ, group);
      buildWindowAssembly(
        actualW,
        winH,
        winSill,
        T,
        isAlongZ ? coord : opCenter,
        isAlongZ ? opCenter : coord,
        isAlongZ,
        group
      );
    }

    cursor = opEnd;
  });

  // Trailing solid span
  if (spanEnd - cursor > 0.04) {
    emitSolidBox(cursor, spanEnd, 0, H);
    const mid = (cursor + spanEnd) / 2;
    addBaseboard(spanEnd - cursor, isAlongZ ? coord : mid, isAlongZ ? mid : coord, T, isAlongZ, group);
  }
}

/**
 * Builds the architectural false ceiling system for a room with realistic cove glow & soft interior fill.
 */
function buildFalseCeiling(room, W, L, H) {
  const config = room.falseCeiling || {
    enabled: true,
    style: 'tray',
    dropHeight: 0.24,
    color: '#faf8f5',
    coveLights: true,
    recessedSpots: true,
    spotCount: 6,
    centralFixture: true
  };

  const dropH = config.dropHeight || 0.24;
  const ceilingY = H - dropH;

  const lightingGroup = new THREE.Group();
  lightingGroup.name = `RoomLighting_${room.id}`;
  lightingGroup.userData = { type: 'lighting', roomId: room.id };

  const coveColor = new THREE.Color(config.coveLightColor || '#ffdfb0');

  if (config.centralFixture !== false) {
    const fixtureGroup = new THREE.Group();
    fixtureGroup.position.set(0, ceilingY, 0);

    const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.025, 24), frameMaterial);
    fixtureGroup.add(baseDisc);

    const centralLightDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.014, 24),
      new THREE.MeshStandardMaterial({
        color: 0xfff5e0,
        emissive: 0xffdca8,
        emissiveIntensity: 1.4,
        roughness: 0.2
      })
    );
    centralLightDisc.position.y = -0.015;
    fixtureGroup.add(centralLightDisc);

    // Single combined warm PointLight per room to keep WebGL fragment shaders fast
    const interiorLight = new THREE.PointLight(0xfff4e0, config.coveLights ? 0.95 : 0.72, Math.max(W, L) * 2.8, 2.0);
    interiorLight.position.set(0, -0.35, 0);
    interiorLight.userData = { isInteriorLight: true, baseIntensity: config.coveLights ? 0.95 : 0.72 };
    fixtureGroup.add(interiorLight);

    lightingGroup.add(fixtureGroup);
  } else if (config.coveLights) {
    const coveLight = new THREE.PointLight(coveColor, 0.6, Math.max(W, L) * 2.5, 2.0);
    coveLight.position.set(0, ceilingY - 0.14, 0);
    coveLight.userData = { isInteriorLight: true, baseIntensity: 0.6 };
    lightingGroup.add(coveLight);
  }

  if (!config.enabled) {
    return { ceilingGroup: null, lightingGroup };
  }

  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = `FalseCeiling_${room.id}`;
  ceilingGroup.userData = { type: 'ceiling', roomId: room.id };

  const gypsumTex = getPBRTextureSet('ceiling_gypsum', {
    kind: 'matte',
    baseColor: '#ffffff',
    baseRoughness: 0.88,
    normalStrength: 0.8,
    seed: 711
  }, 256);

  const ceilingColor = new THREE.Color(config.color || '#faf8f5');
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: ceilingColor,
    map: gypsumTex.map,
    normalMap: gypsumTex.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.9,
    metalness: 0.01,
    side: THREE.DoubleSide
  });

  const coveGlowMat = new THREE.MeshStandardMaterial({
    color: coveColor,
    emissive: coveColor,
    emissiveIntensity: 2.0,
    roughness: 0.3
  });

  const style = config.style || 'tray';

  if (style === 'flat') {
    const flatMesh = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, L), ceilingMat);
    flatMesh.position.set(0, ceilingY, 0);
    flatMesh.receiveShadow = true;
    ceilingGroup.add(flatMesh);
  } else if (style === 'perimeter_drop') {
    const borderW = 0.5;
    const borderThick = 0.08;
    const innerW = Math.max(0.5, W - borderW * 2);
    const innerL = Math.max(0.5, L - borderW * 2);

    const centerMesh = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.04, innerL), ceilingMat);
    centerMesh.position.set(0, ceilingY + 0.1, 0);
    centerMesh.receiveShadow = true;
    ceilingGroup.add(centerMesh);

    const northP = new THREE.Mesh(new THREE.BoxGeometry(W, borderThick, borderW), ceilingMat);
    northP.position.set(0, ceilingY, -L / 2 + borderW / 2);
    ceilingGroup.add(northP);

    const southP = new THREE.Mesh(new THREE.BoxGeometry(W, borderThick, borderW), ceilingMat);
    southP.position.set(0, ceilingY, L / 2 - borderW / 2);
    ceilingGroup.add(southP);

    const westP = new THREE.Mesh(new THREE.BoxGeometry(borderW, borderThick, L - borderW * 2), ceilingMat);
    westP.position.set(-W / 2 + borderW / 2, ceilingY, 0);
    ceilingGroup.add(westP);

    const eastP = new THREE.Mesh(new THREE.BoxGeometry(borderW, borderThick, L - borderW * 2), ceilingMat);
    eastP.position.set(W / 2 - borderW / 2, ceilingY, 0);
    ceilingGroup.add(eastP);

    if (config.coveLights) {
      const stripN = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.015, 0.02), coveGlowMat);
      stripN.position.set(0, ceilingY + 0.045, -innerL / 2 + 0.01);
      ceilingGroup.add(stripN);
      const stripS = stripN.clone();
      stripS.position.set(0, ceilingY + 0.045, innerL / 2 - 0.01);
      ceilingGroup.add(stripS);
    }
  } else if (style === 'stepped') {
    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, L), ceilingMat);
    tier1.position.set(0, ceilingY + 0.12, 0);
    ceilingGroup.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.8, W - 0.7), 0.06, Math.max(0.8, L - 0.7)), ceilingMat);
    tier2.position.set(0, ceilingY + 0.06, 0);
    ceilingGroup.add(tier2);

    const tier3 = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.4, W - 1.4), 0.06, Math.max(0.4, L - 1.4)), ceilingMat);
    tier3.position.set(0, ceilingY, 0);
    ceilingGroup.add(tier3);

    if (config.coveLights) {
      const coveW = Math.max(0.4, W - 1.38);
      const coveL = Math.max(0.4, L - 1.38);
      const glowFrame = new THREE.Mesh(new THREE.BoxGeometry(coveW, 0.012, coveL), coveGlowMat);
      glowFrame.position.set(0, ceilingY + 0.032, 0);
      ceilingGroup.add(glowFrame);
    }
  } else {
    const trayBorder = 0.45;
    const trayThick = 0.06;
    const innerW = Math.max(0.4, W - trayBorder * 2);
    const innerL = Math.max(0.4, L - trayBorder * 2);

    const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.03, innerL), ceilingMat);
    centerPanel.position.set(0, ceilingY + 0.08, 0);
    ceilingGroup.add(centerPanel);

    const northS = new THREE.Mesh(new THREE.BoxGeometry(W, trayThick, trayBorder), ceilingMat);
    northS.position.set(0, ceilingY, -L / 2 + trayBorder / 2);
    ceilingGroup.add(northS);

    const southS = new THREE.Mesh(new THREE.BoxGeometry(W, trayThick, trayBorder), ceilingMat);
    southS.position.set(0, ceilingY, L / 2 - trayBorder / 2);
    ceilingGroup.add(southS);

    const westS = new THREE.Mesh(new THREE.BoxGeometry(trayBorder, trayThick, L - trayBorder * 2), ceilingMat);
    westS.position.set(-W / 2 + trayBorder / 2, ceilingY, 0);
    ceilingGroup.add(westS);

    const eastS = new THREE.Mesh(new THREE.BoxGeometry(trayBorder, trayThick, L - trayBorder * 2), ceilingMat);
    eastS.position.set(W / 2 - trayBorder / 2, ceilingY, 0);
    ceilingGroup.add(eastS);

    if (config.coveLights) {
      const stripN = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.014, 0.018), coveGlowMat);
      stripN.position.set(0, ceilingY + 0.035, -innerL / 2 + 0.01);
      ceilingGroup.add(stripN);
      const stripS = stripN.clone();
      stripS.position.set(0, ceilingY + 0.035, innerL / 2 - 0.01);
      ceilingGroup.add(stripS);
      const stripW = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, innerL), coveGlowMat);
      stripW.position.set(-innerW / 2 + 0.01, ceilingY + 0.035, 0);
      ceilingGroup.add(stripW);
      const stripE = stripW.clone();
      stripE.position.set(innerW / 2 - 0.01, ceilingY + 0.035, 0);
      ceilingGroup.add(stripE);
    }
  }

  if (config.recessedSpots !== false) {
    const spotCount = config.spotCount || 4;
    const spotGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.018, 20);
    const spotGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff5e0,
      emissive: 0xffdca8,
      emissiveIntensity: 1.8,
      roughness: 0.2
    });
    const spotTrimMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.3, metalness: 0.5 });

    const spanX = (W / 2) * 0.65;
    const spanZ = (L / 2) * 0.65;

    const spotPositions = [
      [-spanX, spanZ],
      [spanX, spanZ],
      [-spanX, -spanZ],
      [spanX, -spanZ]
    ];
    if (spotCount >= 6) spotPositions.push([0, spanZ], [0, -spanZ]);
    if (spotCount >= 8) spotPositions.push([-spanX, 0], [spanX, 0]);

    spotPositions.forEach(([sx, sz]) => {
      const spotMesh = new THREE.Mesh(spotGeo, spotTrimMat);
      spotMesh.position.set(sx, ceilingY - 0.01, sz);
      const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.04, 20), spotGlowMat);
      glowDisc.rotation.x = Math.PI / 2;
      glowDisc.position.y = -0.01;
      spotMesh.add(glowDisc);
      ceilingGroup.add(spotMesh);
    });
  }

  return { ceilingGroup, lightingGroup };
}

function createFloorLabel(name, areaM2, w, l) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(250, 248, 245, 0.9)';
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(16, 16, 480, 160, 20);
  } else {
    ctx.rect(16, 16, 480, 160);
  }
  ctx.fill();

  ctx.strokeStyle = 'rgba(74, 110, 138, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#23272e';
  ctx.font = '600 36px Inter, sans-serif';
  ctx.fillText(name, 256, 82);

  ctx.fillStyle = '#4a6e8a';
  ctx.font = '26px Inter, sans-serif';
  const sqFt = Math.round(Number(areaM2) * 10.7639);
  ctx.fillText(`${sqFt} sq ft · ${areaM2} m²`, 256, 134);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(Math.min(2.1, w * 0.55), Math.min(0.78, l * 0.28));
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0.01, 0);
  mesh.userData = { type: 'roomLabel' };
  return mesh;
}

/**
 * Generates floor, label, ceiling, and lighting for a room (walls are handled by the deduplicated solver).
 */
function buildRoomInteriorShell(room, showCeiling = true, showLabels = false) {
  const b = getRoomBounds(room);
  const flooring = room.flooring || 'italian_marble';

  const roomGroup = new THREE.Group();
  roomGroup.name = `Room_${room.id}`;
  roomGroup.position.set(b.cx, 0, b.cz);

  const areaM2 = (b.W * b.L).toFixed(2);
  roomGroup.userData = {
    roomId: room.id,
    roomName: room.name,
    areaM2
  };

  // Floor slab
  const floorThickness = 0.05;
  const floorGeo = ensureAOUV(new THREE.BoxGeometry(b.W, floorThickness, b.L));
  const floorMaps = getFlooringTextureSet(flooring, b.W, b.L);
  const floorDef = FLOORING_MATERIALS.find((f) => f.id === flooring);

  const floorMat = new THREE.MeshPhysicalMaterial({
    color: flooring === 'slate' ? 0x94a3b8 : 0xffffff,
    map: floorMaps.map,
    normalMap: floorMaps.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: floorMaps.roughnessMap,
    aoMap: floorMaps.aoMap,
    aoMapIntensity: 0.6,
    roughness: 1.0,
    metalness: floorDef?.metalness ?? 0.03,
    clearcoat: floorDef?.clearcoat ?? (flooring.includes('marble') ? 0.55 : flooring.includes('tile') ? 0.35 : 0.14),
    clearcoatRoughness: floorDef?.clearcoatRoughness ?? 0.16,
    envMapIntensity: 0.85,
    side: THREE.DoubleSide
  });

  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.name = `Floor_${room.id}`;
  floorMesh.position.set(0, -floorThickness / 2, 0);
  floorMesh.receiveShadow = true;
  floorMesh.userData = {
    type: 'floor',
    roomId: room.id
  };
  roomGroup.add(floorMesh);

  // Room label
  const labelMesh = createFloorLabel(room.name, areaM2, b.W, b.L);
  labelMesh.visible = Boolean(showLabels);
  roomGroup.add(labelMesh);

  // False Ceiling & Interior Lighting
  const ceilingResult = buildFalseCeiling(room, b.W, b.L, b.H);
  if (ceilingResult) {
    const { ceilingGroup, lightingGroup } = ceilingResult;
    if (ceilingGroup) {
      ceilingGroup.visible = Boolean(showCeiling);
      roomGroup.add(ceilingGroup);
    }
    if (lightingGroup) {
      lightingGroup.visible = true;
      roomGroup.add(lightingGroup);
    }
  }

  return roomGroup;
}

/**
 * Generates the unified architectural home (shared-wall deduplicated interiors + realistic exterior + roof).
 */
export function generateHomeLayout(
  project,
  showCeiling = true,
  showLabels = false,
  showRoof = true
) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'HomeLayout';

  const allColliders = [];
  const rooms = Array.isArray(project?.rooms) && project.rooms.length > 0 ? project.rooms : [];

  // 1. Room floors, false ceilings, room lighting & labels
  rooms.forEach((room) => {
    const roomShell = buildRoomInteriorShell(room, showCeiling, showLabels);
    rootGroup.add(roomShell);
  });

  // 2. Deduplicated Shared & Exterior Walls with Doors & Windows
  const wallsGroup = new THREE.Group();
  wallsGroup.name = 'SolvedArchitecturalWalls';
  const { segments, contacts } = solveBuildingWallSegments(rooms);
  segments.forEach((seg) => {
    buildSolvedWallSegment(seg, project?.exterior || {}, wallsGroup, allColliders);
  });
  rootGroup.add(wallsGroup);

  // 3. Realistic Exterior Architecture, Terrace Roof, Driveway, Parking & Outdoor Plinth
  const exteriorGroup = generateExteriorArchitecture(project, rooms, showRoof);
  rootGroup.add(exteriorGroup);

  rootGroup.userData = {
    isHomeLayout: true,
    colliders: allColliders,
    roomCount: rooms.length,
    sharedContacts: contacts
  };

  return rootGroup;
}
