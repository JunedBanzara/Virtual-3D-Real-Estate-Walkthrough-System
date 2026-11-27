import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  getRoomBounds,
  computeSnappedRoomPlacement,
  findRoomAdjacencies,
  openingToWorldCoord
} from '../geometry/roomLayoutSolver';
import { formatMeasurement } from '../utils/units';
import { getDraggingRoomTemplate, setDraggingRoomTemplate } from '../utils/dragState';

const PX_PER_METER = 36;

export default function FloorPlanView({
  project,
  currentUnit = 'ft',
  selectedRoomId,
  onSelectRoom,
  onMoveRoom,
  onDropNewRoom,
  onRotateRoom,
  onDeleteRoom,
  onToggleDoorOpen,
  onSwitchTo3D
}) {
  const rooms = useMemo(() => project?.rooms || [], [project?.rooms]);
  const svgRef = useRef(null);
  const [svgSize, setSvgSize] = useState({ width: 900, height: 620 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [draggingRoom, setDraggingRoom] = useState(null); // { roomId, offsetX, offsetZ, preview }
  const [catalogDragPreview, setCatalogDragPreview] = useState(null); // { template, preview }
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth && el.clientHeight) {
        setSvgSize({ width: el.clientWidth, height: el.clientHeight });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const boundsList = useMemo(() => rooms.map(getRoomBounds), [rooms]);
  const adjacencies = useMemo(() => findRoomAdjacencies(rooms), [rooms]);

  // Center view on house bounds
  const houseCenter = useMemo(() => {
    if (boundsList.length === 0) return { x: 0, z: 0 };
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    boundsList.forEach((b) => {
      minX = Math.min(minX, b.minX);
      maxX = Math.max(maxX, b.maxX);
      minZ = Math.min(minZ, b.minZ);
      maxZ = Math.max(maxZ, b.maxZ);
    });
    return { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };
  }, [boundsList]);

  const clientToWorld = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, z: 0 };
    const rect = svg.getBoundingClientRect();
    const cx = rect.width / 2 + pan.x;
    const cy = rect.height / 2 + pan.y;
    const worldX = houseCenter.x + (clientX - rect.left - cx) / (PX_PER_METER * zoom);
    const worldZ = houseCenter.z + (clientY - rect.top - cy) / (PX_PER_METER * zoom);
    return { x: worldX, z: worldZ };
  };

  const worldToScreen = (wx, wz, rectW = 900, rectH = 620) => {
    const sx = rectW / 2 + pan.x + (wx - houseCenter.x) * PX_PER_METER * zoom;
    const sy = rectH / 2 + pan.y + (wz - houseCenter.z) * PX_PER_METER * zoom;
    return { x: sx, y: sy };
  };

  // Drag existing room on floor plan
  const handleRoomPointerDown = (e, room) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    onSelectRoom?.(room.id);
    const wp = clientToWorld(e.clientX, e.clientY);
    setDraggingRoom({
      roomId: room.id,
      offsetX: (room.position?.x || 0) - wp.x,
      offsetZ: (room.position?.z || 0) - wp.z,
      preview: null
    });
  };

  const handleSvgPointerDown = (e) => {
    if (e.button === 0 || e.button === 1) {
      setIsPanning(true);
      panStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    }
  };

  const handleSvgPointerMove = (e) => {
    if (draggingRoom) {
      const room = rooms.find((r) => r.id === draggingRoom.roomId);
      if (!room) return;
      const wp = clientToWorld(e.clientX, e.clientY);
      const result = computeSnappedRoomPlacement(
        room,
        wp.x + draggingRoom.offsetX,
        wp.z + draggingRoom.offsetZ,
        rooms,
        room.id
      );
      setDraggingRoom((prev) => ({ ...prev, preview: result }));
    } else if (isPanning) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setPan({ x: panStartRef.current.panX + dx, y: panStartRef.current.panY + dy });
    }
  };

  const handleSvgPointerUp = () => {
    if (draggingRoom?.preview) {
      if (draggingRoom.preview.isValid) {
        onMoveRoom?.(draggingRoom.roomId, draggingRoom.preview.position);
      }
    }
    setDraggingRoom(null);
    setIsPanning(false);
  };

  // HTML5 Drag & Drop from Left Sidebar Room Catalogue
  const handleDragOver = (e) => {
    const types = Array.from(e.dataTransfer.types || []);
    if (!types.includes('application/room-template') && !types.includes('text/plain')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';

    const template = getDraggingRoomTemplate();
    if (!template) return;

    const wp = clientToWorld(e.clientX, e.clientY);
    const candidate = {
      id: '__preview__',
      width: template.defaultWidth,
      length: template.defaultLength,
      rotation: 0
    };
    const result = computeSnappedRoomPlacement(candidate, wp.x, wp.z, rooms, null);
    setCatalogDragPreview({ template, preview: result });
  };

  const handleDragLeave = () => {
    setCatalogDragPreview(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    let template = getDraggingRoomTemplate();
    try {
      const raw = e.dataTransfer.getData('application/room-template');
      if (raw) template = JSON.parse(raw);
    } catch {
      // fallback to drag state
    }
    setCatalogDragPreview(null);
    setDraggingRoomTemplate(null);
    if (!template) return;

    const wp = clientToWorld(e.clientX, e.clientY);
    const candidate = {
      id: '__new__',
      width: template.defaultWidth,
      length: template.defaultLength,
      rotation: 0
    };
    const result = computeSnappedRoomPlacement(candidate, wp.x, wp.z, rooms, null);
    if (result.isValid) {
      onDropNewRoom?.(template, result.position);
    } else {
      // Find nearest non-overlapping spot automatically if dropped directly on top of a room
      onDropNewRoom?.(template, null);
    }
  };

  const rectW = svgSize.width;
  const rectH = svgSize.height;
  const scale = PX_PER_METER * zoom;

  // Grid spacing (1m major lines, 0.3048m/1ft minor lines)
  const gridStepPx = 0.3048 * 2 * scale; // 2 ft grid lines

  return (
    <div
      className="floorplan-view-shell"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Floor Plan HUD */}
      <div className="floorplan-top-hud">
        <div className="floorplan-hud-left">
          <span className="fp-badge">📐 2D Architectural Floor Plan</span>
          <span className="fp-hint">
            Drag rooms from the Left Catalogue to add · Drag existing rooms to snap & auto-connect doors
          </span>
        </div>
        <div className="floorplan-hud-actions">
          <button type="button" className="btn-fp" onClick={() => setZoom((z) => Math.min(2.2, z + 0.18))}>
            + Zoom
          </button>
          <button type="button" className="btn-fp" onClick={() => setZoom((z) => Math.max(0.5, z - 0.18))}>
            − Zoom
          </button>
          <button
            type="button"
            className="btn-fp"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
          >
            Reset View
          </button>
          {selectedRoomId && (
            <>
              <button
                type="button"
                className="btn-fp accent"
                onClick={() => onRotateRoom?.(selectedRoomId)}
                title="Rotate selected room 90°"
              >
                ↻ Rotate 90°
              </button>
              {rooms.length > 1 && (
                <button
                  type="button"
                  className="btn-fp danger"
                  onClick={() => onDeleteRoom?.(selectedRoomId)}
                  title="Delete selected room"
                >
                  🗑️ Delete Room
                </button>
              )}
            </>
          )}
          <button type="button" className="btn-fp primary" onClick={() => onSwitchTo3D?.('birdeye')}>
            View 3D Model
          </button>
        </div>
      </div>

      {/* Interactive SVG Canvas */}
      <svg
        ref={svgRef}
        className="floorplan-svg-canvas"
        onPointerDown={handleSvgPointerDown}
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handleSvgPointerUp}
        onPointerLeave={handleSvgPointerUp}
      >
        <defs>
          <pattern
            id="archGridPattern"
            width={Math.max(12, gridStepPx)}
            height={Math.max(12, gridStepPx)}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${Math.max(12, gridStepPx)} 0 L 0 0 0 ${Math.max(12, gridStepPx)}`}
              fill="none"
              stroke="#e4dfd5"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="#faf8f4" />
        <rect width="100%" height="100%" fill="url(#archGridPattern)" />

        {/* Parking Bay Context Indicator on 2D Plan */}
        {project?.exterior?.showParking !== false && boundsList.length > 0 && (() => {
          const maxX = Math.max(...boundsList.map((b) => b.maxX));
          const maxZ = Math.max(...boundsList.map((b) => b.maxZ));
          const parkW = 4.2;
          const parkL = 5.6;
          const parkX = maxX - parkW / 2 - 0.2;
          const parkZ = maxZ + 1.2;
          const tl = worldToScreen(parkX - parkW / 2, parkZ - parkL / 2, rectW, rectH);
          return (
            <g opacity="0.72">
              <rect
                x={tl.x}
                y={tl.y}
                width={parkW * scale}
                height={parkL * scale}
                rx={4}
                fill="#e7e3da"
                stroke="#9ca3af"
                strokeDasharray="6 4"
                strokeWidth={1.5}
              />
              <text
                x={tl.x + (parkW * scale) / 2}
                y={tl.y + (parkL * scale) / 2}
                textAnchor="middle"
                fill="#5c6370"
                fontSize={12}
                fontWeight="600"
              >
                🚗 CAR PARKING
              </text>
            </g>
          );
        })()}

        {/* Render Rooms */}
        {rooms.map((room) => {
          const b = getRoomBounds(room);
          const isSelected = room.id === selectedRoomId;
          const isBeingDragged = draggingRoom?.roomId === room.id && draggingRoom?.preview;
          const drawCx = isBeingDragged ? draggingRoom.preview.position.x : b.cx;
          const drawCz = isBeingDragged ? draggingRoom.preview.position.z : b.cz;
          const tl = worldToScreen(drawCx - b.W / 2, drawCz - b.L / 2, rectW, rectH);
          const wPx = b.W * scale;
          const lPx = b.L * scale;

          const fillCol = isBeingDragged
            ? draggingRoom.preview.isValid
              ? 'rgba(74, 110, 138, 0.16)'
              : 'rgba(220, 38, 38, 0.18)'
            : isSelected
            ? 'rgba(74, 110, 138, 0.12)'
            : '#ffffff';

          const strokeCol = isBeingDragged
            ? draggingRoom.preview.isValid
              ? '#16a34a'
              : '#dc2626'
            : isSelected
            ? '#4a6e8a'
            : '#2c3036';

          return (
            <g
              key={room.id}
              className="fp-room-group"
              style={{ cursor: 'grab' }}
              onPointerDown={(e) => handleRoomPointerDown(e, room)}
            >
              {/* Room Floor Footprint */}
              <rect
                x={tl.x}
                y={tl.y}
                width={wPx}
                height={lPx}
                fill={fillCol}
                stroke={strokeCol}
                strokeWidth={isSelected ? 4.5 : 3.5}
              />

              {/* Room Title & Dimensions */}
              <text
                x={tl.x + wPx / 2}
                y={tl.y + lPx / 2 - 6}
                textAnchor="middle"
                fill="#23272e"
                fontSize={Math.max(11, Math.min(15, wPx * 0.08))}
                fontWeight="700"
              >
                {room.name}
              </text>
              <text
                x={tl.x + wPx / 2}
                y={tl.y + lPx / 2 + 12}
                textAnchor="middle"
                fill="#5c6370"
                fontSize={11}
                fontWeight="500"
              >
                {formatMeasurement(room.width, currentUnit)} × {formatMeasurement(room.length, currentUnit)}
              </text>

              {/* Doors on Walls */}
              {(room.doors || []).map((door) => {
                const wc = openingToWorldCoord(room, door.wall, door.position);
                const rot = ((room.rotation || 0) % 360 + 360) % 360;
                const sides = ['north', 'east', 'south', 'west'];
                const worldSide = sides[(sides.indexOf(door.wall) + Math.round(rot / 90)) % 4];
                const isHoriz = worldSide === 'north' || worldSide === 'south';
                const doorWx = isHoriz ? wc : worldSide === 'west' ? drawCx - b.W / 2 : drawCx + b.W / 2;
                const doorWz = isHoriz ? (worldSide === 'north' ? drawCz - b.L / 2 : drawCz + b.L / 2) : wc;
                const dp = worldToScreen(doorWx, doorWz, rectW, rectH);
                const dwPx = (door.width || 1.0) * scale;
                const isOpen = door.open !== false;

                return (
                  <g
                    key={door.id}
                    style={{ cursor: 'pointer' }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onToggleDoorOpen?.(room.id, door.id);
                    }}
                  >
                    <title>{isOpen ? 'Door Open (Click to Close)' : 'Door Closed (Click to Open)'}</title>
                    <rect
                      x={isHoriz ? dp.x - dwPx / 2 : dp.x - 4}
                      y={isHoriz ? dp.y - 4 : dp.y - dwPx / 2}
                      width={isHoriz ? dwPx : 8}
                      height={isHoriz ? 8 : dwPx}
                      fill="#faf8f4"
                      stroke={isOpen ? '#b89352' : '#dc2626'}
                      strokeWidth={2}
                    />
                  </g>
                );
              })}

              {/* Windows on Walls */}
              {(room.windows || []).map((win) => {
                const wc = openingToWorldCoord(room, win.wall, win.position);
                const rot = ((room.rotation || 0) % 360 + 360) % 360;
                const sides = ['north', 'east', 'south', 'west'];
                const worldSide = sides[(sides.indexOf(win.wall) + Math.round(rot / 90)) % 4];
                const isHoriz = worldSide === 'north' || worldSide === 'south';
                const winWx = isHoriz ? wc : worldSide === 'west' ? drawCx - b.W / 2 : drawCx + b.W / 2;
                const winWz = isHoriz ? (worldSide === 'north' ? drawCz - b.L / 2 : drawCz + b.L / 2) : wc;
                const wp = worldToScreen(winWx, winWz, rectW, rectH);
                const wwPx = (win.width || 1.4) * scale;
                return (
                  <rect
                    key={win.id}
                    x={isHoriz ? wp.x - wwPx / 2 : wp.x - 3}
                    y={isHoriz ? wp.y - 3 : wp.y - wwPx / 2}
                    width={isHoriz ? wwPx : 6}
                    height={isHoriz ? 6 : wwPx}
                    fill="#93c5fd"
                    stroke="#4a6e8a"
                    strokeWidth={1.5}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Shared Wall Connection Badges */}
        {adjacencies.map((c, i) => {
          const mx = c.axis === 'z' ? c.coord : (c.spanStart + c.spanEnd) / 2;
          const mz = c.axis === 'x' ? c.coord : (c.spanStart + c.spanEnd) / 2;
          const sp = worldToScreen(mx, mz, rectW, rectH);
          return (
            <circle
              key={`adj_${i}`}
              cx={sp.x}
              cy={sp.y}
              r={5}
              fill="#16a34a"
              stroke="#ffffff"
              strokeWidth={1.5}
            >
              <title>Connected Shared Wall</title>
            </circle>
          );
        })}

        {/* Drag-and-Drop New Room Placement Preview */}
        {catalogDragPreview?.preview && (() => {
          const { template, preview } = catalogDragPreview;
          const tl = worldToScreen(
            preview.position.x - template.defaultWidth / 2,
            preview.position.z - template.defaultLength / 2,
            rectW,
            rectH
          );
          const wPx = template.defaultWidth * scale;
          const lPx = template.defaultLength * scale;
          return (
            <g pointerEvents="none">
              <rect
                x={tl.x}
                y={tl.y}
                width={wPx}
                height={lPx}
                fill={preview.isValid ? 'rgba(22, 163, 74, 0.2)' : 'rgba(220, 38, 38, 0.22)'}
                stroke={preview.isValid ? '#16a34a' : '#dc2626'}
                strokeWidth={3}
                strokeDasharray="6 4"
              />
              <text
                x={tl.x + wPx / 2}
                y={tl.y + lPx / 2}
                textAnchor="middle"
                fill={preview.isValid ? '#15803d' : '#b91c1c'}
                fontSize={13}
                fontWeight="700"
              >
                {preview.isValid
                  ? preview.adjacencies.length > 0
                    ? `+ ${template.name} (Connects Door)`
                    : `+ ${template.name}`
                  : 'Overlap Detected'}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
