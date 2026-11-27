import React, { useState } from 'react';
import {
  FURNITURE_CATEGORIES,
  PRICING_UNITS,
  isDisallowedCatalogItem
} from '../data/furnitureCatalog';
import { isDisallowedRoomType } from '../data/roomCatalog';
import { MATERIAL_CATEGORIES } from '../materials/pbrMaterialLibrary';
import { formatINR, formatMeasurement } from '../utils/units';

const DEV_ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || 'admin123';

export default function AdminCatalogModal({
  isOpen,
  onClose,
  currentUnit = 'ft',
  catalog = [],
  onUpdateCatalog,
  onResetCatalog,
  roomCatalog = [],
  onUpdateRoomCatalog,
  onResetRoomCatalog,
  themes = [],
  onUpdateThemes,
  onResetThemes,
  materials = [],
  onUpdateMaterials,
  onResetMaterials
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [adminTab, setAdminTab] = useState('furniture'); // 'rooms' | 'themes' | 'furniture' | 'materials'

  // Furniture filter & editor
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  // Room Type editor
  const [editingRoomType, setEditingRoomType] = useState(null);
  const [isNewRoomType, setIsNewRoomType] = useState(false);

  // Theme editor
  const [editingTheme, setEditingTheme] = useState(null);
  const [isNewTheme, setIsNewTheme] = useState(false);

  // Material editor
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [isNewMaterial, setIsNewMaterial] = useState(false);

  const [formErrors, setFormErrors] = useState({});

  if (!isOpen) return null;

  const handleVerifyPin = (e) => {
    e.preventDefault();
    if (pinInput === DEV_ADMIN_PIN) {
      setIsAuthenticated(true);
      setAuthError('');
      setPinInput('');
    } else {
      setAuthError('Invalid administrator PIN.');
    }
  };

  // -------------------------------------------------------------------------
  // FURNITURE MANAGEMENT
  // -------------------------------------------------------------------------
  const filteredProducts = catalog.filter((item) => {
    if (selectedCatFilter !== 'all' && item.category !== selectedCatFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const errors = {};
    if (!editingProduct.name.trim()) errors.name = 'Product name is required';
    if (!editingProduct.sku.trim()) errors.sku = 'SKU is required';
    if (Number(editingProduct.price) <= 0 || isNaN(Number(editingProduct.price))) {
      errors.price = 'Price must be greater than 0';
    }
    if (isDisallowedCatalogItem(editingProduct)) {
      errors.name = 'Bathroom items and curtains are strictly excluded by policy.';
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload = { ...editingProduct, price: Number(editingProduct.price) };
    if (isNewProduct) {
      onUpdateCatalog((prev) => [payload, ...prev]);
    } else {
      onUpdateCatalog((prev) => prev.map((item) => (item.id === payload.id ? payload : item)));
    }
    setEditingProduct(null);
  };

  // -------------------------------------------------------------------------
  // ROOM TYPE MANAGEMENT
  // -------------------------------------------------------------------------
  const handleSaveRoomType = (e) => {
    e.preventDefault();
    const errors = {};
    if (!editingRoomType.name.trim()) errors.name = 'Room name is required';
    if (isDisallowedRoomType(editingRoomType)) {
      errors.name = 'Bathroom room types are strictly excluded from this platform.';
    }
    if (Number(editingRoomType.defaultWidth) <= 0.8 || Number(editingRoomType.defaultLength) <= 0.8) {
      errors.dim = 'Dimensions must be at least 1.0 m';
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    const payload = {
      ...editingRoomType,
      defaultWidth: Number(editingRoomType.defaultWidth),
      defaultLength: Number(editingRoomType.defaultLength),
      defaultHeight: Number(editingRoomType.defaultHeight) || 3.2
    };
    if (isNewRoomType) {
      onUpdateRoomCatalog((prev) => [...prev, payload]);
    } else {
      onUpdateRoomCatalog((prev) => prev.map((r) => (r.id === payload.id ? payload : r)));
    }
    setEditingRoomType(null);
  };

  // -------------------------------------------------------------------------
  // THEME MANAGEMENT
  // -------------------------------------------------------------------------
  const handleSaveTheme = (e) => {
    e.preventDefault();
    const errors = {};
    if (!editingTheme.name.trim()) errors.name = 'Theme name is required';
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    if (isNewTheme) {
      onUpdateThemes((prev) => [...prev, editingTheme]);
    } else {
      onUpdateThemes((prev) => prev.map((t) => (t.id === editingTheme.id ? editingTheme : t)));
    }
    setEditingTheme(null);
  };

  // -------------------------------------------------------------------------
  // MATERIAL MANAGEMENT
  // -------------------------------------------------------------------------
  const handleSaveMaterial = (e) => {
    e.preventDefault();
    const errors = {};
    if (!editingMaterial.name.trim()) errors.name = 'Material name is required';
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    const payload = {
      ...editingMaterial,
      roughness: Math.max(0, Math.min(1, Number(editingMaterial.roughness) || 0.5)),
      metalness: Math.max(0, Math.min(1, Number(editingMaterial.metalness) || 0)),
      pricePerSqFt: Number(editingMaterial.pricePerSqFt) || 0
    };
    if (isNewMaterial) {
      onUpdateMaterials((prev) => [payload, ...prev]);
    } else {
      onUpdateMaterials((prev) => prev.map((m) => (m.id === payload.id ? payload : m)));
    }
    setEditingMaterial(null);
  };

  return (
    <div className="modal-backdrop">
      <div className="admin-modal-window">
        <div className="admin-modal-header">
          <div className="admin-title-row">
            <span className="admin-shield-icon">🛡️</span>
            <div>
              <h2 className="admin-heading">Architectural Studio Admin Panel</h2>
              <span className="admin-subheading">
                Manage Room Types, Themes, 3D Furniture Assets, PBR Materials &amp; Live Pricing
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {isAuthenticated && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsAuthenticated(false)}
              >
                🔒 Lock
              </button>
            )}
            <button type="button" className="admin-close-btn" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>

        {!isAuthenticated ? (
          <div className="admin-auth-card">
            <div className="auth-icon-wrap">🔒</div>
            <h3>Administrator Authentication Required</h3>
            <p>Enter your development or configured VITE_ADMIN_PIN to access Studio CMS controls.</p>
            <form onSubmit={handleVerifyPin} className="auth-form">
              <input
                type="password"
                className="form-input auth-pin-input"
                placeholder="Enter Admin PIN"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                autoFocus
              />
              {authError && <div className="auth-error-msg">{authError}</div>}
              <button type="submit" className="btn-primary auth-btn">
                Authorize &amp; Open CMS
              </button>
            </form>
          </div>
        ) : (
          <div className="admin-body-layout">
            {/* Admin Top Section Tabs */}
            <div className="admin-section-tabs">
              {[
                { id: 'rooms', label: `🏠 Room Types (${roomCatalog.length})` },
                { id: 'themes', label: `✨ Themes (${themes.length})` },
                { id: 'furniture', label: `🛋️ Furniture & 3D Assets (${catalog.length})` },
                { id: 'materials', label: `🪨 PBR Materials (${materials.length})` }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`admin-sec-tab ${adminTab === t.id ? 'active' : ''}`}
                  onClick={() => setAdminTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* ===============================================================
                TAB 1: ROOM MANAGEMENT
            =============================================================== */}
            {adminTab === 'rooms' && (
              <>
                <div className="admin-toolbar-row">
                  <span className="admin-tab-desc">
                    Configure room catalogue types and default dimensions (Bathroom excluded).
                  </span>
                  <button
                    type="button"
                    className="btn-add-primary"
                    onClick={() => {
                      setIsNewRoomType(true);
                      setFormErrors({});
                      setEditingRoomType({
                        id: 'roomtype_' + Date.now(),
                        name: '',
                        icon: '📐',
                        category: 'Living',
                        defaultWidth: 4.0,
                        defaultLength: 3.6,
                        defaultHeight: 3.2,
                        defaultFlooring: 'italian_marble',
                        defaultCeilingStyle: 'tray'
                      });
                    }}
                  >
                    + Add Room Type
                  </button>
                  <button type="button" className="btn-secondary" onClick={onResetRoomCatalog}>
                    🔄 Reset Defaults
                  </button>
                </div>

                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Icon</th>
                        <th>Room Type Name</th>
                        <th>Category</th>
                        <th>Default Width × Length</th>
                        <th>Default Flooring</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roomCatalog.map((r) => (
                        <tr key={r.id}>
                          <td>{r.icon}</td>
                          <td><strong>{r.name}</strong></td>
                          <td><span className="cat-tag">{r.category}</span></td>
                          <td>
                            {formatMeasurement(r.defaultWidth, currentUnit)} ×{' '}
                            {formatMeasurement(r.defaultLength, currentUnit)}
                          </td>
                          <td>{r.defaultFlooring}</td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="btn-tbl-action edit"
                              onClick={() => {
                                setIsNewRoomType(false);
                                setFormErrors({});
                                setEditingRoomType({ ...r });
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn-tbl-action delete"
                              onClick={() =>
                                onUpdateRoomCatalog((prev) => prev.filter((item) => item.id !== r.id))
                              }
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 2: THEME MANAGEMENT
            =============================================================== */}
            {adminTab === 'themes' && (
              <>
                <div className="admin-toolbar-row">
                  <span className="admin-tab-desc">
                    Manage interior themes, colour palettes, material presets, and room assignments.
                  </span>
                  <button
                    type="button"
                    className="btn-add-primary"
                    onClick={() => {
                      const baseTemplate = themes[0] || {};
                      setIsNewTheme(true);
                      setFormErrors({});
                      setEditingTheme({
                        id: 'theme_' + Date.now(),
                        name: '',
                        badge: 'Custom Style',
                        tagline: 'Custom architectural theme configuration',
                        palette: ['#F5F2EB', '#E4E0D8', '#4A6E8A', '#B89352'],
                        materials: { ...(baseTemplate.materials || {}) },
                        roomPresets: JSON.parse(JSON.stringify(baseTemplate.roomPresets || {}))
                      });
                    }}
                  >
                    + Add Theme
                  </button>
                  <button type="button" className="btn-secondary" onClick={onResetThemes}>
                    🔄 Reset Defaults
                  </button>
                </div>

                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Theme Name</th>
                        <th>Badge</th>
                        <th>Palette</th>
                        <th>Wood / Fabric / Metal</th>
                        <th>Room Types Covered</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {themes.map((t) => (
                        <tr key={t.id}>
                          <td><strong>{t.name}</strong></td>
                          <td><span className="cat-tag">{t.badge}</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              {(t.palette || []).map((c, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    width: 14,
                                    height: 14,
                                    borderRadius: '50%',
                                    backgroundColor: c,
                                    border: '1px solid #cbd5e1'
                                  }}
                                />
                              ))}
                            </div>
                          </td>
                          <td>
                            {t.materials?.wood} / {t.materials?.fabric} / {t.materials?.metal}
                          </td>
                          <td>{Object.keys(t.roomPresets || {}).length} room types</td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="btn-tbl-action edit"
                              onClick={() => {
                                setIsNewTheme(false);
                                setFormErrors({});
                                setEditingTheme(JSON.parse(JSON.stringify(t)));
                              }}
                            >
                              Edit
                            </button>
                            {themes.length > 1 && (
                              <button
                                type="button"
                                className="btn-tbl-action delete"
                                onClick={() =>
                                  onUpdateThemes((prev) => prev.filter((item) => item.id !== t.id))
                                }
                              >
                                Delete
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 3: FURNITURE & 3D ASSET MANAGEMENT
            =============================================================== */}
            {adminTab === 'furniture' && (
              <>
                <div className="admin-toolbar-row">
                  <div className="admin-search-wrap">
                    <span className="search-icon">🔍</span>
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Search furniture, SKUs, or categories..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <select
                    className="form-select admin-cat-select"
                    value={selectedCatFilter}
                    onChange={(e) => setSelectedCatFilter(e.target.value)}
                  >
                    <option value="all">All Categories ({catalog.length})</option>
                    {FURNITURE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn-add-primary"
                    onClick={() => {
                      setIsNewProduct(true);
                      setFormErrors({});
                      setEditingProduct({
                        id: 'prod_' + Date.now(),
                        name: '',
                        category: 'living',
                        sku: 'SKU-' + Math.floor(1000 + Math.random() * 9000),
                        price: 15000,
                        unit: 'piece',
                        dim: '1.5 × 0.8 × 0.75 m',
                        description: '',
                        enabled: true,
                        modelId: 'sofa_3seater',
                        glbUrl: ''
                      });
                    }}
                  >
                    + Add 3D Product
                  </button>
                  <button type="button" className="btn-secondary" onClick={onResetCatalog}>
                    🔄 Reset
                  </button>
                </div>

                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Status</th>
                        <th>Product Name</th>
                        <th>SKU</th>
                        <th>Category</th>
                        <th>Dimensions</th>
                        <th>Price (INR)</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className={!p.enabled ? 'row-disabled' : ''}>
                          <td>
                            <button
                              type="button"
                              className={`status-toggle-pill ${p.enabled ? 'active' : 'disabled'}`}
                              onClick={() =>
                                onUpdateCatalog((prev) =>
                                  prev.map((item) =>
                                    item.id === p.id ? { ...item, enabled: !item.enabled } : item
                                  )
                                )
                              }
                            >
                              {p.enabled ? '● Active' : '○ Hidden'}
                            </button>
                          </td>
                          <td><strong>{p.name}</strong></td>
                          <td><span className="sku-code">{p.sku}</span></td>
                          <td>
                            <span className="cat-tag">
                              {FURNITURE_CATEGORIES.find((c) => c.id === p.category)?.name || p.category}
                            </span>
                          </td>
                          <td>{p.dim}</td>
                          <td><strong>{formatINR(p.price)}</strong></td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="btn-tbl-action edit"
                              onClick={() => {
                                setIsNewProduct(false);
                                setFormErrors({});
                                setEditingProduct({ ...p });
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn-tbl-action delete"
                              onClick={() =>
                                onUpdateCatalog((prev) => prev.filter((item) => item.id !== p.id))
                              }
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 4: PBR MATERIAL MANAGEMENT
            =============================================================== */}
            {adminTab === 'materials' && (
              <>
                <div className="admin-toolbar-row">
                  <span className="admin-tab-desc">
                    Manage PBR textures, roughness/metalness values, and sq ft pricing rates.
                  </span>
                  <button
                    type="button"
                    className="btn-add-primary"
                    onClick={() => {
                      setIsNewMaterial(true);
                      setFormErrors({});
                      setEditingMaterial({
                        id: 'mat_' + Date.now(),
                        name: '',
                        category: 'flooring',
                        roughness: 0.25,
                        metalness: 0.03,
                        clearcoat: 0.4,
                        previewColor: '#e8e2d7',
                        pricePerSqFt: 240,
                        description: 'Custom PBR surface finish'
                      });
                    }}
                  >
                    + Add PBR Material
                  </button>
                  <button type="button" className="btn-secondary" onClick={onResetMaterials}>
                    🔄 Reset Defaults
                  </button>
                </div>

                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Swatch</th>
                        <th>Material Name</th>
                        <th>Category</th>
                        <th>Roughness / Metal</th>
                        <th>Price / Sq Ft</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {materials.map((m) => (
                        <tr key={m.id}>
                          <td>
                            <span
                              style={{
                                display: 'inline-block',
                                width: 22,
                                height: 22,
                                borderRadius: 4,
                                backgroundColor: m.previewColor || '#cbd5e1',
                                border: '1px solid #cbd5e1'
                              }}
                            />
                          </td>
                          <td><strong>{m.name}</strong></td>
                          <td><span className="cat-tag">{m.category}</span></td>
                          <td>R: {m.roughness} · M: {m.metalness ?? 0}</td>
                          <td><strong>{formatINR(m.pricePerSqFt || 0)}</strong> /sq ft</td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="btn-tbl-action edit"
                              onClick={() => {
                                setIsNewMaterial(false);
                                setFormErrors({});
                                setEditingMaterial({ ...m });
                              }}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ===============================================================
                SUB-MODALS FOR EDITING RECORDS
            =============================================================== */}
            {editingProduct && (
              <div className="product-editor-overlay">
                <div className="product-editor-card">
                  <div className="editor-card-header">
                    <h3>{isNewProduct ? 'Add 3D Product' : 'Edit 3D Product & Pricing'}</h3>
                    <button type="button" className="editor-close" onClick={() => setEditingProduct(null)}>✕</button>
                  </div>
                  <form onSubmit={handleSaveProduct} className="editor-form">
                    <div className="form-row">
                      <div className="form-group flex-2">
                        <label className="form-label">Product Name *</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingProduct.name}
                          onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                        />
                        {formErrors.name && <span className="form-field-error">{formErrors.name}</span>}
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">SKU *</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingProduct.sku}
                          onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group flex-1">
                        <label className="form-label">Category</label>
                        <select
                          className="form-select"
                          value={editingProduct.category}
                          onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                        >
                          {FURNITURE_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Price (INR ₹) *</label>
                        <input
                          type="number"
                          step="100"
                          min="1"
                          className="form-input"
                          value={editingProduct.price}
                          onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                        />
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Unit</label>
                        <select
                          className="form-select"
                          value={editingProduct.unit || 'piece'}
                          onChange={(e) => setEditingProduct({ ...editingProduct, unit: e.target.value })}
                        >
                          {PRICING_UNITS.map((u) => (
                            <option key={u.id} value={u.id}>{u.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group flex-1">
                        <label className="form-label">Dimensions</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingProduct.dim || ''}
                          onChange={(e) => setEditingProduct({ ...editingProduct, dim: e.target.value })}
                        />
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Procedural Model ID</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingProduct.modelId || ''}
                          onChange={(e) => setEditingProduct({ ...editingProduct, modelId: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Optional External/Local GLB Model URL (.glb)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="/models/custom_chair.glb"
                        value={editingProduct.glbUrl || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, glbUrl: e.target.value })}
                      />
                    </div>
                    <div className="editor-form-actions">
                      <button type="submit" className="btn-primary">Save &amp; Publish</button>
                      <button type="button" className="btn-secondary" onClick={() => setEditingProduct(null)}>Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {editingRoomType && (
              <div className="product-editor-overlay">
                <div className="product-editor-card">
                  <div className="editor-card-header">
                    <h3>{isNewRoomType ? 'Add Room Type' : 'Edit Room Type'}</h3>
                    <button type="button" className="editor-close" onClick={() => setEditingRoomType(null)}>✕</button>
                  </div>
                  <form onSubmit={handleSaveRoomType} className="editor-form">
                    <div className="form-row">
                      <div className="form-group flex-2">
                        <label className="form-label">Room Type Name *</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingRoomType.name}
                          onChange={(e) => setEditingRoomType({ ...editingRoomType, name: e.target.value })}
                        />
                        {formErrors.name && <span className="form-field-error">{formErrors.name}</span>}
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Category</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingRoomType.category}
                          onChange={(e) => setEditingRoomType({ ...editingRoomType, category: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group flex-1">
                        <label className="form-label">Default Width (m)</label>
                        <input
                          type="number"
                          step="0.1"
                          className="form-input"
                          value={editingRoomType.defaultWidth}
                          onChange={(e) => setEditingRoomType({ ...editingRoomType, defaultWidth: e.target.value })}
                        />
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Default Length (m)</label>
                        <input
                          type="number"
                          step="0.1"
                          className="form-input"
                          value={editingRoomType.defaultLength}
                          onChange={(e) => setEditingRoomType({ ...editingRoomType, defaultLength: e.target.value })}
                        />
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Default Flooring</label>
                        <select
                          className="form-select"
                          value={editingRoomType.defaultFlooring}
                          onChange={(e) => setEditingRoomType({ ...editingRoomType, defaultFlooring: e.target.value })}
                        >
                          {materials.filter((m) => m.category === 'flooring').map((f) => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    {formErrors.dim && <span className="form-field-error">{formErrors.dim}</span>}
                    <div className="editor-form-actions">
                      <button type="submit" className="btn-primary">Save Room Type</button>
                      <button type="button" className="btn-secondary" onClick={() => setEditingRoomType(null)}>Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {editingTheme && (
              <div className="product-editor-overlay">
                <div className="product-editor-card">
                  <div className="editor-card-header">
                    <h3>{isNewTheme ? 'Add Interior Theme' : 'Edit Interior Theme'}</h3>
                    <button type="button" className="editor-close" onClick={() => setEditingTheme(null)}>✕</button>
                  </div>
                  <form onSubmit={handleSaveTheme} className="editor-form">
                    <div className="form-row">
                      <div className="form-group flex-2">
                        <label className="form-label">Theme Name *</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingTheme.name}
                          onChange={(e) => setEditingTheme({ ...editingTheme, name: e.target.value })}
                        />
                        {formErrors.name && <span className="form-field-error">{formErrors.name}</span>}
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Badge</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingTheme.badge || ''}
                          onChange={(e) => setEditingTheme({ ...editingTheme, badge: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Design Tagline</label>
                      <input
                        type="text"
                        className="form-input"
                        value={editingTheme.tagline || ''}
                        onChange={(e) => setEditingTheme({ ...editingTheme, tagline: e.target.value })}
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group flex-1">
                        <label className="form-label">Wood Preset</label>
                        <select
                          className="form-select"
                          value={editingTheme.materials?.wood || 'natural_oak'}
                          onChange={(e) =>
                            setEditingTheme({
                              ...editingTheme,
                              materials: { ...(editingTheme.materials || {}), wood: e.target.value }
                            })
                          }
                        >
                          {materials.filter((m) => m.category === 'wood').map((m) => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Fabric Preset</label>
                        <select
                          className="form-select"
                          value={editingTheme.materials?.fabric || 'beige_linen'}
                          onChange={(e) =>
                            setEditingTheme({
                              ...editingTheme,
                              materials: { ...(editingTheme.materials || {}), fabric: e.target.value }
                            })
                          }
                        >
                          {materials.filter((m) => m.category === 'fabric').map((m) => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Metal Preset</label>
                        <select
                          className="form-select"
                          value={editingTheme.materials?.metal || 'brushed_gold'}
                          onChange={(e) =>
                            setEditingTheme({
                              ...editingTheme,
                              materials: { ...(editingTheme.materials || {}), metal: e.target.value }
                            })
                          }
                        >
                          {materials.filter((m) => m.category === 'metal_glass').map((m) => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Living Room Flooring Assignment</label>
                      <select
                        className="form-select"
                        value={editingTheme.roomPresets?.living?.flooring || 'italian_marble'}
                        onChange={(e) =>
                          setEditingTheme({
                            ...editingTheme,
                            roomPresets: {
                              ...(editingTheme.roomPresets || {}),
                              living: {
                                ...(editingTheme.roomPresets?.living || {}),
                                flooring: e.target.value
                              }
                            }
                          })
                        }
                      >
                        {materials.filter((m) => m.category === 'flooring').map((f) => (
                          <option key={f.id} value={f.id}>{f.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="editor-form-actions">
                      <button type="submit" className="btn-primary">Save Theme</button>
                      <button type="button" className="btn-secondary" onClick={() => setEditingTheme(null)}>Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {editingMaterial && (
              <div className="product-editor-overlay">
                <div className="product-editor-card">
                  <div className="editor-card-header">
                    <h3>{isNewMaterial ? 'Add PBR Material' : 'Edit PBR Material'}</h3>
                    <button type="button" className="editor-close" onClick={() => setEditingMaterial(null)}>✕</button>
                  </div>
                  <form onSubmit={handleSaveMaterial} className="editor-form">
                    <div className="form-row">
                      <div className="form-group flex-2">
                        <label className="form-label">Material Name *</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingMaterial.name}
                          onChange={(e) => setEditingMaterial({ ...editingMaterial, name: e.target.value })}
                        />
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Category</label>
                        <select
                          className="form-select"
                          value={editingMaterial.category}
                          onChange={(e) => setEditingMaterial({ ...editingMaterial, category: e.target.value })}
                        >
                          {MATERIAL_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group flex-1">
                        <label className="form-label">Roughness (0–1)</label>
                        <input
                          type="number"
                          step="0.02"
                          min="0"
                          max="1"
                          className="form-input"
                          value={editingMaterial.roughness}
                          onChange={(e) => setEditingMaterial({ ...editingMaterial, roughness: e.target.value })}
                        />
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Metalness (0–1)</label>
                        <input
                          type="number"
                          step="0.02"
                          min="0"
                          max="1"
                          className="form-input"
                          value={editingMaterial.metalness ?? 0}
                          onChange={(e) => setEditingMaterial({ ...editingMaterial, metalness: e.target.value })}
                        />
                      </div>
                      <div className="form-group flex-1">
                        <label className="form-label">Price / Sq Ft (₹)</label>
                        <input
                          type="number"
                          step="10"
                          min="0"
                          className="form-input"
                          value={editingMaterial.pricePerSqFt || 0}
                          onChange={(e) => setEditingMaterial({ ...editingMaterial, pricePerSqFt: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Preview Swatch Colour</label>
                      <input
                        type="color"
                        className="color-input-native"
                        value={editingMaterial.previewColor || '#e8e2d7'}
                        onChange={(e) => setEditingMaterial({ ...editingMaterial, previewColor: e.target.value })}
                      />
                    </div>
                    <div className="editor-form-actions">
                      <button type="submit" className="btn-primary">Save Material</button>
                      <button type="button" className="btn-secondary" onClick={() => setEditingMaterial(null)}>Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
