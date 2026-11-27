import React, { useEffect, useState } from 'react';
import { formatINR, formatMeasurement } from '../utils/units';
import { FURNITURE_CATEGORIES } from '../data/furnitureCatalog';
import { WALL_MATERIAL_PRESETS, DESIGNER_WALL_PALETTE } from '../geometry/homeGenerator';
import {
  MATERIAL_CATEGORIES,
  FLOORING_MATERIALS,
  WALL_FINISH_MATERIALS,
  WOOD_FINISH_MATERIALS,
  COUNTERTOP_MATERIALS,
  FABRIC_MATERIALS,
  METAL_GLASS_MATERIALS,
  getMaterialPreviewUrl
} from '../materials/pbrMaterialLibrary';
import {
  getCachedFurnitureThumbnail,
  requestFurnitureThumbnail
} from '../utils/thumbnailRenderer';

function FurnitureThumbnail({ modelId, alt, fallbackIcon }) {
  const cachedSrc = getCachedFurnitureThumbnail(modelId);
  const [asyncSrc, setAsyncSrc] = useState(null);

  useEffect(() => {
    if (cachedSrc) return undefined;
    let active = true;
    requestFurnitureThumbnail(modelId, (url) => {
      if (active && url) setAsyncSrc(url);
    });
    return () => {
      active = false;
    };
  }, [modelId, cachedSrc]);

  const src = cachedSrc || asyncSrc;

  return (
    <div className="product-thumb-frame">
      {src ? (
        <img src={src} alt={alt} className="product-thumb-img" loading="lazy" />
      ) : (
        <div className="product-thumb-skeleton">
          <span>{fallbackIcon || '🪑'}</span>
        </div>
      )}
    </div>
  );
}

const CEILING_STYLES = [
  { id: 'tray', name: 'Tray Ceiling', icon: '◻️' },
  { id: 'perimeter_drop', name: 'Perimeter Soffit', icon: '🔲' },
  { id: 'stepped', name: 'Two-Tier Stepped', icon: '🪜' },
  { id: 'flat', name: 'Flat Minimalist', icon: '▬' }
];

const ROOM_TYPE_TO_CAT = {
  living: 'living',
  bedroom: 'bedroom',
  guest: 'bedroom',
  kitchen: 'kitchen',
  dining: 'dining',
  study: 'office',
  foyer: 'foyer',
  utility: 'kitchen',
  custom: 'living'
};

