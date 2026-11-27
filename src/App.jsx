import React, { useState, useCallback, useMemo, useEffect } from 'react';
import TopToolbar from './components/TopToolbar';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import Viewer3D from './components/Viewer3D';
import FloorPlanView from './components/FloorPlanView';
import AdminCatalogModal from './components/AdminCatalogModal';
import QuotationDrawerModal from './components/QuotationDrawerModal';
import EstimatePrintModal from './components/EstimatePrintModal';
import { createDefault1BHKProject } from './data/defaultHome';
import {
  loadCatalogFromStorage,
  saveCatalogToStorage,
  resetCatalogToDefaults,
  isDisallowedCatalogItem
} from './data/furnitureCatalog';
import {
  loadRoomCatalogFromStorage,
  saveRoomCatalogToStorage,
  resetRoomCatalogToDefaults,
  isDisallowedRoomType
} from './data/roomCatalog';
import {
  loadThemesFromStorage,
  saveThemesToStorage,
  resetThemesToDefaults
} from './data/themes';
import {
  loadMaterialsFromStorage,
  saveMaterialsToStorage,
  resetMaterialsToDefaults
} from './materials/pbrMaterialLibrary';
import {
  getRoomBounds,
  computeSnappedRoomPlacement,
  ensureConnectingDoorsForRoom
} from './geometry/roomLayoutSolver';
import { applyThemeToRoom } from './utils/themeApplier';
import { calculateQuotation } from './utils/quotationEngine';
import './styles/app.css';

const PROJECT_STORAGE_KEY = 'archstudio_active_project_v4';

function sanitizeProject(proj) {
  if (!proj || !Array.isArray(proj.rooms)) return null;
  const cleanRooms = proj.rooms.filter((r) => !isDisallowedRoomType(r));
  if (cleanRooms.length === 0) return null;
  const validIds = new Set(cleanRooms.map((r) => r.id));
  const cleanFurniture = (proj.stagedFurniture || []).filter(
    (f) => !isDisallowedCatalogItem(f) && (!f.roomId || validIds.has(f.roomId))
  );
  return {
    ...proj,
    rooms: cleanRooms,
    stagedFurniture: cleanFurniture
  };
}

function loadInitialProject(catalog) {
  try {
    const saved = localStorage.getItem(PROJECT_STORAGE_KEY);
    if (saved) {
      const parsed = sanitizeProject(JSON.parse(saved));
      if (parsed) return parsed;
    }
  } catch (err) {
    console.warn('Could not load saved project:', err);
  }
  return createDefault1BHKProject(catalog);
}

