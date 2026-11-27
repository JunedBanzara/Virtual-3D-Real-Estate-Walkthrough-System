import React from 'react';
import { SUPPORTED_UNITS, formatINR } from '../utils/units';

export default function TopToolbar({
  projectName,
  onUpdateProjectName,
  currentUnit,
  onChangeUnit,
  viewMode,
  onChangeViewMode,
  rooms = [],
  selectedRoomId,
  onSelectRoom,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  showCeiling,
  onToggleCeiling,
  liveGrandTotal = 0,
  stagedCount = 0,
  onSaveProject,
  onOpenQuotation,
  onOpenAdminModal
}) {
  return (
    <header className="app-header">
      {/* Brand & Project Title */}
      <div className="header-brand">
        <div className="brand-icon" title="ArchStudio 3D">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 10l9-7 9 7v11a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
          </svg>
        </div>
        <div className="brand-text-block">
          <div className="brand-title-row">
            <span className="brand-title">ArchStudio 3D</span>
            <span className="brand-badge-v2">Residential</span>
          </div>
          <input
            type="text"
            className="project-name-input"
            value={projectName || 'Modern Indian 1BHK Residence'}
            onChange={(e) => onUpdateProjectName(e.target.value)}
            title="Click to rename project"
          />
        </div>
      </div>

      {/* Center Architectural Controls */}
      <div className="header-center-tools">
        {/* Undo / Redo */}
        <div className="undo-redo-group">
          <button
            type="button"
            className="toolbar-icon-btn"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo (Ctrl+Z)"
          >
            ↶ Undo
          </button>
          <button
            type="button"
            className="toolbar-icon-btn"
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo (Ctrl+Y)"
          >
            ↷ Redo
          </button>
        </div>

        <div className="toolbar-divider-v" />

        {/* View Selector */}
        <div className="view-selector-group">
          {[
            { id: 'exterior', label: 'Exterior' },
            { id: 'interior', label: 'Interior' },
            { id: 'floorplan', label: 'Floor Plan' },
            { id: 'birdeye', label: "Bird's-Eye" },
            { id: 'walkthrough', label: 'Walkthrough' }
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              className={`view-pill-btn ${viewMode === v.id ? 'active' : ''}`}
              onClick={() => onChangeViewMode(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="toolbar-divider-v" />

        {/* Room Selector */}
        <div className="room-selector-wrap">
          <span className="tool-label">Room:</span>
          <select
            className="header-room-select"
            value={selectedRoomId || ''}
            onChange={(e) => onSelectRoom(e.target.value)}
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        {/* Ceiling Cutaway Toggle (relevant in Interior / Bird's-Eye) */}
        {(viewMode === 'interior' || viewMode === 'birdeye') && (
          <button
            type="button"
            className={`toolbar-btn ceiling-btn ${showCeiling ? 'active' : ''}`}
            onClick={onToggleCeiling}
            title="Toggle False Ceiling Cutaway"
          >
            <span>{showCeiling ? 'Ceiling: On' : 'Ceiling: Cutaway'}</span>
          </button>
        )}

        {/* Units */}
        <div className="unit-selector-pill-group">
          {SUPPORTED_UNITS.map((u) => (
            <button
              key={u}
              type="button"
              className={`unit-pill ${currentUnit === u ? 'active' : ''}`}
              onClick={() => onChangeUnit(u)}
              title={`Display unit: ${u.toUpperCase()}`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Right Actions */}
      <div className="header-meta">
        <button
          type="button"
          className="btn-action-top save"
          onClick={onSaveProject}
          title="Save project locally"
        >
          <span>💾</span>
          <span>Save</span>
        </button>

        <button
          type="button"
          className="btn-action-top quote"
          onClick={onOpenQuotation}
          title="Open Live Quotation & Cost Breakdown"
        >
          <span>📄</span>
          <span>Quotation</span>
          <span className="quote-pill-badge">
            {stagedCount} · {formatINR(liveGrandTotal)}
          </span>
        </button>

        <button
          type="button"
          className="btn-action-top admin"
          onClick={onOpenAdminModal}
          title="Open Architectural Admin Panel"
        >
          <span>⚙️</span>
          <span>Admin</span>
        </button>
      </div>
    </header>
  );
}