export default function RightSidebar({
  project,
  onUpdateProject,
  currentUnit = 'ft',
  selectedRoomId,
  stagedItems = [],
  onUpdateStagedItems,
  selectedFurnitureId,
  onSelectFurniture,
  selectedWall,
  onSelectWall,
  catalog = [],
  themes = [],
  materials = [],
  onApplyThemeToRoom,
  onAddFurnitureToScene,
  onShowToast
}) {
  const [roomTab, setRoomTab] = useState('themes'); // 'themes' | 'furniture' | 'materials' | 'walls' | 'ceiling'
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [activeMatCategory, setActiveMatCategory] = useState('flooring');

  const rooms = project?.rooms || [];
  const activeRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0] || null;
  const selectedFurniture = stagedItems.find((i) => i.instanceId === selectedFurnitureId);

  const defaultCatForRoom = ROOM_TYPE_TO_CAT[activeRoom?.type] || 'living';
  const activeCatFilter = selectedCat === 'all' ? defaultCatForRoom : selectedCat;

  const flooringList = materials.filter((m) => m.category === 'flooring');
  const effectiveFlooring = flooringList.length > 0 ? flooringList : FLOORING_MATERIALS;
  const wallList = materials.filter((m) => m.category === 'wall');
  const effectiveWallMats = wallList.length > 0 ? wallList : WALL_FINISH_MATERIALS;

  const handleUpdateActiveRoom = (patch) => {
    if (!activeRoom) return;
    onUpdateProject((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === activeRoom.id ? { ...r, ...patch } : r))
    }));
  };

  // Wall finish target
  const currentWallTarget =
    selectedWall?.roomId === activeRoom?.id ? selectedWall.wallSide : 'north';
  const currentWallFinish = activeRoom?.wallFinishes?.[currentWallTarget] || {
    color: '#f5f2eb',
    material: 'matte'
  };

  const handleSetWallFinish = (scope, patch) => {
    if (!activeRoom) return;
    if (scope === 'single') {
      handleUpdateActiveRoom({
        wallFinishes: {
          ...(activeRoom.wallFinishes || {}),
          [currentWallTarget]: { ...currentWallFinish, ...patch }
        }
      });
    } else if (scope === 'room') {
      const merged = { ...currentWallFinish, ...patch };
      handleUpdateActiveRoom({
        wallFinishes: { north: merged, south: merged, east: merged, west: merged }
      });
    } else if (scope === 'home') {
      const merged = { ...currentWallFinish, ...patch };
      onUpdateProject((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => ({
          ...r,
          wallFinishes: { north: merged, south: merged, east: merged, west: merged }
        }))
      }));
    }
  };

  const ceilingConfig = activeRoom?.falseCeiling || {
    enabled: true,
    style: 'tray',
    dropHeight: 0.24,
    color: '#faf8f5',
    coveLights: true,
    recessedSpots: true,
    spotCount: 6,
    centralFixture: true
  };

  const handleUpdateCeiling = (patch) => {
    handleUpdateActiveRoom({ falseCeiling: { ...ceilingConfig, ...patch } });
  };

  // =========================================================================
  // MODE A: INDIVIDUAL OBJECT INSPECTOR (when furniture is selected)
  // =========================================================================
  if (selectedFurniture) {
    const replacementCandidates = catalog.filter(
      (c) => c.enabled !== false && (c.category === selectedFurniture.category || c.category === 'decor')
    );

    const updateSelectedItem = (patch) => {
      onUpdateStagedItems((prev) =>
        prev.map((item) =>
          item.instanceId === selectedFurniture.instanceId ? { ...item, ...patch } : item
        )
      );
    };

    return (
      <aside className="right-sidebar-panel">
        <div className="contextual-header">
          <div>
            <span className="ctx-eyebrow">Object Inspector</span>
            <h3 className="ctx-title">{selectedFurniture.name}</h3>
          </div>
          <button
            type="button"
            className="btn-link-sm"
            onClick={() => onSelectFurniture(null)}
          >
            ← Back to Room
          </button>
        </div>

        <div className="right-sidebar-content">
          <div className="inspector-section">
            {/* Price & Replacement */}
            <div className="inspector-props-card">
              <div className="prop-row">
                <span className="prop-label">Selling Price:</span>
                <span className="prop-val highlight">{formatINR(selectedFurniture.price)}</span>
              </div>

              <div className="form-group" style={{ marginTop: '0.5rem' }}>
                <label className="form-label">Replace Object</label>
                <select
                  className="form-select"
                  value={selectedFurniture.productId}
                  onChange={(e) => {
                    const nextProd = catalog.find((c) => c.id === e.target.value);
                    if (!nextProd) return;
                    updateSelectedItem({
                      productId: nextProd.id,
                      name: nextProd.name,
                      category: nextProd.category,
                      price: Number(nextProd.price) || 0
                    });
                    onShowToast?.(`Replaced with "${nextProd.name}".`);
                  }}
                >
                  {replacementCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatINR(c.price)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Position, Rotation & Scale / Dimensions */}
            <div className="inspector-props-card">
              <h5 className="inspector-finish-title">Position, Rotation &amp; Dimensions</h5>
              <div className="form-row">
                <div className="form-group flex-1">
                  <label className="form-label">Pos X (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={Number((selectedFurniture.position?.x || 0).toFixed(2))}
                    onChange={(e) =>
                      updateSelectedItem({
                        position: { ...(selectedFurniture.position || {}), x: Number(e.target.value) || 0 }
                      })
                    }
                  />
                </div>
                <div className="form-group flex-1">
                  <label className="form-label">Pos Z (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={Number((selectedFurniture.position?.z || 0).toFixed(2))}
                    onChange={(e) =>
                      updateSelectedItem({
                        position: { ...(selectedFurniture.position || {}), z: Number(e.target.value) || 0 }
                      })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="label-with-val">
                  <label className="form-label">Rotation Angle</label>
                  <span className="val-badge">
                    {Math.round((((selectedFurniture.rotation?.y || 0) * 180) / Math.PI) % 360)}°
                  </span>
                </div>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  step="15"
                  className="form-range"
                  value={Math.round(((selectedFurniture.rotation?.y || 0) * 180) / Math.PI)}
                  onChange={(e) =>
                    updateSelectedItem({
                      rotation: { ...(selectedFurniture.rotation || {}), y: (Number(e.target.value) * Math.PI) / 180 }
                    })
                  }
                />
              </div>

              <div className="form-row">
                {[
                  { axis: 'x', label: 'Scale W' },
                  { axis: 'y', label: 'Scale H' },
                  { axis: 'z', label: 'Scale D' }
                ].map((ax) => (
                  <div key={ax.axis} className="form-group flex-1">
                    <label className="form-label">{ax.label}</label>
                    <input
                      type="number"
                      step="0.05"
                      min="0.4"
                      max="2.2"
                      className="form-input"
                      value={Number((selectedFurniture.scale?.[ax.axis] || 1).toFixed(2))}
                      onChange={(e) =>
                        updateSelectedItem({
                          scale: {
                            x: selectedFurniture.scale?.x || 1,
                            y: selectedFurniture.scale?.y || 1,
                            z: selectedFurniture.scale?.z || 1,
                            [ax.axis]: Math.max(0.4, Math.min(2.2, Number(e.target.value) || 1))
                          }
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Color Tint & Material Overrides */}
            <div className="inspector-finish-box">
              <h5 className="inspector-finish-title">Material &amp; Colour Customizer</h5>

              <div className="form-group" style={{ marginBottom: '0.65rem' }}>
                <label className="form-label">Custom Colour Tint</label>
                <div className="color-input-row">
                  <input
                    type="color"
                    className="color-input-native"
                    value={selectedFurniture.materialOverrides?.colorTint || '#d9cfbe'}
                    onChange={(e) =>
                      updateSelectedItem({
                        materialOverrides: {
                          ...(selectedFurniture.materialOverrides || {}),
                          colorTint: e.target.value
                        }
                      })
                    }
                  />
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                    onClick={() => {
                      const nextOv = { ...(selectedFurniture.materialOverrides || {}) };
                      delete nextOv.colorTint;
                      updateSelectedItem({ materialOverrides: nextOv });
                    }}
                  >
                    Clear Tint
                  </button>
                </div>
              </div>

              {[
                { slot: 'wood', label: 'Wood / Laminate', list: WOOD_FINISH_MATERIALS },
                { slot: 'fabric', label: 'Fabric / Upholstery', list: FABRIC_MATERIALS },
                { slot: 'countertop', label: 'Countertop / Stone', list: COUNTERTOP_MATERIALS },
                { slot: 'metal', label: 'Metal / Glass', list: METAL_GLASS_MATERIALS }
              ].map((group) => (
                <div key={group.slot} className="inspector-finish-group">
                  <span className="inspector-finish-label">{group.label}</span>
                  <div className="inspector-swatch-row">
                    {group.list.map((mat) => {
                      const url = getMaterialPreviewUrl(mat.id);
                      const isSelected = selectedFurniture.materialOverrides?.[group.slot] === mat.id;
                      return (
                        <button
                          key={mat.id}
                          type="button"
                          className={`inspector-mini-swatch ${isSelected ? 'active' : ''}`}
                          style={{
                            backgroundImage: url ? `url(${url})` : undefined,
                            backgroundColor: mat.previewColor
                          }}
                          title={mat.name}
                          onClick={() =>
                            updateSelectedItem({
                              materialOverrides: {
                                ...(selectedFurniture.materialOverrides || {}),
                                [group.slot]: mat.id
                              }
                            })
                          }
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="inspector-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  const newId = 'furn_' + Date.now();
                  onUpdateStagedItems((prev) => [
                    ...prev,
                    {
                      ...selectedFurniture,
                      instanceId: newId,
                      position: {
                        x: (selectedFurniture.position?.x || 0) + 0.35,
                        y: selectedFurniture.position?.y || 0,
                        z: (selectedFurniture.position?.z || 0) + 0.35
                      }
                    }
                  ]);
                  onSelectFurniture(newId);
                }}
              >
                📋 Duplicate
              </button>
              <button
                type="button"
                className="btn-danger-outline"
                onClick={() => {
                  onUpdateStagedItems((prev) =>
                    prev.filter((i) => i.instanceId !== selectedFurniture.instanceId)
                  );
                  onSelectFurniture(null);
                }}
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // =========================================================================
  // MODE B: CONTEXTUAL ROOM STUDIO (Themes, Room Furniture, Materials, Walls, Ceiling)
  // =========================================================================
  const filteredCatalog = catalog.filter((item) => {
    if (item.enabled === false) return false;
    if (catalogSearch.trim()) {
      const q = catalogSearch.toLowerCase().trim();
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q)
      );
    }
    return item.category === activeCatFilter;
  });

  const activeThemeObj = themes.find((t) => t.id === activeRoom?.themeId);

  return (
    <aside className="right-sidebar-panel">
      {/* Room Contextual Header */}
      <div className="contextual-header">
        <div>
          <span className="ctx-eyebrow">Contextual Room Editor</span>
          <h3 className="ctx-title">
            {activeRoom?.name || 'Room'} ·{' '}
            <span className="ctx-dim">
              {activeRoom ? `${formatMeasurement(activeRoom.width, currentUnit)} × ${formatMeasurement(activeRoom.length, currentUnit)}` : ''}
            </span>
          </h3>
        </div>
        {activeThemeObj && <span className="ctx-theme-pill">{activeThemeObj.name}</span>}
      </div>

      {/* Room Contextual Tabs */}
      <div className="right-ctx-tabs">
        {[
          { id: 'themes', label: 'Themes', icon: '✨' },
          { id: 'furniture', label: 'Furniture', icon: '🛋️' },
          { id: 'materials', label: 'Floors & PBR', icon: '🪵' },
          { id: 'walls', label: 'Walls', icon: '🧱' },
          { id: 'ceiling', label: 'Ceiling', icon: '💡' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`ctx-tab-btn ${roomTab === tab.id ? 'active' : ''}`}
            onClick={() => setRoomTab(tab.id)}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="right-sidebar-content">
        {/* TAB 1: ROOM THEMES & STYLES */}
        {roomTab === 'themes' && (
          <div className="tab-pane-section">
            <div className="pane-section-header">
              <div>
                <h4 className="section-title">Room Themes &amp; Styles</h4>
                <p className="section-subtitle">
                  Transform <strong>{activeRoom?.name}</strong> independently with one click. All furniture remains editable.
                </p>
              </div>
            </div>

            <div className="themes-vertical-list">
              {themes.map((theme) => {
                const isApplied = activeRoom?.themeId === theme.id;
                const roomPreset = theme.roomPresets?.[activeRoom?.type] || theme.roomPresets?.custom;
                return (
                  <div
                    key={theme.id}
                    className={`theme-card-item ${isApplied ? 'active' : ''}`}
                  >
                    <div className="theme-card-top">
                      <div>
                        <span className="theme-badge">{theme.badge}</span>
                        <h4 className="theme-name">{theme.name}</h4>
                      </div>
                      {isApplied && <span className="theme-active-check">✓ Active</span>}
                    </div>

                    <p className="theme-tagline">{theme.tagline}</p>

                    <div className="theme-palette-strip">
                      {(theme.palette || []).map((hex, i) => (
                        <span
                          key={i}
                          className="theme-palette-dot"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                      <span className="theme-item-count">
                        {roomPreset?.furniture?.length || 0} curated pieces
                      </span>
                    </div>

                    <button
                      type="button"
                      className={isApplied ? 'btn-secondary' : 'btn-primary'}
                      style={{ width: '100%' }}
                      onClick={() => onApplyThemeToRoom?.(activeRoom?.id, theme)}
                    >
                      {isApplied ? `Re-apply ${theme.name}` : `Apply to ${activeRoom?.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: CONTEXTUAL FURNITURE CATALOGUE */}
        {roomTab === 'furniture' && (
          <div className="tab-pane-section">
            <div className="pane-section-header">
              <div>
                <h4 className="section-title">Furniture &amp; Decor</h4>
                <p className="section-subtitle">Drag onto 3D viewport or click "+ Add to {activeRoom?.name}"</p>
              </div>
            </div>

            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search furniture or SKU..."
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
              />
              {catalogSearch && (
                <button type="button" className="search-clear" onClick={() => setCatalogSearch('')}>
                  ✕
                </button>
              )}
            </div>

            {!catalogSearch && (
              <div className="category-pills-wrap">
                {FURNITURE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`cat-pill ${activeCatFilter === cat.id ? 'active' : ''}`}
                    onClick={() => setSelectedCat(cat.id)}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="catalog-items-grid">
              {filteredCatalog.map((item) => {
                const catInfo = FURNITURE_CATEGORIES.find((c) => c.id === item.category);
                return (
                  <div
                    key={item.id}
                    className="catalog-product-card"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', item.id);
                      e.dataTransfer.setData(
                        'application/json',
                        JSON.stringify({ productId: item.id, name: item.name })
                      );
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                  >
                    <FurnitureThumbnail
                      modelId={item.modelId || item.id}
                      alt={item.name}
                      fallbackIcon={catInfo?.icon}
                    />
                    <h4 className="product-name">{item.name}</h4>
                    <p className="product-dim">{item.dim}</p>
                    <div className="product-price-row">
                      <span className="product-price">{formatINR(item.price)}</span>
                      <span className="product-unit">/{item.unit || 'piece'}</span>
                    </div>
                    <button
                      type="button"
                      className="btn-add-to-room"
                      onClick={() => onAddFurnitureToScene?.(item.id, null, activeRoom?.id)}
                    >
                      + Add to Room
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: FLOORING & 6-CATEGORY PBR MATERIALS */}
        {roomTab === 'materials' && (
          <div className="tab-pane-section">
            <div className="form-group">
              <label className="form-label">Flooring Finish for {activeRoom?.name}</label>
              <div className="flooring-swatch-grid">
                {effectiveFlooring.map((f) => {
                  const previewUrl = getMaterialPreviewUrl(f.id);
                  const isActive = activeRoom?.flooring === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      className={`flooring-swatch-card ${isActive ? 'active' : ''}`}
                      onClick={() => handleUpdateActiveRoom({ flooring: f.id })}
                      title={f.description}
                    >
                      <div
                        className="material-swatch-thumb"
                        style={{
                          backgroundImage: previewUrl ? `url(${previewUrl})` : undefined,
                          backgroundColor: f.previewColor
                        }}
                      />
                      <span className="flooring-name">{f.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pbr-library-browser">
              <label className="form-label">All PBR Material Categories</label>
              <div className="category-pills-wrap">
                {MATERIAL_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`cat-pill ${activeMatCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setActiveMatCategory(cat.id)}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
              <div className="pbr-library-grid">
                {(activeMatCategory === 'flooring'
                  ? effectiveFlooring
                  : activeMatCategory === 'wall'
                  ? effectiveWallMats
                  : activeMatCategory === 'wood'
                  ? WOOD_FINISH_MATERIALS
                  : activeMatCategory === 'countertop'
                  ? COUNTERTOP_MATERIALS
                  : activeMatCategory === 'fabric'
                  ? FABRIC_MATERIALS
                  : METAL_GLASS_MATERIALS
                ).map((mat) => {
                  const previewUrl = getMaterialPreviewUrl(mat.id);
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      className="pbr-library-card"
                      onClick={() => {
                        if (activeMatCategory === 'flooring') {
                          handleUpdateActiveRoom({ flooring: mat.id });
                          onShowToast?.(`Applied "${mat.name}" flooring.`);
                        } else if (activeMatCategory === 'wall') {
                          handleSetWallFinish('single', { material: mat.id });
                          onShowToast?.(`Applied "${mat.name}" to ${currentWallTarget.toUpperCase()} wall.`);
                        } else {
                          onShowToast?.('Click any furniture item in 3D to apply wood/fabric/metal finishes.');
                        }
                      }}
                    >
                      <div
                        className="pbr-card-swatch"
                        style={{
                          backgroundImage: previewUrl ? `url(${previewUrl})` : undefined,
                          backgroundColor: mat.previewColor
                        }}
                      />
                      <div className="pbr-card-meta">
                        <span className="pbr-card-name">{mat.name}</span>
                        <span className="pbr-card-spec">Roughness: {mat.roughness}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: WALLS CUSTOMIZER */}
        {roomTab === 'walls' && (
          <div className="tab-pane-section">
            <div className="selected-wall-badge-card">
              <span className="wall-badge-icon">🧱</span>
              <div>
                <div className="wall-badge-title">
                  {activeRoom?.name} · {currentWallTarget.toUpperCase()} WALL
                </div>
                <div className="wall-badge-sub">
                  {selectedWall ? 'Selected in 3D viewport' : 'Select a wall below or click in 3D'}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Wall Side</label>
              <div className="wall-sides-btn-group">
                {['north', 'south', 'east', 'west'].map((side) => (
                  <button
                    key={side}
                    type="button"
                    className={`wall-side-btn ${currentWallTarget === side ? 'active' : ''}`}
                    onClick={() =>
                      activeRoom &&
                      onSelectWall?.({
                        roomId: activeRoom.id,
                        wallSide: side,
                        roomName: activeRoom.name
                      })
                    }
                  >
                    {side.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="color-picker-box">
              <label className="form-label">Wall Colour Tint</label>
              <div className="color-input-row">
                <input
                  type="color"
                  className="color-input-native"
                  value={currentWallFinish.color || '#f5f2eb'}
                  onChange={(e) => handleSetWallFinish('single', { color: e.target.value })}
                />
                <input
                  type="text"
                  className="form-input color-hex-text"
                  value={currentWallFinish.color || '#f5f2eb'}
                  onChange={(e) => handleSetWallFinish('single', { color: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Designer Architectural Palette</label>
              <div className="palette-grid">
                {DESIGNER_WALL_PALETTE.map((shade) => (
                  <button
                    key={shade.name}
                    type="button"
                    className={`palette-swatch-btn ${currentWallFinish.color === shade.hex ? 'active' : ''}`}
                    style={{ backgroundColor: shade.hex }}
                    onClick={() => handleSetWallFinish('single', { color: shade.hex })}
                    title={`${shade.name} (${shade.hex})`}
                  />
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Wall Finish Material (PBR)</label>
              <div className="flooring-swatch-grid">
                {Object.values(WALL_MATERIAL_PRESETS).map((mat) => {
                  const previewUrl = getMaterialPreviewUrl(
                    mat.id,
                    mat.tintable ? currentWallFinish.color : null
                  );
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      className={`flooring-swatch-card ${currentWallFinish.material === mat.id ? 'active' : ''}`}
                      onClick={() => handleSetWallFinish('single', { material: mat.id })}
                    >
                      <div
                        className="material-swatch-thumb"
                        style={{
                          backgroundImage: previewUrl ? `url(${previewUrl})` : undefined,
                          backgroundColor: mat.previewColor
                        }}
                      />
                      <span className="flooring-name">{mat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="wall-scope-actions">
              <button type="button" className="btn-scope apply-room" onClick={() => handleSetWallFinish('room', {})}>
                Apply to All Walls in {activeRoom?.name}
              </button>
              <button type="button" className="btn-scope apply-home" onClick={() => handleSetWallFinish('home', {})}>
                Apply Across Entire Home
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: CEILING & LIGHTING */}
        {roomTab === 'ceiling' && (
          <div className="tab-pane-section">
            <div className="toggle-banner-card">
              <div className="toggle-banner-text">
                <span className="toggle-title">False Ceiling ({activeRoom?.name})</span>
                <span className="toggle-sub">Architectural soffits, cove LED &amp; downlights</span>
              </div>
              <label className="toggle-switch switch">
                <input
                  type="checkbox"
                  checked={ceilingConfig.enabled !== false}
                  onChange={(e) => handleUpdateCeiling({ enabled: e.target.checked })}
                />
                <span className="slider round" />
              </label>
            </div>

            {ceilingConfig.enabled !== false && (
              <div className="ceiling-controls-wrapper">
                <div className="form-group">
                  <label className="form-label">Ceiling Design Style</label>
                  <div className="ceiling-styles-grid">
                    {CEILING_STYLES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        className={`ceiling-style-card ${ceilingConfig.style === st.id ? 'active' : ''}`}
                        onClick={() => handleUpdateCeiling({ style: st.id })}
                      >
                        <span className="style-icon">{st.icon}</span>
                        <span className="style-name">{st.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <div className="label-with-val">
                    <label className="form-label">Drop Height</label>
                    <span className="val-badge">
                      {formatMeasurement(ceilingConfig.dropHeight || 0.24, currentUnit)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="0.45"
                    step="0.04"
                    className="form-range"
                    value={ceilingConfig.dropHeight || 0.24}
                    onChange={(e) => handleUpdateCeiling({ dropHeight: Number(e.target.value) })}
                  />
                </div>

                <div className="lighting-toggle-row">
                  <div className="toggle-banner-text">
                    <span className="toggle-title">Recessed LED Downlights</span>
                  </div>
                  <label className="toggle-switch switch">
                    <input
                      type="checkbox"
                      checked={ceilingConfig.recessedSpots !== false}
                      onChange={(e) => handleUpdateCeiling({ recessedSpots: e.target.checked })}
                    />
                    <span className="slider round" />
                  </label>
                </div>

                <div className="lighting-toggle-row">
                  <div className="toggle-banner-text">
                    <span className="toggle-title">Warm Cove LED Strip</span>
                  </div>
                  <label className="toggle-switch switch">
                    <input
                      type="checkbox"
                      checked={Boolean(ceilingConfig.coveLights)}
                      onChange={(e) => handleUpdateCeiling({ coveLights: e.target.checked })}
                    />
                    <span className="slider round" />
                  </label>
                </div>

                <div className="lighting-toggle-row">
                  <div className="toggle-banner-text">
                    <span className="toggle-title">Central Ceiling Luminaire</span>
                  </div>
                  <label className="toggle-switch switch">
                    <input
                      type="checkbox"
                      checked={ceilingConfig.centralFixture !== false}
                      onChange={(e) => handleUpdateCeiling({ centralFixture: e.target.checked })}
                    />
                    <span className="slider round" />
                  </label>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
