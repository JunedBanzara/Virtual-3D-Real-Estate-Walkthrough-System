/**
 * Architectural Room Layout, Connectivity & Shared Wall Solver
 * Handles:
 *  - World-space bounding boxes (with 0/90/180/270° rotation)
 *  - Overlap detection & grid/wall magnetic snapping
 *  - Shared wall detection & deduplication (zero overlapping/duplicate walls)
 *  - Automatic connecting door generation & opening synchronization
 *  - Splitting walls into Exterior spans vs. Shared Interior spans
 */

export const ARCH_GRID_STEP = 0.1524; // 0.5 ft architectural snap module

const SIDE_ORDER = ['north', 'east', 'south', 'west'];

export function mapLocalSideToWorldSide(localSide, rotationDeg = 0) {
  const steps = Math.round((((rotationDeg % 360) + 360) % 360) / 90) % 4;
  const idx = SIDE_ORDER.indexOf(localSide);
  if (idx === -1) return localSide;
  return SIDE_ORDER[(idx + steps) % 4];
}

export function mapWorldSideToLocalSide(worldSide, rotationDeg = 0) {
  const steps = Math.round((((rotationDeg % 360) + 360) % 360) / 90) % 4;
  const idx = SIDE_ORDER.indexOf(worldSide);
  if (idx === -1) return worldSide;
  return SIDE_ORDER[(idx - steps + 4) % 4];
}

export function getRoomBounds(room) {
  const rot = ((Number(room.rotation) || 0) % 360 + 360) % 360;
  const swapped = rot === 90 || rot === 270;
  const W = swapped ? (Number(room.length) || 4) : (Number(room.width) || 5);
  const L = swapped ? (Number(room.width) || 5) : (Number(room.length) || 4);
  const H = Number(room.wallHeight) || 3.2;
  const T = Number(room.wallThickness) || 0.18;
  const cx = Number(room.position?.x) || 0;
  const cz = Number(room.position?.z) || 0;

  return {
    id: room.id,
    name: room.name,
    type: room.type,
    cx,
    cz,
    W,
    L,
    H,
    T,
    rotation: rot,
    minX: cx - W / 2,
    maxX: cx + W / 2,
    minZ: cz - L / 2,
    maxZ: cz + L / 2
  };
}

export function doRoomsOverlap(roomA, roomB, tolerance = 0.08) {
  const a = getRoomBounds(roomA);
  const b = getRoomBounds(roomB);
  const overlapX = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
  const overlapZ = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);
  return overlapX > tolerance && overlapZ > tolerance;
}

export function hasOverlapWithAny(candidateRoom, otherRooms = [], ignoreRoomId = null) {
  return otherRooms.some((other) => {
    if (ignoreRoomId && other.id === ignoreRoomId) return false;
    return doRoomsOverlap(candidateRoom, other);
  });
}

/**
 * Finds all shared wall adjacencies between rooms.
 */
