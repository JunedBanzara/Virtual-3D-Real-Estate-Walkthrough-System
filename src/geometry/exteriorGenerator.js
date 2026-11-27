import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getRoomBounds } from './roomLayoutSolver.js';
import { getPBRTextureSet, cloneTextureSetWithRepeat } from './textureGenerator.js';
import { ensureAOUV } from '../materials/pbrMaterialLibrary.js';

/**
 * Generates realistic modern Indian residential exterior architecture:
 *  - Stepped concrete plinth & entrance steps
 *  - Roof slabs with teak soffit overhangs, terrace parapet & pergola
 *  - Window sunshades (chajjas) & stone-clad architectural pilasters
 *  - Covered entrance portico & stepped pathway
 *  - Outdoor concrete courtyard, compound planters & perimeter walls
 *  - Dedicated car parking bay with carport pergola & modern sedan
 */

function createFacadeMaterial(exterior = {}) {
  const colorHex = exterior.facadeColor || '#f3efe6';
  const tex = getPBRTextureSet(
    'ext_facade_stucco',
    { kind: 'stucco', baseColor: '#ffffff', baseRoughness: 0.86, normalStrength: 2.0, seed: 801 },
    256
  );
  const cloned = cloneTextureSetWithRepeat(tex, 1.5, 1.5);
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    map: cloned.map,
    normalMap: cloned.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: cloned.roughnessMap,
    roughness: 0.9,
    metalness: 0.02
  });
}

function createStoneAccentMaterial(accentId = 'stone_cladding') {
  const tex = getPBRTextureSet(
    `ext_accent_${accentId}`,
    { kind: 'stone_cladding', baseColor: '#9c9489', baseRoughness: 0.86, normalStrength: 3.0, seed: 802 },
    256
  );
  const cloned = cloneTextureSetWithRepeat(tex, 1.2, 1.8);
  return new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: cloned.map,
    normalMap: cloned.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: cloned.roughnessMap,
    roughness: 0.88,
    metalness: 0.03
  });
}

function createConcreteGroundMaterial(repeatX = 10, repeatY = 10) {
  const tex = getPBRTextureSet(
    'ext_concrete_court',
    { kind: 'concrete', baseColor: '#c9c5bd', baseRoughness: 0.82, normalStrength: 1.8, seed: 803 },
    256
  );
  const cloned = cloneTextureSetWithRepeat(tex, repeatX, repeatY);
  return new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: cloned.map,
    normalMap: cloned.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: cloned.roughnessMap,
    roughness: 0.88,
    metalness: 0.02
  });
}

function buildModernParkedCar() {
  const car = new THREE.Group();
  car.name = 'ParkedSedan';

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x4b5866,
    roughness: 0.22,
    metalness: 0.65,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.25
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x161e29,
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1.0,
    opacity: 0.86,
    transparent: true
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1f2329, roughness: 0.55, metalness: 0.35 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.88, metalness: 0.05 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.22, metalness: 0.88 });
  const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfff8e6, emissive: 0xffe4b5, emissiveIntensity: 0.9 });
  const taillightMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0xdc2626, emissiveIntensity: 0.6 });

  // Lower chassis body (4.4m long × 1.82m wide)
  const lowerBody = new THREE.Mesh(new RoundedBoxGeometry(1.82, 0.58, 4.35, 3, 0.14), bodyMat);
  lowerBody.position.set(0, 0.48, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  car.add(lowerBody);

  // Cabin greenhouse
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.48, 2.25, 3, 0.16), bodyMat);
  cabin.position.set(0, 0.94, -0.15);
  cabin.castShadow = true;
  car.add(cabin);

  // Tinted windshield & rear glass + side windows
  const windshield = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.38, 2.02, 2, 0.08), glassMat);
  windshield.position.set(0, 0.94, -0.14);
  car.add(windshield);

  // Grille & bumpers
  const grille = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.22, 0.06, 2, 0.02), trimMat);
  grille.position.set(0, 0.42, 2.17);
  car.add(grille);

  for (const sx of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.1, 0.06, 2, 0.02), headlightMat);
    hl.position.set(sx, 0.54, 2.16);
    car.add(hl);

    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.09, 0.06, 2, 0.02), taillightMat);
    tl.position.set(sx, 0.58, -2.16);
    car.add(tl);
  }

  // 4 Wheels with alloy rims
  const wheelOffsets = [
    [-0.86, 0.32, 1.32],
    [0.86, 0.32, 1.32],
    [-0.86, 0.32, -1.32],
    [0.86, 0.32, -1.32]
  ];
  const tireGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 24);
  const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.235, 16);
  wheelOffsets.forEach(([wx, wy, wz]) => {
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, wy, wz);
    tire.castShadow = true;
    car.add(tire);

    const rim = new THREE.Mesh(rimGeo, alloyMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx, wy, wz);
    car.add(rim);
  });

  return car;
}