export default function App() {
  const [catalog, setCatalog] = useState(loadCatalogFromStorage);
  const [roomCatalog, setRoomCatalog] = useState(loadRoomCatalogFromStorage);
  const [themes, setThemes] = useState(loadThemesFromStorage);
  const [materials, setMaterials] = useState(loadMaterialsFromStorage);

  const [project, setProjectRaw] = useState(() => loadInitialProject(loadCatalogFromStorage()));
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const [currentUnit, setCurrentUnit] = useState(project.unit || 'ft');
  const [viewMode, setViewMode] = useState('exterior'); // 'exterior' | 'interior' | 'floorplan' | 'birdeye' | 'walkthrough'
  const [showCeiling, setShowCeiling] = useState(true);

  const [selectedRoomId, setSelectedRoomId] = useState(project.rooms?.[0]?.id || null);
  const [selectedWall, setSelectedWall] = useState(null);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState(null);

  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isQuotationOpen, setIsQuotationOpen] = useState(false);
  const [isEstimateModalOpen, setIsEstimateModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  // History-aware project updater
  const setProject = useCallback((updater) => {
    setProjectRaw((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (!next || next === prev) return prev;
      setUndoStack((u) => [...u.slice(-24), prev]);
      setRedoStack([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((u) => {
      if (u.length === 0) return u;
      const previous = u[u.length - 1];
      setProjectRaw((curr) => {
        setRedoStack((r) => [...r, curr]);
        return previous;
      });
      return u.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setProjectRaw((curr) => {
        setUndoStack((u) => [...u, curr]);
        return next;
      });
      return r.slice(0, -1);
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  // Admin Store Sync Helpers
  const handleUpdateCatalog = useCallback((updater) => {
    setCatalog((prev) => {
      const updated = (typeof updater === 'function' ? updater(prev) : updater).filter(
        (item) => !isDisallowedCatalogItem(item)
      );
      saveCatalogToStorage(updated);
      return updated;
    });
  }, []);

  const handleResetCatalog = useCallback(() => {
    setCatalog(resetCatalogToDefaults());
    showToast('Furniture catalogue restored to defaults.');
  }, [showToast]);

  const handleUpdateRoomCatalog = useCallback((updater) => {
    setRoomCatalog((prev) => {
      const updated = (typeof updater === 'function' ? updater(prev) : updater).filter(
        (r) => !isDisallowedRoomType(r)
      );
      saveRoomCatalogToStorage(updated);
      return updated;
    });
  }, []);

  const handleResetRoomCatalog = useCallback(() => {
    setRoomCatalog(resetRoomCatalogToDefaults());
    showToast('Room catalogue restored to defaults.');
  }, [showToast]);

  const handleUpdateThemes = useCallback((updater) => {
    setThemes((prev) => {
      const updated = typeof updater === 'function' ? updater(prev) : updater;
      saveThemesToStorage(updated);
      return updated;
    });
  }, []);

  const handleResetThemes = useCallback(() => {
    setThemes(resetThemesToDefaults());
    showToast('Interior themes restored to defaults.');
  }, [showToast]);

  const handleUpdateMaterials = useCallback((updater) => {
    setMaterials((prev) => {
      const updated = typeof updater === 'function' ? updater(prev) : updater;
      saveMaterialsToStorage(updated);
      return updated;
    });
  }, []);

  const handleResetMaterials = useCallback(() => {
    setMaterials(resetMaterialsToDefaults());
    showToast('PBR materials restored to defaults.');
  }, [showToast]);

  // Unit change
  const handleChangeUnit = (newUnit) => {
    setCurrentUnit(newUnit);
    setProject((prev) => ({ ...prev, unit: newUnit }));
  };

  // Staged Furniture updates
  const handleUpdateStagedItems = useCallback(
    (updater) => {
      setProject((prev) => {
        const currentItems = prev.stagedFurniture || [];
        const updated = typeof updater === 'function' ? updater(currentItems) : updater;
        return { ...prev, stagedFurniture: updated };
      });
    },
    [setProject]
  );

  // Add furniture item
  const handleAddFurnitureToScene = useCallback(
    (productId, customPos = null, targetRoomId = null) => {
      const product = catalog.find((c) => c.id === productId);
      if (!product || isDisallowedCatalogItem(product)) return;

      const roomId = targetRoomId || selectedRoomId || project.rooms?.[0]?.id;
      const targetRoom = project.rooms?.find((r) => r.id === roomId) || project.rooms?.[0];
      const posX = customPos ? customPos.x : targetRoom?.position?.x || 0;
      const posZ = customPos ? customPos.z : targetRoom?.position?.z || 0;

      const instanceId = 'furn_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      const newStagedItem = {
        instanceId,
        productId: product.id,
        roomId: targetRoom?.id || null,
        name: product.name,
        category: product.category,
        price: product.price,
        unit: product.unit || 'piece',
        position: { x: posX, y: 0, z: posZ },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 }
      };

      setProject((prev) => ({
        ...prev,
        stagedFurniture: [...(prev.stagedFurniture || []), newStagedItem]
      }));
      setSelectedFurnitureId(instanceId);
      setSelectedWall(null);
      showToast(`Added "${product.name}" to ${targetRoom?.name || 'room'}.`);
    },
    [catalog, project.rooms, selectedRoomId, setProject, showToast]
  );

  // Helper to construct a new room object from template
  const buildRoomFromTemplate = useCallback(
    (template, position) => {
      const newId = 'room_' + Date.now() + '_' + Math.random().toString(36).slice(2, 4);
      const existingCount = (project.rooms || []).filter((r) => r.type === template.id).length;
      const roomName = existingCount > 0 ? `${template.name} ${existingCount + 1}` : template.name;

      return {
        id: newId,
        name: roomName,
        type: template.id,
        themeId: 'modern_contemporary',
        width: template.defaultWidth || 4.0,
        length: template.defaultLength || 3.6,
        wallHeight: template.defaultHeight || 3.2,
        wallThickness: 0.18,
        position,
        rotation: 0,
        flooring: template.defaultFlooring || 'italian_marble',
        doors: [],
        windows: [
          {
            id: 'win_' + Date.now(),
            wall: 'north',
            width: Math.min(1.8, (template.defaultWidth || 4.0) * 0.45),
            height: 1.35,
            sillHeight: 0.8,
            position: 0
          }
        ],
        wallFinishes: {
          north: { color: '#f5f2eb', material: 'matte' },
          south: { color: '#f5f2eb', material: 'matte' },
          east: { color: '#f5f2eb', material: 'matte' },
          west: { color: '#f5f2eb', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: template.defaultCeilingStyle || 'tray',
          dropHeight: 0.22,
          color: '#faf8f5',
          material: 'gypsum',
          coveLights: true,
          coveLightColor: '#ffebc2',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        }
      };
    },
    [project.rooms]
  );

  // Find a clean non-overlapping adjacent placement around active/existing rooms
  const findBestAdjacentSpot = useCallback(
    (template, rooms) => {
      const anchor = rooms.find((r) => r.id === selectedRoomId) || rooms[0];
      if (!anchor) return { x: 0, z: 0 };
      const ab = getRoomBounds(anchor);
      const w = template.defaultWidth || 4.0;
      const l = template.defaultLength || 3.6;

      const candidates = [
        { x: ab.maxX + w / 2, z: ab.cz },
        { x: ab.minX - w / 2, z: ab.cz },
        { x: ab.cx, z: ab.minZ - l / 2 },
        { x: ab.cx, z: ab.maxZ + l / 2 }
      ];

      // Also check around all rooms if anchor sides are occupied
      rooms.forEach((r) => {
        const rb = getRoomBounds(r);
        candidates.push(
          { x: rb.maxX + w / 2, z: rb.cz },
          { x: rb.minX - w / 2, z: rb.cz },
          { x: rb.cx, z: rb.minZ - l / 2 },
          { x: rb.cx, z: rb.maxZ + l / 2 }
        );
      });

      for (const c of candidates) {
        const check = computeSnappedRoomPlacement(
          { id: '__test__', width: w, length: l, rotation: 0 },
          c.x,
          c.z,
          rooms,
          null
        );
        if (check.isValid) return check.position;
      }

      const maxX = rooms.reduce((m, r) => Math.max(m, getRoomBounds(r).maxX), 0);
      return { x: maxX + w / 2, z: 0 };
    },
    [selectedRoomId]
  );

  const handleAddRoomAtPosition = useCallback(
    (template, dropPos = null) => {
      if (!template || isDisallowedRoomType(template)) return;
      const currentRooms = project.rooms || [];
      let finalPos = dropPos;

      if (finalPos) {
        const snap = computeSnappedRoomPlacement(
          {
            id: '__drop__',
            width: template.defaultWidth || 4.0,
            length: template.defaultLength || 3.6,
            rotation: 0
          },
          finalPos.x,
          finalPos.z,
          currentRooms,
          null
        );
        finalPos = snap.isValid ? snap.position : findBestAdjacentSpot(template, currentRooms);
      } else {
        finalPos = findBestAdjacentSpot(template, currentRooms);
      }

      const newRoom = buildRoomFromTemplate(template, finalPos);
      const updatedRooms = ensureConnectingDoorsForRoom([...currentRooms, newRoom], newRoom.id);

      setProject((prev) => ({ ...prev, rooms: updatedRooms }));
      setSelectedRoomId(newRoom.id);
      showToast(`Added "${newRoom.name}" and connected adjoining doors.`);
    },
    [project.rooms, findBestAdjacentSpot, buildRoomFromTemplate, setProject, showToast]
  );

  const handleMoveRoom = useCallback(
    (roomId, newPos) => {
      setProject((prev) => {
        const moved = prev.rooms.map((r) => (r.id === roomId ? { ...r, position: newPos } : r));
        const connected = ensureConnectingDoorsForRoom(moved, roomId);
        return { ...prev, rooms: connected };
      });
      showToast('Room repositioned & wall connections updated.');
    },
    [setProject, showToast]
  );

  const handleRotateRoom = useCallback(
    (roomId) => {
      setProject((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === roomId ? { ...r, rotation: ((r.rotation || 0) + 90) % 360 } : r
        )
      }));
    },
    [setProject]
  );

  const handleDeleteRoom = useCallback(
    (roomId) => {
      const currentRooms = project.rooms || [];
      if (currentRooms.length <= 1) {
        showToast('A residence must keep at least one room.');
        return;
      }
      const target = currentRooms.find((r) => r.id === roomId);
      const remaining = currentRooms
        .filter((r) => r.id !== roomId)
        .map((r) => ({
          ...r,
          doors: (r.doors || []).filter((d) => d.connectedTo !== roomId)
        }));
      setProject((prev) => ({
        ...prev,
        rooms: remaining,
        stagedFurniture: (prev.stagedFurniture || []).filter((f) => f.roomId !== roomId)
      }));
      if (selectedRoomId === roomId && remaining[0]) {
        setSelectedRoomId(remaining[0].id);
      }
      setSelectedFurnitureId(null);
      setSelectedWall(null);
      showToast(`Deleted "${target?.name || 'Room'}".`);
    },
    [project.rooms, selectedRoomId, setProject, showToast]
  );

  const handleToggleDoorOpen = useCallback(
    (roomId, doorId) => {
      setProject((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === roomId
            ? {
                ...r,
                doors: (r.doors || []).map((d) =>
                  d.id === doorId ? { ...d, open: d.open === false ? true : false } : d
                )
              }
            : r
        )
      }));
    },
    [setProject]
  );

  const handleApplyTheme = useCallback(
    (roomId, theme) => {
      const targetId = roomId || selectedRoomId || project.rooms?.[0]?.id;
      if (!targetId || !theme) return;
      setProject((prev) => applyThemeToRoom(prev, targetId, theme, catalog));
      const rName = project.rooms?.find((r) => r.id === targetId)?.name || 'Room';
      showToast(`Applied "${theme.name}" theme to ${rName}.`);
    },
    [selectedRoomId, project.rooms, catalog, setProject, showToast]
  );

  const handleSaveProject = useCallback(() => {
    try {
      localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(project));
      showToast(`Project "${project.name}" saved.`);
    } catch (err) {
      console.error('Save failed:', err);
      showToast('Error saving project.');
    }
  }, [project, showToast]);

  const handleResetToDefault1BHK = useCallback(() => {
    if (window.confirm('Restore the default spacious 1BHK residence? Unsaved layout changes will be replaced.')) {
      const fresh = createDefault1BHKProject(catalog);
      setProject(fresh);
      setSelectedRoomId(fresh.rooms[0]?.id || null);
      setSelectedFurnitureId(null);
      setSelectedWall(null);
      showToast('Restored Spacious 1BHK Residence.');
    }
  }, [catalog, setProject, showToast]);

  const handleExportProjectJSON = useCallback(() => {
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(project, null, 2));
      const a = document.createElement('a');
      a.setAttribute('href', dataStr);
      a.setAttribute('download', `${(project.name || 'residence').toLowerCase().replace(/\s+/g, '_')}_3d.json`);
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Project exported as JSON.');
    } catch (err) {
      console.error('Export failed:', err);
    }
  }, [project, showToast]);

  const handleImportProjectJSON = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = sanitizeProject(JSON.parse(event.target.result));
          if (!parsed) {
            alert('Invalid project file.');
            return;
          }
          setProject(parsed);
          setSelectedRoomId(parsed.rooms[0]?.id || null);
          setSelectedFurnitureId(null);
          setSelectedWall(null);
          showToast(`Imported "${parsed.name || 'Project'}".`);
        } catch (err) {
          alert('Could not parse JSON: ' + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    },
    [setProject, showToast]
  );

  // Live quote summary for Top Nav pill
  const liveQuote = useMemo(
    () =>
      calculateQuotation({
        stagedItems: project.stagedFurniture || [],
        rooms: project.rooms || [],
        materials,
        includeInstallation: false,
        includeTax: true
      }),
    [project.stagedFurniture, project.rooms, materials]
  );

  return (
    <div className="app-container">
      <TopToolbar
        projectName={project.name}
        onUpdateProjectName={(name) => setProject((prev) => ({ ...prev, name }))}
        currentUnit={currentUnit}
        onChangeUnit={handleChangeUnit}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        rooms={project.rooms || []}
        selectedRoomId={selectedRoomId}
        onSelectRoom={(id) => {
          setSelectedRoomId(id);
          setSelectedFurnitureId(null);
        }}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        showCeiling={showCeiling}
        onToggleCeiling={() => setShowCeiling((prev) => !prev)}
        liveGrandTotal={liveQuote.grandTotal}
        stagedCount={(project.stagedFurniture || []).length}
        onSaveProject={handleSaveProject}
        onOpenQuotation={() => setIsQuotationOpen(true)}
        onOpenAdminModal={() => setIsAdminModalOpen(true)}
      />

      <main className="workspace-layout">
        {/* LEFT PANEL – HOME STRUCTURE */}
        <aside className="sidebar-pane">
          <LeftSidebar
            project={project}
            onUpdateProject={setProject}
            currentUnit={currentUnit}
            roomCatalog={roomCatalog}
            selectedRoomId={selectedRoomId}
            onSelectRoom={(id) => {
              setSelectedRoomId(id);
              setSelectedFurnitureId(null);
            }}
            onAddRoomAdjacent={(tpl) => handleAddRoomAtPosition(tpl, null)}
            onDeleteRoom={handleDeleteRoom}
            onToggleDoorOpen={handleToggleDoorOpen}
            onOpenFloorPlan={() => setViewMode('floorplan')}
            onResetToDefault1BHK={handleResetToDefault1BHK}
            onExportProjectJSON={handleExportProjectJSON}
            onImportProjectJSON={handleImportProjectJSON}
          />
        </aside>

        {/* CENTER PANEL – 3D VIEWPORT OR 2D FLOOR PLAN */}
        <section className="viewport-pane">
          {viewMode === 'floorplan' ? (
            <FloorPlanView
              project={project}
              currentUnit={currentUnit}
              selectedRoomId={selectedRoomId}
              onSelectRoom={(id) => {
                setSelectedRoomId(id);
                setSelectedFurnitureId(null);
              }}
              onMoveRoom={handleMoveRoom}
              onDropNewRoom={handleAddRoomAtPosition}
              onRotateRoom={handleRotateRoom}
              onDeleteRoom={handleDeleteRoom}
              onToggleDoorOpen={handleToggleDoorOpen}
              onSwitchTo3D={(mode) => setViewMode(mode || 'birdeye')}
            />
          ) : (
            <Viewer3D
              project={project}
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              showCeiling={showCeiling}
              selectedRoomId={selectedRoomId}
              onSelectRoom={setSelectedRoomId}
              selectedWall={selectedWall}
              onSelectWall={setSelectedWall}
              selectedFurnitureId={selectedFurnitureId}
              onSelectFurniture={setSelectedFurnitureId}
              stagedItems={project.stagedFurniture || []}
              onUpdateStagedItems={handleUpdateStagedItems}
              onAddFurnitureToScene={handleAddFurnitureToScene}
              onDropNewRoomOnFloor={handleAddRoomAtPosition}
              catalog={catalog}
            />
          )}
        </section>

        {/* RIGHT PANEL – CONTEXTUAL EDITOR */}
        <aside className="sidebar-pane right-pane">
          <RightSidebar
            project={project}
            onUpdateProject={setProject}
            currentUnit={currentUnit}
            selectedRoomId={selectedRoomId}
            stagedItems={project.stagedFurniture || []}
            onUpdateStagedItems={handleUpdateStagedItems}
            selectedFurnitureId={selectedFurnitureId}
            onSelectFurniture={setSelectedFurnitureId}
            selectedWall={selectedWall}
            onSelectWall={setSelectedWall}
            catalog={catalog}
            themes={themes}
            materials={materials}
            onApplyThemeToRoom={handleApplyTheme}
            onAddFurnitureToScene={handleAddFurnitureToScene}
            onShowToast={showToast}
          />
        </aside>
      </main>

      {/* Quotation Drawer Modal */}
      <QuotationDrawerModal
        isOpen={isQuotationOpen}
        onClose={() => setIsQuotationOpen(false)}
        project={project}
        stagedItems={project.stagedFurniture || []}
        onUpdateStagedItems={handleUpdateStagedItems}
        selectedFurnitureId={selectedFurnitureId}
        onSelectFurniture={setSelectedFurnitureId}
        catalog={catalog}
        materials={materials}
        onOpenPrintModal={() => setIsEstimateModalOpen(true)}
      />

      {/* Admin CMS Modal */}
      <AdminCatalogModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        currentUnit={currentUnit}
        catalog={catalog}
        onUpdateCatalog={handleUpdateCatalog}
        onResetCatalog={handleResetCatalog}
        roomCatalog={roomCatalog}
        onUpdateRoomCatalog={handleUpdateRoomCatalog}
        onResetRoomCatalog={handleResetRoomCatalog}
        themes={themes}
        onUpdateThemes={handleUpdateThemes}
        onResetThemes={handleResetThemes}
        materials={materials}
        onUpdateMaterials={handleUpdateMaterials}
        onResetMaterials={handleResetMaterials}
      />

      {/* Printable Quotation Sheet */}
      <EstimatePrintModal
        isOpen={isEstimateModalOpen}
        onClose={() => setIsEstimateModalOpen(false)}
        project={project}
        stagedItems={project.stagedFurniture || []}
        materials={materials}
      />

      {toastMessage && (
        <div className="toast-notification">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