export function findRoomAdjacencies(rooms = [], touchTol = 0.14, minDoorSpan = 0.7) {
  const bounds = rooms.map(getRoomBounds);
  const contacts = [];

  for (let i = 0; i < bounds.length; i++) {
    for (let j = i + 1; j < bounds.length; j++) {
      const a = bounds[i];
      const b = bounds[j];

      // East-West shared vertical wall (along Z)
      const zOverlapStart = Math.max(a.minZ, b.minZ);
      const zOverlapEnd = Math.min(a.maxZ, b.maxZ);
      const zSpan = zOverlapEnd - zOverlapStart;
      if (zSpan >= minDoorSpan) {
        if (Math.abs(a.maxX - b.minX) <= touchTol) {
          contacts.push({
            roomAId: a.id,
            worldSideA: 'east',
            roomBId: b.id,
            worldSideB: 'west',
            axis: 'z',
            coord: (a.maxX + b.minX) / 2,
            spanStart: zOverlapStart,
            spanEnd: zOverlapEnd,
            length: zSpan
          });
        } else if (Math.abs(b.maxX - a.minX) <= touchTol) {
          contacts.push({
            roomAId: a.id,
            worldSideA: 'west',
            roomBId: b.id,
            worldSideB: 'east',
            axis: 'z',
            coord: (b.maxX + a.minX) / 2,
            spanStart: zOverlapStart,
            spanEnd: zOverlapEnd,
            length: zSpan
          });
        }
      }

      // North-South shared horizontal wall (along X)
      const xOverlapStart = Math.max(a.minX, b.minX);
      const xOverlapEnd = Math.min(a.maxX, b.maxX);
      const xSpan = xOverlapEnd - xOverlapStart;
      if (xSpan >= minDoorSpan) {
        if (Math.abs(a.maxZ - b.minZ) <= touchTol) {
          contacts.push({
            roomAId: a.id,
            worldSideA: 'south',
            roomBId: b.id,
            worldSideB: 'north',
            axis: 'x',
            coord: (a.maxZ + b.minZ) / 2,
            spanStart: xOverlapStart,
            spanEnd: xOverlapEnd,
            length: xSpan
          });
        } else if (Math.abs(b.maxZ - a.minZ) <= touchTol) {
          contacts.push({
            roomAId: a.id,
            worldSideA: 'north',
            roomBId: b.id,
            worldSideB: 'south',
            axis: 'x',
            coord: (b.maxZ + a.minZ) / 2,
            spanStart: xOverlapStart,
            spanEnd: xOverlapEnd,
            length: xSpan
          });
        }
      }
    }
  }
  return contacts;
}

/**
 * Snaps a candidate room's center position to grid and adjacent existing walls.
 * Returns snapped position, validity (no overlap), and adjacent contacts.
 */
export function computeSnappedRoomPlacement(
  candidateRoom,
  rawX,
  rawZ,
  existingRooms = [],
  ignoreRoomId = null
) {
  const candBounds = getRoomBounds({ ...candidateRoom, position: { x: rawX, z: rawZ } });
  const halfW = candBounds.W / 2;
  const halfL = candBounds.L / 2;

  let snapX = Math.round(rawX / ARCH_GRID_STEP) * ARCH_GRID_STEP;
  let snapZ = Math.round(rawZ / ARCH_GRID_STEP) * ARCH_GRID_STEP;

  const snapThreshold = 0.55;
  let bestDx = snapThreshold;
  let bestDz = snapThreshold;
  let snappedToWall = false;

  existingRooms.forEach((other) => {
    if (ignoreRoomId && other.id === ignoreRoomId) return;
    const ob = getRoomBounds(other);

    // Check Z-overlap for East/West wall snap
    const zClose = Math.min(rawZ + halfL, ob.maxZ) - Math.max(rawZ - halfL, ob.minZ) > 0.5;
    if (zClose) {
      const dEastToWest = Math.abs((rawX + halfW) - ob.minX);
      if (dEastToWest < bestDx) {
        bestDx = dEastToWest;
        snapX = ob.minX - halfW;
        snappedToWall = true;
      }
      const dWestToEast = Math.abs((rawX - halfW) - ob.maxX);
      if (dWestToEast < bestDx) {
        bestDx = dWestToEast;
        snapX = ob.maxX + halfW;
        snappedToWall = true;
      }
    }

    // Check X-overlap for North/South wall snap
    const xClose = Math.min(rawX + halfW, ob.maxX) - Math.max(rawX - halfW, ob.minX) > 0.5;
    if (xClose) {
      const dSouthToNorth = Math.abs((rawZ + halfL) - ob.minZ);
      if (dSouthToNorth < bestDz) {
        bestDz = dSouthToNorth;
        snapZ = ob.minZ - halfL;
        snappedToWall = true;
      }
      const dNorthToSouth = Math.abs((rawZ - halfL) - ob.maxZ);
      if (dNorthToSouth < bestDz) {
        bestDz = dNorthToSouth;
        snapZ = ob.maxZ + halfL;
        snappedToWall = true;
      }
    }

    // Also flush-align corners when snapping along the perpendicular axis
    if (Math.abs((rawZ - halfL) - ob.minZ) < 0.38) {
      snapZ = ob.minZ + halfL;
    } else if (Math.abs((rawZ + halfL) - ob.maxZ) < 0.38) {
      snapZ = ob.maxZ - halfL;
    }
    if (Math.abs((rawX - halfW) - ob.minX) < 0.38) {
      snapX = ob.minX + halfW;
    } else if (Math.abs((rawX + halfW) - ob.maxX) < 0.38) {
      snapX = ob.maxX - halfW;
    }
  });

  const testRoom = {
    ...candidateRoom,
    position: { x: snapX, z: snapZ }
  };

  const overlaps = hasOverlapWithAny(testRoom, existingRooms, ignoreRoomId);
  const tempRooms = [...existingRooms.filter((r) => r.id !== ignoreRoomId), testRoom];
  const adjacencies = findRoomAdjacencies(tempRooms).filter(
    (c) => c.roomAId === testRoom.id || c.roomBId === testRoom.id
  );

  return {
    position: { x: Number(snapX.toFixed(4)), z: Number(snapZ.toFixed(4)) },
    isValid: !overlaps,
    hasOverlap: overlaps,
    snappedToWall,
    adjacencies
  };
}