function buildPlanterBox(w, d, x, y, z, trimMat) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);

  const box = new THREE.Mesh(new RoundedBoxGeometry(w, 0.42, d, 2, 0.03), trimMat);
  box.position.y = 0.21;
  box.castShadow = true;
  box.receiveShadow = true;
  grp.add(box);

  const soil = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.12, 0.06, d - 0.12),
    new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.95 })
  );
  soil.position.y = 0.41;
  grp.add(soil);

  const bushMat = new THREE.MeshStandardMaterial({ color: 0x3f6a48, roughness: 0.82 });
  const count = Math.max(2, Math.round(w / 0.65));
  for (let i = 0; i < count; i++) {
    const bx = -w / 2 + 0.35 + (i / Math.max(1, count - 1 || 1)) * Math.max(0.2, w - 0.7);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 1), bushMat);
    bush.position.set(count === 1 ? 0 : bx, 0.56, 0);
    bush.scale.set(1.1, 0.85, 0.95);
    bush.castShadow = true;
    grp.add(bush);
  }
  return grp;
}

export function generateExteriorArchitecture(project, rooms = [], showRoof = true) {
  const exterior = project?.exterior || {};
  const extRoot = new THREE.Group();
  extRoot.name = 'ExteriorArchitecture';

  const boundsList = rooms.map(getRoomBounds);
  if (boundsList.length === 0) return extRoot;

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let maxH = 3.2;

  boundsList.forEach((b) => {
    minX = Math.min(minX, b.minX);
    maxX = Math.max(maxX, b.maxX);
    minZ = Math.min(minZ, b.minZ);
    maxZ = Math.max(maxZ, b.maxZ);
    maxH = Math.max(maxH, b.H);
  });

  const houseCenterX = (minX + maxX) / 2;
  const houseCenterZ = (minZ + maxZ) / 2;
  const houseW = maxX - minX;
  const houseL = maxZ - minZ;

  const facadeMat = createFacadeMaterial(exterior);
  const stoneMat = createStoneAccentMaterial(exterior.accentMaterial || 'stone_cladding');
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(exterior.trimColor || '#3a3530'),
    roughness: 0.65,
    metalness: 0.15
  });
  const soffitWoodMat = new THREE.MeshStandardMaterial({
    color: 0x8f5b34,
    roughness: 0.52,
    metalness: 0.04
  });
  const parapetMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(exterior.facadeColor || '#f3efe6'),
    roughness: 0.85
  });
  const graniteMat = new THREE.MeshPhysicalMaterial({
    color: 0x2d3036,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.45
  });
  const glassRailMat = new THREE.MeshStandardMaterial({
    color: 0xcfe5f5,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.2,
    envMapIntensity: 1.3,
    side: THREE.DoubleSide
  });

  // -------------------------------------------------------------------------
  // 1. OUTDOOR CONCRETE COURTYARD & LANDSCAPING PLINTH
  // -------------------------------------------------------------------------
  const groundY = -0.18;
  const yardW = Math.max(24, houseW + 14);
  const yardL = Math.max(22, houseL + 13);
  const yardCenterX = houseCenterX + 1.2;
  const yardCenterZ = houseCenterZ + 1.4;

  const concreteGroundMat = createConcreteGroundMaterial(yardW / 2.5, yardL / 2.5);
  const concreteYard = new THREE.Mesh(
    ensureAOUV(new THREE.BoxGeometry(yardW, 0.08, yardL)),
    concreteGroundMat
  );
  concreteYard.position.set(yardCenterX, groundY - 0.04, yardCenterZ);
  concreteYard.receiveShadow = true;
  concreteYard.raycast = () => {};
  extRoot.add(concreteYard);

  // Subtle green lawn border strips on left & back garden edge
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x5c7f4f, roughness: 0.94 });
  const leftLawn = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, yardL - 1.2), lawnMat);
  leftLawn.position.set(yardCenterX - yardW / 2 + 1.5, groundY - 0.032, yardCenterZ);
  leftLawn.receiveShadow = true;
  leftLawn.raycast = () => {};
  extRoot.add(leftLawn);

  // Low modern compound boundary wall (back & left/right sides, open driveway at front)
  const boundaryMat = new THREE.MeshStandardMaterial({ color: 0xe6e0d5, roughness: 0.88 });
  const wallH = 1.15;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(yardW, wallH, 0.22), boundaryMat);
  backWall.position.set(yardCenterX, groundY + wallH / 2, yardCenterZ - yardL / 2 + 0.11);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  extRoot.add(backWall);

  const leftBoundary = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, yardL), boundaryMat);
  leftBoundary.position.set(yardCenterX - yardW / 2 + 0.11, groundY + wallH / 2, yardCenterZ);
  leftBoundary.castShadow = true;
  leftBoundary.receiveShadow = true;
  extRoot.add(leftBoundary);

  const rightBoundary = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, yardL), boundaryMat);
  rightBoundary.position.set(yardCenterX + yardW / 2 - 0.11, groundY + wallH / 2, yardCenterZ);
  rightBoundary.castShadow = true;
  rightBoundary.receiveShadow = true;
  extRoot.add(rightBoundary);

  // -------------------------------------------------------------------------
  // 2. STEPPED HOUSE PLINTH & ENTRANCE PORTICO / STEPS
  // -------------------------------------------------------------------------
  boundsList.forEach((b) => {
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(b.W + 0.16, 0.14, b.L + 0.16),
      graniteMat
    );
    plinth.position.set(b.cx, -0.11, b.cz);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    plinth.raycast = () => {};
    extRoot.add(plinth);
  });

  // Find Main Entrance Door (or front-most foyer/living door)
  let entranceRoom = rooms.find((r) => (r.doors || []).some((d) => d.isMainEntrance)) ||
    rooms.find((r) => r.type === 'foyer') ||
    rooms[0];
  const entranceBounds = getRoomBounds(entranceRoom);
  const entranceDoor = (entranceRoom.doors || []).find((d) => d.isMainEntrance) ||
    (entranceRoom.doors || [])[0];
  const doorOffset = entranceDoor ? Number(entranceDoor.position) || 0 : 0;
  const porticoX = entranceBounds.cx + doorOffset;
  const porticoZ = entranceBounds.maxZ;

  // Front Verandah Porch Landing + 2 Granite Steps
  const porchLanding = new THREE.Mesh(
    new RoundedBoxGeometry(2.6, 0.13, 1.35, 2, 0.015),
    graniteMat
  );
  porchLanding.position.set(porticoX, -0.115, porticoZ + 0.68);
  porchLanding.receiveShadow = true;
  porchLanding.castShadow = true;
  extRoot.add(porchLanding);

  const step1 = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.07, 0.45, 2, 0.01), graniteMat);
  step1.position.set(porticoX, -0.145, porticoZ + 1.56);
  step1.receiveShadow = true;
  extRoot.add(step1);

  // Architectural Entrance Canopy & Stone Pilasters
  const canopy = new THREE.Mesh(
    new RoundedBoxGeometry(3.0, 0.16, 1.65, 2, 0.02),
    trimMat
  );
  canopy.position.set(porticoX, entranceBounds.H - 0.15, porticoZ + 0.8);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  extRoot.add(canopy);

  const canopySoffit = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.03, 1.45), soffitWoodMat);
  canopySoffit.position.set(porticoX, entranceBounds.H - 0.24, porticoZ + 0.78);
  extRoot.add(canopySoffit);

  // Two slim architectural columns supporting porch canopy
  for (const dx of [-1.25, 1.25]) {
    const col = new THREE.Mesh(new RoundedBoxGeometry(0.18, entranceBounds.H - 0.1, 0.18, 2, 0.02), stoneMat);
    col.position.set(porticoX + dx, (entranceBounds.H - 0.1) / 2 - 0.1, porticoZ + 1.35);
    col.castShadow = true;
    col.receiveShadow = true;
    extRoot.add(col);
  }

  // Porch warm downlight & sconces
  const porchGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff3d1, emissive: 0xffd28a, emissiveIntensity: 1.8 })
  );
  porchGlow.position.set(porticoX, entranceBounds.H - 0.255, porticoZ + 0.75);
  extRoot.add(porchGlow);

  const porchLight = new THREE.PointLight(0xffdfb0, 0.75, 7, 1.8);
  porchLight.position.set(porticoX, entranceBounds.H - 0.4, porticoZ + 0.85);
  porchLight.userData = { isInteriorLight: true, baseIntensity: 0.75 };
  extRoot.add(porchLight);

  // Entrance Walkway Pavers leading from steps toward street
  const walkLen = Math.max(4.5, yardCenterZ + yardL / 2 - (porticoZ + 1.8));
  const paverMat = new THREE.MeshStandardMaterial({ color: 0xd5cec2, roughness: 0.78 });
  const paverCount = Math.max(4, Math.floor(walkLen / 0.85));
  for (let i = 0; i < paverCount; i++) {
    const paver = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.035, 0.65, 2, 0.01), paverMat);
    paver.position.set(porticoX, groundY + 0.015, porticoZ + 2.15 + i * 0.84);
    paver.receiveShadow = true;
    extRoot.add(paver);
  }

  // Planter boxes flanking entrance pathway
  extRoot.add(buildPlanterBox(1.8, 0.55, porticoX - 2.0, groundY, porticoZ + 1.8, trimMat));
  extRoot.add(buildPlanterBox(1.8, 0.55, porticoX + 2.0, groundY, porticoZ + 1.8, trimMat));

  // -------------------------------------------------------------------------
  // 3. ARCHITECTURAL EXTERIOR WINDOW CHAJJAS & CORNER STONE PILASTERS
  // -------------------------------------------------------------------------
  rooms.forEach((room) => {
    const b = getRoomBounds(room);
    (room.windows || []).forEach((w) => {
      const winW = Number(w.width) || 1.5;
      const winH = Number(w.height) || 1.2;
      const sill = Number(w.sillHeight) || 0.9;
      const topY = sill + winH + 0.1;
      const chajjaMat = trimMat;

      if (w.wall === 'south') {
        const chajja = new THREE.Mesh(new RoundedBoxGeometry(winW + 0.28, 0.07, 0.42, 2, 0.01), chajjaMat);
        chajja.position.set(b.cx + (w.position || 0), topY, b.maxZ + 0.18);
        chajja.castShadow = true;
        extRoot.add(chajja);
      } else if (w.wall === 'north') {
        const chajja = new THREE.Mesh(new RoundedBoxGeometry(winW + 0.28, 0.07, 0.42, 2, 0.01), chajjaMat);
        chajja.position.set(b.cx + (w.position || 0), topY, b.minZ - 0.18);
        chajja.castShadow = true;
        extRoot.add(chajja);
      } else if (w.wall === 'east') {
        const chajja = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.07, winW + 0.28, 2, 0.01), chajjaMat);
        chajja.position.set(b.maxX + 0.18, topY, b.cz + (w.position || 0));
        chajja.castShadow = true;
        extRoot.add(chajja);
      } else if (w.wall === 'west') {
        const chajja = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.07, winW + 0.28, 2, 0.01), chajjaMat);
        chajja.position.set(b.minX - 0.18, topY, b.cz + (w.position || 0));
        chajja.castShadow = true;
        extRoot.add(chajja);
      }
    });
  });

  // -------------------------------------------------------------------------
  // 4. DEDICATED CAR PARKING BAY & CARPORT PERGOLA
  // -------------------------------------------------------------------------
  if (exterior.showParking !== false) {
    const parkW = 4.2;
    const parkL = 5.6;
    const parkX = Math.max(porticoX + 4.4, maxX - parkW / 2 - 0.2);
    const parkZ = maxZ + 1.2;

    const parkingGroup = new THREE.Group();
    parkingGroup.name = 'CarParkingArea';

    const bayPad = new THREE.Mesh(
      new RoundedBoxGeometry(parkW, 0.045, parkL, 2, 0.012),
      new THREE.MeshStandardMaterial({ color: 0x9ea4ab, roughness: 0.78 })
    );
    bayPad.position.set(parkX, groundY + 0.022, parkZ);
    bayPad.receiveShadow = true;
    parkingGroup.add(bayPad);

    // Subtle architectural bay border lines
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.7 });
    for (const sx of [-parkW / 2 + 0.16, parkW / 2 - 0.16]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.008, parkL - 0.4), lineMat);
      stripe.position.set(parkX + sx, groundY + 0.048, parkZ);
      parkingGroup.add(stripe);
    }

    // Wheel stoppers
    const stopper = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.1, 0.16, 2, 0.03), trimMat);
    stopper.position.set(parkX, groundY + 0.08, parkZ - parkL / 2 + 0.55);
    stopper.castShadow = true;
    parkingGroup.add(stopper);

    // Modern steel & teak carport pergola
    const carportH = 2.65;
    for (const [cx, cz] of [
      [parkX - parkW / 2 + 0.15, parkZ - parkL / 2 + 0.25],
      [parkX + parkW / 2 - 0.15, parkZ - parkL / 2 + 0.25],
      [parkX - parkW / 2 + 0.15, parkZ + parkL / 2 - 0.25],
      [parkX + parkW / 2 - 0.15, parkZ + parkL / 2 - 0.25]
    ]) {
      const post = new THREE.Mesh(new RoundedBoxGeometry(0.14, carportH, 0.14, 2, 0.015), trimMat);
      post.position.set(cx, groundY + carportH / 2, cz);
      post.castShadow = true;
      parkingGroup.add(post);
    }

    // Pergola perimeter beams & teak louvers
    const beamFrame = new THREE.Mesh(new RoundedBoxGeometry(parkW + 0.2, 0.14, 0.14, 2, 0.01), trimMat);
    const beamFront = beamFrame.clone();
    beamFront.position.set(parkX, groundY + carportH, parkZ + parkL / 2 - 0.25);
    parkingGroup.add(beamFront);
    const beamBack = beamFrame.clone();
    beamBack.position.set(parkX, groundY + carportH, parkZ - parkL / 2 + 0.25);
    parkingGroup.add(beamBack);

    for (const sx of [-parkW / 2 + 0.15, parkW / 2 - 0.15]) {
      const sideBeam = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.14, parkL, 2, 0.01), trimMat);
      sideBeam.position.set(parkX + sx, groundY + carportH, parkZ);
      sideBeam.castShadow = true;
      parkingGroup.add(sideBeam);
    }

    for (let l = -4; l <= 4; l++) {
      const louver = new THREE.Mesh(new RoundedBoxGeometry(parkW - 0.2, 0.09, 0.07, 2, 0.01), soffitWoodMat);
      louver.position.set(parkX, groundY + carportH + 0.02, parkZ + l * 0.52);
      louver.castShadow = true;
      parkingGroup.add(louver);
    }

    if (exterior.showCar !== false) {
      const car = buildModernParkedCar();
      car.position.set(parkX, groundY + 0.045, parkZ + 0.15);
      car.rotation.y = Math.PI; // Parked nose-in toward house
      parkingGroup.add(car);
    }

    extRoot.add(parkingGroup);
  }

  // -------------------------------------------------------------------------
  // 5. ARCHITECTURAL ROOF & TERRACE STRUCTURE (Toggleable by View Mode)
  // -------------------------------------------------------------------------
  const roofGroup = new THREE.Group();
  roofGroup.name = 'RoofAndTerrace';
  roofGroup.userData = { type: 'roof' };
  roofGroup.visible = Boolean(showRoof);

  const roofOverhang = 0.36;
  boundsList.forEach((b) => {
    // Primary RCC Roof Slab with subtle overhang
    const slab = new THREE.Mesh(
      new RoundedBoxGeometry(b.W + roofOverhang * 2, 0.18, b.L + roofOverhang * 2, 2, 0.02),
      parapetMat
    );
    slab.position.set(b.cx, b.H + 0.09, b.cz);
    slab.castShadow = true;
    slab.receiveShadow = true;
    roofGroup.add(slab);

    // Warm wood soffit under roof eaves
    const soffit = new THREE.Mesh(
      new THREE.BoxGeometry(b.W + roofOverhang * 1.85, 0.02, b.L + roofOverhang * 1.85),
      soffitWoodMat
    );
    soffit.position.set(b.cx, b.H - 0.005, b.cz);
    roofGroup.add(soffit);
  });

  // Terrace Parapet & Pergola over Living Room terrace
  const primaryRoom = boundsList[0];
  const paraH = 0.72;
  const paraT = 0.14;
  const rMinX = primaryRoom.minX - roofOverhang;
  const rMinZ = primaryRoom.minZ - roofOverhang;
  const rMaxZ = primaryRoom.maxZ + roofOverhang;
  const rY = primaryRoom.H + 0.18;

  // Front glass terrace railing on primary roof
  const railGlass = new THREE.Mesh(
    new THREE.BoxGeometry(primaryRoom.W, 0.75, 0.03),
    glassRailMat
  );
  railGlass.position.set(primaryRoom.cx, rY + 0.38, rMaxZ - 0.12);
  roofGroup.add(railGlass);

  const railTop = new THREE.Mesh(
    new RoundedBoxGeometry(primaryRoom.W + 0.1, 0.05, 0.07, 2, 0.01),
    trimMat
  );
  railTop.position.set(primaryRoom.cx, rY + 0.76, rMaxZ - 0.12);
  roofGroup.add(railTop);

  // Side parapet walls on terrace
  const westPara = new THREE.Mesh(
    new THREE.BoxGeometry(paraT, paraH, primaryRoom.L + roofOverhang * 2),
    facadeMat
  );
  westPara.position.set(rMinX + paraT / 2, rY + paraH / 2, primaryRoom.cz);
  westPara.castShadow = true;
  roofGroup.add(westPara);

  const northPara = new THREE.Mesh(
    new THREE.BoxGeometry(primaryRoom.W + roofOverhang * 2, paraH, paraT),
    facadeMat
  );
  northPara.position.set(primaryRoom.cx, rY + paraH / 2, rMinZ + paraT / 2);
  northPara.castShadow = true;
  roofGroup.add(northPara);

  // Terrace architectural pergola accent (when terrace_pergola selected)
  if ((exterior.roofStyle || 'terrace_pergola') === 'terrace_pergola') {
    const pergW = Math.min(3.6, primaryRoom.W * 0.65);
    const pergL = Math.min(2.8, primaryRoom.L * 0.5);
    const pergH = 2.35;
    const px = primaryRoom.cx - 0.6;
    const pz = primaryRoom.cz + 0.5;

    for (const [cx, cz] of [
      [px - pergW / 2, pz - pergL / 2],
      [px + pergW / 2, pz - pergL / 2],
      [px - pergW / 2, pz + pergL / 2],
      [px + pergW / 2, pz + pergL / 2]
    ]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.12, pergH, 0.12), trimMat);
      col.position.set(cx, rY + pergH / 2, cz);
      col.castShadow = true;
      roofGroup.add(col);
    }

    for (let i = -3; i <= 3; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(pergW + 0.3, 0.08, 0.07), soffitWoodMat);
      slat.position.set(px, rY + pergH, pz + i * (pergL / 7));
      slat.castShadow = true;
      roofGroup.add(slat);
    }
  }

  // Facade decorative stone band on main elevation
  const band = new THREE.Mesh(
    new THREE.BoxGeometry(houseW + 0.2, 0.22, 0.08),
    stoneMat
  );
  band.position.set(houseCenterX, maxH - 0.04, maxZ + 0.02);
  roofGroup.add(band);

  extRoot.add(roofGroup);

  return extRoot;
}
