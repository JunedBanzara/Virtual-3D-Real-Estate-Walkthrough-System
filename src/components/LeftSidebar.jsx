import React, { useState } from 'react';
import {
  fromCanonicalMeters,
  toCanonicalMeters,
  formatMeasurement,
  formatArea
} from '../utils/units';
import { getRoomBounds } from '../geometry/roomLayoutSolver';
import { setDraggingRoomTemplate } from '../utils/dragState';

export default function LeftSidebar({
  project,
  onUpdateProject,
  currentUnit = 'ft',
  roomCatalog = [],
  selectedRoomId,
  onSelectRoom,
  onAddRoomAdjacent,
  onDeleteRoom,
  onToggleDoorOpen,
  onOpenFloorPlan,
  onResetToDefault1BHK,
  onExportProjectJSON,
  onImportProjectJSON
}) {
  const [activeSection, setActiveSection] = useState('rooms'); // 'rooms' | 'add' | 'exterior' | 'project'

  const rooms = project?.rooms || [];
  const activeRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0] || null;
  const totalAreaM2 = rooms.reduce((acc, r) => acc + (r.width || 0) * (r.length || 0), 0);

  const handleUpdateActiveRoom = (patch) => {
    if (!activeRoom) return;
    onUpdateProject((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === activeRoom.id ? { ...r, ...patch } : r))
    }));
  };

  const handleDimensionChange = (field, displayVal) => {
    const val = Math.max(1.2, toCanonicalMeters(displayVal, currentUnit));
    handleUpdateActiveRoom({ [field]: val });
  };

  const handleDuplicateRoom = (roomId) => {
    const source = rooms.find((r) => r.id === roomId);
    if (!source) return;
    onAddRoomAdjacent?.({
      id: source.type,
      name: `${source.name} Copy`,
      defaultWidth: source.width,
      defaultLength: source.length,
      defaultHeight: source.wallHeight,
      defaultFlooring: source.flooring,
      defaultCeilingStyle: source.falseCeiling?.style || 'tray'
    });
  };

  const handleDeleteRoom = (roomId) => {
    if (onDeleteRoom) {
      onDeleteRoom(roomId);
      return;
    }
    if (rooms.length <= 1) {
      alert('A residence must have at least one room.');
      return;
    }
    onUpdateProject((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== roomId),
      stagedFurniture: (prev.stagedFurniture || []).filter((f) => f.roomId !== roomId)
    }));
    const remaining = rooms.filter((r) => r.id !== roomId);
    if (remaining[0]) onSelectRoom?.(remaining[0].id);
  };

  // Doors & Windows CRUD on active room
  const handleAddDoor = () => {
    if (!activeRoom) return;
    const newDoor = {
      id: 'door_' + Date.now(),
      wall: 'south',
      width: 1.0,
      height: 2.2,
      position: 0,
      open: true
    };
    handleUpdateActiveRoom({ doors: [...(activeRoom.doors || []), newDoor] });
  };

  const handleUpdateDoor = (doorId, patch) => {
    handleUpdateActiveRoom({
      doors: (activeRoom.doors || []).map((d) => (d.id === doorId ? { ...d, ...patch } : d))
    });
  };

  const handleRemoveDoor = (doorId) => {
    handleUpdateActiveRoom({
      doors: (activeRoom.doors || []).filter((d) => d.id !== doorId)
    });
  };

  const handleAddWindow = () => {
    if (!activeRoom) return;
    const newWin = {
      id: 'win_' + Date.now(),
      wall: 'north',
      width: 1.6,
      height: 1.3,
      sillHeight: 0.85,
      position: 0
    };
    handleUpdateActiveRoom({ windows: [...(activeRoom.windows || []), newWin] });
  };

  const handleUpdateWindow = (winId, patch) => {
    handleUpdateActiveRoom({
      windows: (activeRoom.windows || []).map((w) => (w.id === winId ? { ...w, ...patch } : w))
    });
  };

  const handleRemoveWindow = (winId) => {
    handleUpdateActiveRoom({
      windows: (activeRoom.windows || []).filter((w) => w.id !== winId)
    });
  };

  const handleUpdateExterior = (patch) => {
    onUpdateProject((prev) => ({
      ...prev,
      exterior: { ...(prev.exterior || {}), ...patch }
    }));
  };

  const ext = project?.exterior || {};

  // Mini SVG floor plan bounds
  const renderMiniFloorPlan = () => {
    if (rooms.length === 0) return null;
    const bounds = rooms.map(getRoomBounds);
    const minX = Math.min(...bounds.map((b) => b.minX));
    const maxX = Math.max(...bounds.map((b) => b.maxX));
    const minZ = Math.min(...bounds.map((b) => b.minZ));
    const maxZ = Math.max(...bounds.map((b) => b.maxZ));
    const spanX = Math.max(4, maxX - minX);
    const spanZ = Math.max(4, maxZ - minZ);
    const pad = 12;
    const svgW = 280;
    const svgH = 136;
    const scale = Math.min((svgW - pad * 2) / spanX, (svgH - pad * 2) / spanZ);
    const offX = (svgW - spanX * scale) / 2 - minX * scale;
    const offZ = (svgH - spanZ * scale) / 2 - minZ * scale;

    return (
      <div className="mini-floorplan-card">
        <div className="mini-fp-header">
          <span>Interactive Floor Plan</span>
          <button type="button" className="btn-link-sm" onClick={onOpenFloorPlan}>
            Open Editor →
          </button>
        </div>
        <svg width="100%" viewBox={`0 0 ${svgW} ${svgH}`} className="mini-fp-svg">
          {rooms.map((r, i) => {
            const b = bounds[i];
            const isSel = r.id === activeRoom?.id;
            return (
              <g key={r.id} style={{ cursor: 'pointer' }} onClick={() => onSelectRoom?.(r.id)}>
                <rect
                  x={b.minX * scale + offX}
                  y={b.minZ * scale + offZ}
                  width={b.W * scale}
                  height={b.L * scale}
                  fill={isSel ? 'rgba(74, 110, 138, 0.18)' : '#ffffff'}
                  stroke={isSel ? '#4a6e8a' : '#3a3f47'}
                  strokeWidth={isSel ? 2.2 : 1.5}
                />
                <text
                  x={b.cx * scale + offX}
                  y={b.cz * scale + offZ + 3}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="600"
                  fill="#23272e"
                >
                  {r.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="sidebar-container left-structure-panel">
      {/* Home Overview Card */}
      <div className="home-overview-banner">
        <div className="overview-top-row">
          <div>
            <h3 className="overview-title">Home Structure</h3>
            <p className="overview-meta">
              {rooms.length} Connected Rooms · {formatArea(totalAreaM2)}
            </p>
          </div>
          <span className="bhk-badge">
            {rooms.filter((r) => r.type === 'bedroom').length || 1}BHK+
          </span>
        </div>
        {renderMiniFloorPlan()}
      </div>

      {/* Left Panel Section Tabs */}
      <nav className="left-section-tabs">
        {[
          { id: 'rooms', label: 'Rooms', icon: '🏠' },
          { id: 'add', label: 'Add Room', icon: '➕' },
          { id: 'exterior', label: 'Exterior', icon: '🏡' },
          { id: 'project', label: 'File', icon: '📁' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`left-sec-btn ${activeSection === t.id ? 'active' : ''}`}
            onClick={() => setActiveSection(t.id)}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-scrollable-content">
        {/* -----------------------------------------------------------------
            SECTION 1: ROOM LIST & DIMENSIONS / DOORS / WINDOWS
        ----------------------------------------------------------------- */}
        {activeSection === 'rooms' && (
          <div className="tab-pane-section">
            <div className="pane-section-header">
              <div>
                <h4 className="section-title">Rooms ({rooms.length})</h4>
                <p className="section-subtitle">Select a room to edit geometry or style</p>
              </div>
              <button
                type="button"
                className="btn-add-primary"
                onClick={() => setActiveSection('add')}
              >
                + Add Room
              </button>
            </div>

            <div className="room-chips-row">
              {rooms.map((r) => (
                <div
                  key={r.id}
                  className={`room-chip ${r.id === activeRoom?.id ? 'active' : ''}`}
                  onClick={() => onSelectRoom?.(r.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onSelectRoom?.(r.id);
                  }}
                >
                  <div className="room-chip-head">
                    <span className="room-chip-name">{r.name}</span>
                    {rooms.length > 1 && (
                      <button
                        type="button"
                        className="room-chip-del-btn"
                        title={`Delete ${r.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRoom(r.id);
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <span className="room-chip-dim">
                    {formatMeasurement(r.width, currentUnit)} × {formatMeasurement(r.length, currentUnit)}
                  </span>
                </div>
              ))}
            </div>

            {activeRoom && (
              <div className="room-editor-card">
                <div className="form-row">
                  <div className="form-group flex-2">
                    <label className="form-label">Room Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={activeRoom.name}
                      onChange={(e) => handleUpdateActiveRoom({ name: e.target.value })}
                    />
                  </div>
                  <div className="form-group flex-2">
                    <label className="form-label">Room Type</label>
                    <select
                      className="form-select"
                      value={activeRoom.type}
                      onChange={(e) => handleUpdateActiveRoom({ type: e.target.value })}
                    >
                      {roomCatalog.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.icon} {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Dimensions */}
                <div className="dimensions-grid-box">
                  <div className="dim-input-col">
                    <label className="dim-label">Width ({currentUnit})</label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      className="dim-input"
                      value={fromCanonicalMeters(activeRoom.width, currentUnit)}
                      onChange={(e) => handleDimensionChange('width', e.target.value)}
                    />
                  </div>
                  <div className="dim-input-col">
                    <label className="dim-label">Length ({currentUnit})</label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      className="dim-input"
                      value={fromCanonicalMeters(activeRoom.length, currentUnit)}
                      onChange={(e) => handleDimensionChange('length', e.target.value)}
                    />
                  </div>
                  <div className="dim-input-col">
                    <label className="dim-label">Height ({currentUnit})</label>
                    <input
                      type="number"
                      step="any"
                      min="2"
                      className="dim-input"
                      value={fromCanonicalMeters(activeRoom.wallHeight, currentUnit)}
                      onChange={(e) => handleDimensionChange('wallHeight', e.target.value)}
                    />
                  </div>
                  <div className="dim-input-col">
                    <label className="dim-label">Wall ({currentUnit})</label>
                    <input
                      type="number"
                      step="any"
                      min="0.08"
                      className="dim-input"
                      value={fromCanonicalMeters(activeRoom.wallThickness, currentUnit)}
                      onChange={(e) => handleDimensionChange('wallThickness', e.target.value)}
                    />
                  </div>
                </div>

                {/* Positioning */}
                <div className="arrangement-box">
                  <h4 className="sub-box-title">Floor Plan Position &amp; Orientation</h4>
                  <div className="form-row">
                    <div className="form-group flex-1">
                      <label className="form-label">Pos X ({currentUnit})</label>
                      <input
                        type="number"
                        step="any"
                        className="form-input"
                        value={fromCanonicalMeters(activeRoom.position?.x || 0, currentUnit)}
                        onChange={(e) =>
                          handleUpdateActiveRoom({
                            position: {
                              ...(activeRoom.position || {}),
                              x: toCanonicalMeters(e.target.value, currentUnit)
                            }
                          })
                        }
                      />
                    </div>
                    <div className="form-group flex-1">
                      <label className="form-label">Pos Z ({currentUnit})</label>
                      <input
                        type="number"
                        step="any"
                        className="form-input"
                        value={fromCanonicalMeters(activeRoom.position?.z || 0, currentUnit)}
                        onChange={(e) =>
                          handleUpdateActiveRoom({
                            position: {
                              ...(activeRoom.position || {}),
                              z: toCanonicalMeters(e.target.value, currentUnit)
                            }
                          })
                        }
                      />
                    </div>
                    <div className="form-group flex-1">
                      <label className="form-label">Rotation</label>
                      <select
                        className="form-select"
                        value={activeRoom.rotation || 0}
                        onChange={(e) => handleUpdateActiveRoom({ rotation: Number(e.target.value) })}
                      >
                        <option value={0}>0°</option>
                        <option value={90}>90°</option>
                        <option value={180}>180°</option>
                        <option value={270}>270°</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Doors & Connecting Doors */}
                <div className="openings-section">
                  <div className="openings-header">
                    <h4 className="sub-box-title">Connecting &amp; Entry Doors ({activeRoom.doors?.length || 0})</h4>
                    <button type="button" className="btn-small-add" onClick={handleAddDoor}>
                      + Add Door
                    </button>
                  </div>
                  {(activeRoom.doors || []).map((door, idx) => (
                    <div key={door.id || idx} className="opening-item-card">
                      <div className="form-row">
                        <div className="form-group flex-1">
                          <label className="form-label">Wall</label>
                          <select
                            className="form-select"
                            value={door.wall}
                            onChange={(e) => handleUpdateDoor(door.id, { wall: e.target.value })}
                          >
                            <option value="north">North</option>
                            <option value="south">South</option>
                            <option value="east">East</option>
                            <option value="west">West</option>
                          </select>
                        </div>
                        <div className="form-group flex-1">
                          <label className="form-label">Offset ({currentUnit})</label>
                          <input
                            type="number"
                            step="any"
                            className="form-input"
                            value={fromCanonicalMeters(door.position || 0, currentUnit)}
                            onChange={(e) =>
                              handleUpdateDoor(door.id, {
                                position: toCanonicalMeters(e.target.value, currentUnit)
                              })
                            }
                          />
                        </div>
                        <div className="form-group flex-1">
                          <label className="form-label">Width ({currentUnit})</label>
                          <input
                            type="number"
                            step="any"
                            className="form-input"
                            value={fromCanonicalMeters(door.width, currentUnit)}
                            onChange={(e) =>
                              handleUpdateDoor(door.id, {
                                width: toCanonicalMeters(e.target.value, currentUnit)
                              })
                            }
                          />
                        </div>
                        <button
                          type="button"
                          className={`btn-door-state ${door.open !== false ? 'open' : 'closed'}`}
                          onClick={() => onToggleDoorOpen?.(activeRoom.id, door.id)}
                          title="Toggle Open / Closed (Closed doors block walkthrough)"
                        >
                          {door.open !== false ? 'Open' : 'Closed'}
                        </button>
                        <button
                          type="button"
                          className="btn-item-delete"
                          onClick={() => handleRemoveDoor(door.id)}
                          title="Delete Door"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Windows */}
                <div className="openings-section">
                  <div className="openings-header">
                    <h4 className="sub-box-title">Windows ({activeRoom.windows?.length || 0})</h4>
                    <button type="button" className="btn-small-add" onClick={handleAddWindow}>
                      + Add Window
                    </button>
                  </div>
                  {(activeRoom.windows || []).map((win, idx) => (
                    <div key={win.id || idx} className="opening-item-card">
                      <div className="form-row">
                        <div className="form-group flex-1">
                          <label className="form-label">Wall</label>
                          <select
                            className="form-select"
                            value={win.wall}
                            onChange={(e) => handleUpdateWindow(win.id, { wall: e.target.value })}
                          >
                            <option value="north">North</option>
                            <option value="south">South</option>
                            <option value="east">East</option>
                            <option value="west">West</option>
                          </select>
                        </div>
                        <div className="form-group flex-1">
                          <label className="form-label">Width ({currentUnit})</label>
                          <input
                            type="number"
                            step="any"
                            className="form-input"
                            value={fromCanonicalMeters(win.width, currentUnit)}
                            onChange={(e) =>
                              handleUpdateWindow(win.id, {
                                width: toCanonicalMeters(e.target.value, currentUnit)
                              })
                            }
                          />
                        </div>
                        <div className="form-group flex-1">
                          <label className="form-label">Height ({currentUnit})</label>
                          <input
                            type="number"
                            step="any"
                            className="form-input"
                            value={fromCanonicalMeters(win.height, currentUnit)}
                            onChange={(e) =>
                              handleUpdateWindow(win.id, {
                                height: toCanonicalMeters(e.target.value, currentUnit)
                              })
                            }
                          />
                        </div>
                        <button
                          type="button"
                          className="btn-item-delete"
                          onClick={() => handleRemoveWindow(win.id)}
                          title="Delete Window"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Room Actions */}
                <div className="room-card-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleDuplicateRoom(activeRoom.id)}
                  >
                    📋 Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn-danger-outline"
                    onClick={() => handleDeleteRoom(activeRoom.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* -----------------------------------------------------------------
            SECTION 2: DRAG-AND-DROP ROOM CATALOGUE
        ----------------------------------------------------------------- */}
        {activeSection === 'add' && (
          <div className="tab-pane-section">
            <div className="pane-section-header">
              <div>
                <h4 className="section-title">Room Catalogue</h4>
                <p className="section-subtitle">
                  Drag onto the Floor Plan / 3D Viewport, or click to auto-connect adjacent to {activeRoom?.name || 'home'}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn-open-fp-banner"
              onClick={onOpenFloorPlan}
            >
              📐 Switch to Floor Plan View for Precision Drag &amp; Drop
            </button>

            <div className="room-catalogue-grid">
              {roomCatalog.map((tpl) => (
                <div
                  key={tpl.id}
                  className="room-catalog-card"
                  draggable
                  onDragStart={(e) => {
                    setDraggingRoomTemplate(tpl);
                    e.dataTransfer.setData('application/room-template', JSON.stringify(tpl));
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onDragEnd={() => {
                    setDraggingRoomTemplate(null);
                  }}
                >
                  <div className="room-cat-top">
                    <span className="room-cat-icon">{tpl.icon}</span>
                    <span className="room-cat-badge">{tpl.category}</span>
                  </div>
                  <h5 className="room-cat-name">{tpl.name}</h5>
                  <p className="room-cat-dim">
                    {formatMeasurement(tpl.defaultWidth, currentUnit)} ×{' '}
                    {formatMeasurement(tpl.defaultLength, currentUnit)}
                  </p>
                  <button
                    type="button"
                    className="btn-add-to-room"
                    onClick={() => onAddRoomAdjacent?.(tpl)}
                  >
                    + Add &amp; Connect
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* -----------------------------------------------------------------
            SECTION 3: EXTERIOR ARCHITECTURE SETTINGS
        ----------------------------------------------------------------- */}
        {activeSection === 'exterior' && (
          <div className="tab-pane-section">
            <div className="pane-section-header">
              <div>
                <h4 className="section-title">Exterior Architecture</h4>
                <p className="section-subtitle">Modern Indian residential elevation, roof &amp; parking</p>
              </div>
            </div>

            <div className="room-editor-card">
              <div className="form-group">
                <label className="form-label">Exterior Facade Stucco Tint</label>
                <div className="palette-grid">
                  {[
                    { name: 'Warm Ivory', hex: '#f3efe6' },
                    { name: 'Sandstone Cream', hex: '#e8decb' },
                    { name: 'Pure White', hex: '#f8fafc' },
                    { name: 'Soft Greige', hex: '#ded9cf' },
                    { name: 'Terracotta Sand', hex: '#d8b79e' },
                    { name: 'Slate Stone', hex: '#cbd3dc' }
                  ].map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      className={`palette-swatch-btn ${ext.facadeColor === c.hex ? 'active' : ''}`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                      onClick={() => handleUpdateExterior({ facadeColor: c.hex })}
                    />
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Roof &amp; Terrace Style</label>
                <select
                  className="form-select"
                  value={ext.roofStyle || 'terrace_pergola'}
                  onChange={(e) => handleUpdateExterior({ roofStyle: e.target.value })}
                >
                  <option value="terrace_pergola">Modern Terrace + Pergola</option>
                  <option value="flat_parapet">Minimalist Flat Parapet Roof</option>
                </select>
              </div>

              <div className="lighting-toggle-row">
                <div className="toggle-banner-text">
                  <span className="toggle-title">Dedicated Car Parking Bay</span>
                  <span className="toggle-sub">Paved bay &amp; timber-steel carport canopy</span>
                </div>
                <label className="toggle-switch switch">
                  <input
                    type="checkbox"
                    checked={ext.showParking !== false}
                    onChange={(e) => handleUpdateExterior({ showParking: e.target.checked })}
                  />
                  <span className="slider round" />
                </label>
              </div>

              {ext.showParking !== false && (
                <div className="lighting-toggle-row">
                  <div className="toggle-banner-text">
                    <span className="toggle-title">Show Parked Sedan</span>
                    <span className="toggle-sub">Architectural vehicle scale reference</span>
                  </div>
                  <label className="toggle-switch switch">
                    <input
                      type="checkbox"
                      checked={ext.showCar !== false}
                      onChange={(e) => handleUpdateExterior({ showCar: e.target.checked })}
                    />
                    <span className="slider round" />
                  </label>
                </div>
              )}

              <div className="form-group" style={{ marginTop: '0.5rem' }}>
                <label className="form-label">Architectural Trim Colour</label>
                <div className="color-input-row">
                  <input
                    type="color"
                    className="color-input-native"
                    value={ext.trimColor || '#3a3530'}
                    onChange={(e) => handleUpdateExterior({ trimColor: e.target.value })}
                  />
                  <input
                    type="text"
                    className="form-input color-hex-text"
                    value={ext.trimColor || '#3a3530'}
                    onChange={(e) => handleUpdateExterior({ trimColor: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -----------------------------------------------------------------
            SECTION 4: PROJECT DATA & RESET
        ----------------------------------------------------------------- */}
        {activeSection === 'project' && (
          <div className="tab-pane-section">
            <div className="pane-section-header">
              <div>
                <h4 className="section-title">Project &amp; Persistence</h4>
                <p className="section-subtitle">Export JSON, import files, or restore default 1BHK</p>
              </div>
            </div>

            <div className="settings-card">
              <div className="settings-stat-row">
                <span className="stat-label">Total Rooms:</span>
                <span className="stat-val">{rooms.length}</span>
              </div>
              <div className="settings-stat-row">
                <span className="stat-label">Total Area:</span>
                <span className="stat-val">{formatArea(totalAreaM2)}</span>
              </div>
              <div className="settings-stat-row">
                <span className="stat-label">Staged Items:</span>
                <span className="stat-val">{project?.stagedFurniture?.length || 0}</span>
              </div>
            </div>

            <div className="project-file-actions">
              <button type="button" className="btn-primary" onClick={onExportProjectJSON}>
                ⬇️ Export Project JSON
              </button>

              <label className="btn-secondary file-upload-label">
                ⬆️ Import Project JSON
                <input
                  type="file"
                  accept=".json"
                  style={{ display: 'none' }}
                  onChange={onImportProjectJSON}
                />
              </label>

              <button
                type="button"
                className="btn-danger-outline"
                onClick={onResetToDefault1BHK}
              >
                ↺ Restore Default Spacious 1BHK
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