/**
 * Converts a local wall opening position (offset from room wall center) to world coordinate along axis.
 */
export function openingToWorldCoord(room, localWallSide, localOffset = 0) {
  const b = getRoomBounds(room);
  const worldSide = mapLocalSideToWorldSide(localWallSide, b.rotation);
  const isHoriz = worldSide === 'north' || worldSide === 'south';
  const center = isHoriz ? b.cx : b.cz;
  // Note: for 180 or 270 rotations, local positive axis reverses relative to world positive axis
  const rot = b.rotation;
  let sign = 1;
  if (localWallSide === 'north' || localWallSide === 'south') {
    if (rot === 180 || rot === 90) sign = -1;
  } else {
    if (rot === 180 || rot === 270) sign = -1;
  }
  return center + sign * (Number(localOffset) || 0);
}

export function worldCoordToOpeningOffset(room, worldSide, worldCoord) {
  const b = getRoomBounds(room);
  const localSide = mapWorldSideToLocalSide(worldSide, b.rotation);
  const isHoriz = worldSide === 'north' || worldSide === 'south';
  const center = isHoriz ? b.cx : b.cz;
  const rot = b.rotation;
  let sign = 1;
  if (localSide === 'north' || localSide === 'south') {
    if (rot === 180 || rot === 90) sign = -1;
  } else {
    if (rot === 180 || rot === 270) sign = -1;
  }
  return Number(((worldCoord - center) * sign).toFixed(4));
}

/**
 * Automatically ensures connecting doors exist on shared walls when a room is placed or moved.
 */
export function ensureConnectingDoorsForRoom(rooms = [], targetRoomId) {
  const contacts = findRoomAdjacencies(rooms).filter(
    (c) => c.roomAId === targetRoomId || c.roomBId === targetRoomId
  );
  if (contacts.length === 0) return rooms;

  const updated = rooms.map((r) => ({
    ...r,
    doors: Array.isArray(r.doors) ? [...r.doors] : []
  }));

  contacts.forEach((contact) => {
    const roomA = updated.find((r) => r.id === contact.roomAId);
    const roomB = updated.find((r) => r.id === contact.roomBId);
    if (!roomA || !roomB) return;

    const midCoord = (contact.spanStart + contact.spanEnd) / 2;
    const localSideA = mapWorldSideToLocalSide(contact.worldSideA, roomA.rotation || 0);
    const localSideB = mapWorldSideToLocalSide(contact.worldSideB, roomB.rotation || 0);

    // Check if either room already has a door along this shared span
    const hasDoorA = roomA.doors.some((d) => {
      if (d.wall !== localSideA) return false;
      const wc = openingToWorldCoord(roomA, d.wall, d.position);
      return wc >= contact.spanStart + 0.25 && wc <= contact.spanEnd - 0.25;
    });
    const hasDoorB = roomB.doors.some((d) => {
      if (d.wall !== localSideB) return false;
      const wc = openingToWorldCoord(roomB, d.wall, d.position);
      return wc >= contact.spanStart + 0.25 && wc <= contact.spanEnd - 0.25;
    });

    if (!hasDoorA && !hasDoorB) {
      const doorWidth = Math.min(1.05, Math.max(0.85, contact.length - 0.4));
      const ts = Date.now() + '_' + Math.random().toString(36).slice(2, 5);
      roomA.doors.push({
        id: `door_conn_${ts}_a`,
        wall: localSideA,
        width: doorWidth,
        height: 2.2,
        position: worldCoordToOpeningOffset(roomA, contact.worldSideA, midCoord),
        open: true,
        connectedTo: roomB.id
      });
      roomB.doors.push({
        id: `door_conn_${ts}_b`,
        wall: localSideB,
        width: doorWidth,
        height: 2.2,
        position: worldCoordToOpeningOffset(roomB, contact.worldSideB, midCoord),
        open: true,
        connectedTo: roomA.id
      });
    }
  });

  return updated;
}

