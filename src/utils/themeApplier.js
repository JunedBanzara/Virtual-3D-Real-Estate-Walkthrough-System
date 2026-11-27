/**
 * Theme Applier Utility
 * Applies a selected interior design theme to a single room independently
 * without altering other rooms or duplicating furniture in the quotation.
 */
import { findContainingRoom } from './quotationEngine.js';
import { getRoomBounds } from '../geometry/roomLayoutSolver.js';

/**
 * Applies a theme preset to a single target room and returns updated { rooms, stagedFurniture }.
 */
export function applyThemeToRoom(project, roomId, theme, catalog = []) {
  if (!project || !roomId || !theme) return project;
  const targetRoom = (project.rooms || []).find((r) => r.id === roomId);
  if (!targetRoom) return project;

  const preset =
    theme.roomPresets?.[targetRoom.type] ||
    theme.roomPresets?.custom ||
    Object.values(theme.roomPresets || {})[0];
  if (!preset) return project;

  // 1. Update ONLY the target room's flooring, wallFinishes, falseCeiling, and themeId
  const updatedRooms = project.rooms.map((r) => {
    if (r.id !== roomId) return r;
    return {
      ...r,
      themeId: theme.id,
      flooring: preset.flooring || r.flooring,
      wallFinishes: JSON.parse(JSON.stringify(preset.wallFinishes || r.wallFinishes)),
      falseCeiling: {
        ...(r.falseCeiling || {}),
        ...(preset.falseCeiling || {}),
        material: 'gypsum'
      }
    };
  });

  // 2. Remove existing furniture belonging to targetRoom ONLY (prevent duplicates in quotation!)
  const preservedFurniture = (project.stagedFurniture || []).filter((item) => {
    if (item.roomId) return item.roomId !== roomId;
    const owner = findContainingRoom(item.position, project.rooms);
    return owner?.id !== roomId;
  });

  // 3. Generate new theme-aligned furniture inside targetRoom bounds
  const bounds = getRoomBounds(targetRoom);
  const usableW = Math.max(1.5, bounds.W - bounds.T * 2 - 0.35);
  const usableL = Math.max(1.5, bounds.L - bounds.T * 2 - 0.35);
  const themeOverrides = theme.materials ? { ...theme.materials } : undefined;

  const generatedFurniture = [];
  (preset.furniture || []).forEach((spec, idx) => {
    if (!spec?.productId || spec.productId === 'curtains' || spec.productId.includes('bath')) return;
    const catItem = catalog.find((c) => c.id === spec.productId && c.enabled !== false);
    if (!catItem) return;

    const worldX = bounds.cx + (spec.rx || 0) * usableW;
    const worldZ = bounds.cz + (spec.rz || 0) * usableL;

    generatedFurniture.push({
      instanceId: `furn_thm_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      productId: catItem.id,
      roomId: targetRoom.id,
      name: catItem.name,
      category: catItem.category,
      price: Number(catItem.price) || 0,
      unit: catItem.unit || 'piece',
      position: {
        x: Number(worldX.toFixed(3)),
        y: Number(spec.y) || 0,
        z: Number(worldZ.toFixed(3))
      },
      rotation: { x: 0, y: Number(spec.rotY) || 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      ...(themeOverrides ? { materialOverrides: { ...themeOverrides } } : {})
    });
  });

  return {
    ...project,
    rooms: updatedRooms,
    stagedFurniture: [...preservedFurniture, ...generatedFurniture]
  };
}