/**
 * Subtracts shared intervals from a wall span [start, end] to yield remaining exterior spans.
 */
function subtractIntervals(start, end, intervals) {
  if (!intervals || intervals.length === 0) {
    return [{ start, end }];
  }
  const sorted = [...intervals].sort((a, b) => a.spanStart - b.spanStart);
  const result = [];
  let cursor = start;
  for (const iv of sorted) {
    const s = Math.max(start, iv.spanStart);
    const e = Math.min(end, iv.spanEnd);
    if (s - cursor > 0.04) {
      result.push({ start: cursor, end: s });
    }
    cursor = Math.max(cursor, e);
  }
  if (end - cursor > 0.04) {
    result.push({ start: cursor, end });
  }
  return result;
}

/**
 * Resolves all walls in the building into deduplicated wall segments:
 *   - Exterior wall segments (interior finish on inside, exterior facade on outside)
 *   - Shared interior wall segments (built once, with Room A's finish on side A & Room B's finish on side B)
 */
export function solveBuildingWallSegments(rooms = []) {
  const boundsMap = new Map();
  rooms.forEach((r, idx) => boundsMap.set(r.id, { ...getRoomBounds(r), room: r, index: idx }));
  const contacts = findRoomAdjacencies(rooms);

  const segments = [];

  const getFinishForWorldSide = (room, worldSide) => {
    const localSide = mapWorldSideToLocalSide(worldSide, room.rotation || 0);
    return {
      localSide,
      finish: room.wallFinishes?.[localSide] || { color: '#f5f2eb', material: 'matte' }
    };
  };

  const getOpeningsOnWorldSide = (room, worldSide, spanStart, spanEnd) => {
    const localSide = mapWorldSideToLocalSide(worldSide, room.rotation || 0);
    const list = [];
    (room.doors || []).forEach((d) => {
      if (d.wall === localSide) {
        const wc = openingToWorldCoord(room, d.wall, d.position);
        if (wc >= spanStart + 0.15 && wc <= spanEnd - 0.15) {
          list.push({ ...d, type: 'door', worldCoord: wc, ownerRoomId: room.id });
        }
      }
    });
    (room.windows || []).forEach((w) => {
      if (w.wall === localSide) {
        const wc = openingToWorldCoord(room, w.wall, w.position);
        if (wc >= spanStart + 0.15 && wc <= spanEnd - 0.15) {
          list.push({ ...w, type: 'window', worldCoord: wc, ownerRoomId: room.id });
        }
      }
    });
    return list;
  };

  // 1. Emit Shared Interior Wall Segments (once per contact)
  contacts.forEach((c, idx) => {
    const infoA = boundsMap.get(c.roomAId);
    const infoB = boundsMap.get(c.roomBId);
    if (!infoA || !infoB) return;

    const H = Math.max(infoA.H, infoB.H);
    const T = Math.max(infoA.T, infoB.T);
    const finA = getFinishForWorldSide(infoA.room, c.worldSideA);
    const finB = getFinishForWorldSide(infoB.room, c.worldSideB);

    const opsA = getOpeningsOnWorldSide(infoA.room, c.worldSideA, c.spanStart, c.spanEnd);
    const opsB = getOpeningsOnWorldSide(infoB.room, c.worldSideB, c.spanStart, c.spanEnd);

    // Deduplicate aligned doors on the shared wall (prefer explicit open=false if either is closed)
    const mergedOpenings = [...opsA];
    opsB.forEach((ob) => {
      const match = mergedOpenings.find(
        (oa) => oa.type === ob.type && Math.abs(oa.worldCoord - ob.worldCoord) < 0.45
      );
      if (match) {
        match.open = match.open !== false && ob.open !== false;
        match.width = Math.max(match.width || 0.9, ob.width || 0.9);
        match.height = Math.max(match.height || 2.1, ob.height || 2.1);
      } else {
        mergedOpenings.push(ob);
      }
    });

    // Determine which finish faces positive axis vs negative axis
    const finishNeg = (c.worldSideA === 'east' || c.worldSideA === 'south') ? finA.finish : finB.finish;
    const finishPos = (c.worldSideA === 'east' || c.worldSideA === 'south') ? finB.finish : finA.finish;

    segments.push({
      id: `shared_${idx}_${c.roomAId}_${c.roomBId}`,
      isExterior: false,
      axis: c.axis,
      coord: c.coord,
      spanStart: c.spanStart,
      spanEnd: c.spanEnd,
      H,
      T,
      roomAId: infoA.id,
      roomAName: infoA.name,
      localSideA: finA.localSide,
      roomBId: infoB.id,
      roomBName: infoB.name,
      localSideB: finB.localSide,
      finishNeg,
      finishPos,
      openings: mergedOpenings
    });
  });

  // 2. Emit Exterior Wall Segments (subtracting any shared spans)
  rooms.forEach((room) => {
    const b = boundsMap.get(room.id);
    if (!b) return;

    const wallSpecs = [
      { worldSide: 'north', axis: 'x', coord: b.minZ + b.T / 2, rawStart: b.minX, rawEnd: b.maxX, exteriorDir: -1 },
      { worldSide: 'south', axis: 'x', coord: b.maxZ - b.T / 2, rawStart: b.minX, rawEnd: b.maxX, exteriorDir: 1 },
      { worldSide: 'west', axis: 'z', coord: b.minX + b.T / 2, rawStart: b.minZ, rawEnd: b.maxZ, exteriorDir: -1 },
      { worldSide: 'east', axis: 'z', coord: b.maxX - b.T / 2, rawStart: b.minZ, rawEnd: b.maxZ, exteriorDir: 1 }
    ];

    wallSpecs.forEach((spec) => {
      const touching = contacts.filter(
        (c) =>
          (c.roomAId === room.id && c.worldSideA === spec.worldSide) ||
          (c.roomBId === room.id && c.worldSideB === spec.worldSide)
      );

      const extSpans = subtractIntervals(spec.rawStart, spec.rawEnd, touching);
      const fin = getFinishForWorldSide(room, spec.worldSide);

      extSpans.forEach((sp, sIdx) => {
        // Trim vertical exterior spans inside corners slightly when full room span so corners meet cleanly
        let s = sp.start;
        let e = sp.end;
        if (spec.axis === 'z') {
          if (Math.abs(s - b.minZ) < 0.02) s += b.T;
          if (Math.abs(e - b.maxZ) < 0.02) e -= b.T;
        }
        if (e - s < 0.08) return;

        const ops = getOpeningsOnWorldSide(room, spec.worldSide, sp.start, sp.end);

        segments.push({
          id: `ext_${room.id}_${spec.worldSide}_${sIdx}`,
          isExterior: true,
          axis: spec.axis,
          coord: spec.coord,
          spanStart: s,
          spanEnd: e,
          H: b.H,
          T: b.T,
          exteriorDir: spec.exteriorDir,
          roomId: room.id,
          roomName: room.name,
          localSide: fin.localSide,
          worldSide: spec.worldSide,
          interiorFinish: fin.finish,
          openings: ops
        });
      });
    });
  });

  return { segments, contacts };
}
