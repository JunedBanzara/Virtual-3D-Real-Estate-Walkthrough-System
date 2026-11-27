import * as THREE from 'three';
import { getPBRTextureSet, cloneTextureSetWithRepeat } from '../geometry/textureGenerator.js';

/**
 * Comprehensive 6-Category PBR Material Catalogue
 * Matches architectural interior visualization standards (V-Ray / Cycles style).
 */

export const MATERIAL_CATEGORIES = [
  { id: 'flooring', name: 'A. Flooring', icon: '🪵' },
  { id: 'wall', name: 'B. Wall Finishes', icon: '🧱' },
  { id: 'wood', name: 'C. Wood Finishes', icon: '🌳' },
  { id: 'countertop', name: 'D. Countertops', icon: '🪨' },
  { id: 'fabric', name: 'E. Fabric & Upholstery', icon: '🛋️' },
  { id: 'metal_glass', name: 'F. Metal & Glass', icon: '✨' }
];

export const FLOORING_MATERIALS = [
  { id: 'italian_marble', name: 'Italian Marble', category: 'flooring', roughness: 0.14, metalness: 0.04, clearcoat: 0.55, clearcoatRoughness: 0.1, previewColor: '#f5f0e8', description: 'Warm ivory Italian marble with golden-taupe veining' },
  { id: 'white_carrara_marble', name: 'White Carrara Marble', category: 'flooring', roughness: 0.15, metalness: 0.04, clearcoat: 0.5, clearcoatRoughness: 0.12, previewColor: '#f4f6f8', description: 'Classic Italian Carrara marble with feathery grey veins' },
  { id: 'statuario_marble', name: 'Statuario Marble', category: 'flooring', roughness: 0.12, metalness: 0.04, clearcoat: 0.6, clearcoatRoughness: 0.08, previewColor: '#fbfcfd', description: 'Crisp bright white marble with bold charcoal veining' },
  { id: 'beige_marble', name: 'Beige Marble', category: 'flooring', roughness: 0.16, metalness: 0.04, clearcoat: 0.48, clearcoatRoughness: 0.14, previewColor: '#eadbc8', description: 'Warm Botticino-style beige marble slab finish' },
  { id: 'wooden_flooring', name: 'Wooden Flooring', category: 'flooring', roughness: 0.42, metalness: 0.02, clearcoat: 0.15, clearcoatRoughness: 0.35, previewColor: '#b67b48', description: 'Classic warm honey-teak engineered wood planks' },
  { id: 'natural_oak_flooring', name: 'Natural Oak Flooring', category: 'flooring', roughness: 0.46, metalness: 0.02, clearcoat: 0.12, clearcoatRoughness: 0.4, previewColor: '#cfa97e', description: 'Light Scandinavian natural oak wide-plank parquet' },
  { id: 'walnut_wood_flooring', name: 'Walnut Wood Flooring', category: 'flooring', roughness: 0.38, metalness: 0.02, clearcoat: 0.2, clearcoatRoughness: 0.3, previewColor: '#5c3c28', description: 'Rich dark American walnut hardwood flooring' },
  { id: 'grey_vitrified_tiles', name: 'Grey Vitrified Tiles', category: 'flooring', roughness: 0.24, metalness: 0.03, clearcoat: 0.35, clearcoatRoughness: 0.18, previewColor: '#949da8', description: '600x600mm satin matte grey porcelain vitrified tiles' },
  { id: 'beige_vitrified_tiles', name: 'Beige Vitrified Tiles', category: 'flooring', roughness: 0.22, metalness: 0.03, clearcoat: 0.38, clearcoatRoughness: 0.16, previewColor: '#e5dccb', description: 'Warm ivory vitrified porcelain tiles with precision grout' },
  { id: 'concrete_flooring', name: 'Concrete Flooring', category: 'flooring', roughness: 0.56, metalness: 0.04, clearcoat: 0.08, clearcoatRoughness: 0.5, previewColor: '#8d9298', description: 'Troweled architectural microcement & sealed concrete' }
];

export const WALL_FINISH_MATERIALS = [
  {
    id: 'matte',
    name: 'Premium Matte Paint',
    category: 'wall',
    roughness: 0.86,
    metalness: 0.01,
    tintable: true,
    tileMeters: 1.6,
    recipe: { kind: 'matte', baseColor: '#ffffff', baseRoughness: 0.86, normalStrength: 1.0, seed: 201 },
    previewColor: '#f1f5f9',
    description: 'Velvety architectural matte emulsion with fine roller micro-texture'
  },
  {
    id: 'textured',
    name: 'Textured Wall Paint',
    category: 'wall',
    roughness: 0.92,
    metalness: 0.02,
    tintable: true,
    tileMeters: 1.4,
    recipe: { kind: 'stucco', baseColor: '#ffffff', baseRoughness: 0.92, normalStrength: 2.2, seed: 202 },
    previewColor: '#e2dcd3',
    description: 'Fine mineral-sand textured wall finish with tactile relief'
  },
  {
    id: 'venetian_plaster',
    name: 'Venetian Plaster',
    category: 'wall',
    roughness: 0.44,
    metalness: 0.03,
    clearcoat: 0.25,
    clearcoatRoughness: 0.32,
    tintable: true,
    tileMeters: 1.8,
    recipe: { kind: 'plaster', baseColor: '#ffffff', baseRoughness: 0.44, normalStrength: 1.6, seed: 203 },
    previewColor: '#ded7cc',
    description: 'Hand-troweled lime Venetian plaster with soft mineral sheen'
  },
  {
    id: 'concrete',
    name: 'Concrete Texture',
    category: 'wall',
    roughness: 0.72,
    metalness: 0.04,
    tintable: true,
    tileMeters: 2.2,
    recipe: { kind: 'concrete', baseColor: '#c8cdd3', baseRoughness: 0.72, normalStrength: 2.4, seed: 204 },
    previewColor: '#8d959e',
    description: 'Exposed architectural micro-concrete wall texture'
  },
  {
    id: 'wallpaper',
    name: 'Wallpaper',
    category: 'wall',
    roughness: 0.78,
    metalness: 0.02,
    tintable: true,
    tileMeters: 1.0,
    recipe: { kind: 'wallpaper', baseColor: '#f5f2eb', baseRoughness: 0.78, normalStrength: 1.8, seed: 205 },
    previewColor: '#ebe4d6',
    description: 'Subtle woven linen & geometric textured designer wallpaper'
  },
  {
    id: 'stone_cladding',
    name: 'Natural Stone Cladding',
    category: 'wall',
    roughness: 0.86,
    metalness: 0.03,
    tintable: false,
    tileMeters: 1.8,
    recipe: { kind: 'stone_cladding', baseColor: '#9c9489', baseRoughness: 0.86, normalStrength: 3.4, seed: 206 },
    previewColor: '#8a8176',
    description: 'Split-face stacked natural limestone & slate feature wall'
  },
  {
    id: 'panel',
    name: 'Wooden Wall Panels',
    category: 'wall',
    roughness: 0.48,
    metalness: 0.03,
    tintable: false,
    tileMeters: 1.5,
    recipe: { kind: 'wood', baseColor: '#6f4a30', planks: 4, plankCols: 1, plankVariation: 16, baseRoughness: 0.48, normalStrength: 2.2, seed: 207 },
    previewColor: '#6f4a30',
    description: 'Architectural walnut veneer wall paneling with recessed reveals'
  },
  {
    id: 'fluted_wood_panel',
    name: 'Fluted Wooden Panels',
    category: 'wall',
    roughness: 0.46,
    metalness: 0.03,
    tintable: false,
    tileMeters: 1.2,
    recipe: { kind: 'fluted', baseColor: '#b38052', flutes: 22, baseRoughness: 0.46, normalStrength: 3.6, seed: 208 },
    previewColor: '#b38052',
    description: 'Contemporary ribbed teak & oak acoustic fluted wall slats'
  }
];

export const WOOD_FINISH_MATERIALS = [
  { id: 'natural_oak', name: 'Natural Oak', category: 'wood', roughness: 0.48, metalness: 0.02, recipe: { kind: 'wood', baseColor: '#caa375', planks: 1, plankVariation: 12, baseRoughness: 0.48, normalStrength: 1.8, seed: 301 }, previewColor: '#caa375' },
  { id: 'dark_walnut', name: 'Dark Walnut', category: 'wood', roughness: 0.42, metalness: 0.03, recipe: { kind: 'wood', baseColor: '#4c3222', planks: 1, plankVariation: 14, baseRoughness: 0.42, normalStrength: 1.9, seed: 302 }, previewColor: '#4c3222' },
  { id: 'teak', name: 'Teak', category: 'wood', roughness: 0.44, metalness: 0.02, recipe: { kind: 'wood', baseColor: '#9b6434', planks: 1, plankVariation: 14, baseRoughness: 0.44, normalStrength: 1.8, seed: 303 }, previewColor: '#9b6434' },
  { id: 'white_laminate', name: 'White Laminate', category: 'wood', roughness: 0.32, metalness: 0.02, clearcoat: 0.25, clearcoatRoughness: 0.22, recipe: { kind: 'matte', baseColor: '#f3f4f6', baseRoughness: 0.32, normalStrength: 0.5, seed: 304 }, previewColor: '#f3f4f6' },
  { id: 'matte_black_laminate', name: 'Matte Black Laminate', category: 'wood', roughness: 0.52, metalness: 0.04, recipe: { kind: 'matte', baseColor: '#20242a', baseRoughness: 0.52, normalStrength: 0.6, seed: 305 }, previewColor: '#20242a' },
  { id: 'high_gloss_laminate', name: 'High-Gloss Laminate', category: 'wood', roughness: 0.12, metalness: 0.04, clearcoat: 0.85, clearcoatRoughness: 0.08, recipe: { kind: 'matte', baseColor: '#e8eaed', baseRoughness: 0.12, normalStrength: 0.2, seed: 306 }, previewColor: '#e8eaed' },
  { id: 'natural_wood_veneer', name: 'Natural Wood Veneer', category: 'wood', roughness: 0.38, metalness: 0.02, clearcoat: 0.2, clearcoatRoughness: 0.26, recipe: { kind: 'wood', baseColor: '#865a38', planks: 1, plankVariation: 10, baseRoughness: 0.38, normalStrength: 1.6, seed: 307 }, previewColor: '#865a38' }
];

export const COUNTERTOP_MATERIALS = [
  { id: 'black_granite', name: 'Black Granite', category: 'countertop', roughness: 0.14, metalness: 0.06, clearcoat: 0.75, clearcoatRoughness: 0.08, recipe: { kind: 'granite', baseColor: '#1b1d21', baseRoughness: 0.14, normalStrength: 1.0, seed: 401 }, previewColor: '#1b1d21' },
  { id: 'white_quartz', name: 'White Quartz', category: 'countertop', roughness: 0.16, metalness: 0.02, clearcoat: 0.6, clearcoatRoughness: 0.1, recipe: { kind: 'quartz', baseColor: '#f6f7f9', veinColor: '#c9cfd8', baseRoughness: 0.16, normalStrength: 0.7, seed: 402 }, previewColor: '#f6f7f9' },
  { id: 'calacatta_marble', name: 'Calacatta Marble', category: 'countertop', roughness: 0.13, metalness: 0.03, clearcoat: 0.65, clearcoatRoughness: 0.09, recipe: { kind: 'marble', baseColor: '#faf8f5', veinColor: '#9e886e', veinSharpness: 7.5, veinOpacity: 0.82, baseRoughness: 0.13, normalStrength: 1.2, seed: 403 }, previewColor: '#faf8f5' },
  { id: 'grey_quartz', name: 'Grey Quartz', category: 'countertop', roughness: 0.18, metalness: 0.03, clearcoat: 0.5, clearcoatRoughness: 0.12, recipe: { kind: 'quartz', baseColor: '#9ba1a8', veinColor: '#6f767f', baseRoughness: 0.18, normalStrength: 0.8, seed: 404 }, previewColor: '#9ba1a8' },
  { id: 'solid_surface', name: 'Solid Surface Finish', category: 'countertop', roughness: 0.28, metalness: 0.02, clearcoat: 0.28, clearcoatRoughness: 0.2, recipe: { kind: 'matte', baseColor: '#eef0f2', baseRoughness: 0.28, normalStrength: 0.4, seed: 405 }, previewColor: '#eef0f2' }
];

export const FABRIC_MATERIALS = [
  { id: 'beige_linen', name: 'Beige Linen', category: 'fabric', roughness: 0.9, metalness: 0.0, sheen: 0.35, sheenColor: '#f5efe6', sheenRoughness: 0.7, recipe: { kind: 'fabric', baseColor: '#d9cfbe', weaveFreq: 44, weaveContrast: 24, slubMix: 0.35, baseRoughness: 0.9, normalStrength: 2.2, seed: 501 }, previewColor: '#d9cfbe' },
  { id: 'velvet', name: 'Velvet', category: 'fabric', roughness: 0.76, metalness: 0.0, sheen: 0.9, sheenColor: '#cbd5e1', sheenRoughness: 0.4, recipe: { kind: 'fabric', baseColor: '#364b5e', weaveFreq: 64, weaveContrast: 10, slubMix: 0.45, baseRoughness: 0.76, normalStrength: 1.2, seed: 502 }, previewColor: '#364b5e' },
  { id: 'leather', name: 'Leather', category: 'fabric', roughness: 0.44, metalness: 0.04, clearcoat: 0.18, clearcoatRoughness: 0.38, recipe: { kind: 'leather', baseColor: '#7c4322', baseRoughness: 0.44, normalStrength: 2.0, seed: 503 }, previewColor: '#7c4322' },
  { id: 'cotton_fabric', name: 'Cotton Fabric', category: 'fabric', roughness: 0.88, metalness: 0.0, sheen: 0.25, sheenColor: '#f8fafc', sheenRoughness: 0.75, recipe: { kind: 'fabric', baseColor: '#64707d', weaveFreq: 56, weaveContrast: 16, slubMix: 0.2, baseRoughness: 0.88, normalStrength: 1.6, seed: 504 }, previewColor: '#64707d' },
  { id: 'textured_upholstery', name: 'Textured Upholstery', category: 'fabric', roughness: 0.92, metalness: 0.0, sheen: 0.42, sheenColor: '#efeae2', sheenRoughness: 0.65, recipe: { kind: 'fabric', baseColor: '#b9b1a5', weaveFreq: 32, weaveContrast: 32, slubMix: 0.55, baseRoughness: 0.92, normalStrength: 2.8, seed: 505 }, previewColor: '#b9b1a5' }
];

export const METAL_GLASS_MATERIALS = [
  { id: 'brushed_gold', name: 'Brushed Gold', category: 'metal_glass', roughness: 0.26, metalness: 0.92, recipe: { kind: 'brushed_metal', baseColor: '#d4af5a', baseRoughness: 0.26, normalStrength: 1.5, seed: 601 }, previewColor: '#d4af5a' },
  { id: 'chrome', name: 'Chrome', category: 'metal_glass', roughness: 0.08, metalness: 0.98, previewColor: '#e5e9ef' },
  { id: 'matte_black_metal', name: 'Matte Black Metal', category: 'metal_glass', roughness: 0.42, metalness: 0.78, recipe: { kind: 'brushed_metal', baseColor: '#1f2226', baseRoughness: 0.42, normalStrength: 0.9, seed: 603 }, previewColor: '#1f2226' },
  { id: 'stainless_steel', name: 'Stainless Steel', category: 'metal_glass', roughness: 0.24, metalness: 0.92, recipe: { kind: 'brushed_metal', baseColor: '#c5ccd4', baseRoughness: 0.24, normalStrength: 1.4, seed: 604 }, previewColor: '#c5ccd4' },
  { id: 'clear_glass', name: 'Clear Glass', category: 'metal_glass', roughness: 0.04, metalness: 0.0, transmission: 0.9, transparent: true, opacity: 0.32, ior: 1.5, thickness: 0.02, previewColor: '#cfe5f5' },
  { id: 'frosted_glass', name: 'Frosted Glass', category: 'metal_glass', roughness: 0.36, metalness: 0.0, transmission: 0.72, transparent: true, opacity: 0.62, ior: 1.5, thickness: 0.03, recipe: { kind: 'stucco', baseColor: '#e6eef5', baseRoughness: 0.36, normalStrength: 1.1, seed: 606 }, previewColor: '#dce6ef' }
];

export const ALL_PBR_MATERIALS = [
  ...FLOORING_MATERIALS,
  ...WALL_FINISH_MATERIALS,
  ...WOOD_FINISH_MATERIALS,
  ...COUNTERTOP_MATERIALS,
  ...FABRIC_MATERIALS,
  ...METAL_GLASS_MATERIALS
];

const cachedThreeMaterials = new Map();
const materialPreviewCache = new Map();

/**
 * Generates or retrieves a realistic thumbnail preview data URL for any PBR material ID.
 */
export function getMaterialPreviewUrl(materialId, tintHex = null) {
  const key = `${materialId}_${tintHex || 'default'}`;
  if (materialPreviewCache.has(key)) {
    return materialPreviewCache.get(key);
  }

  const def = ALL_PBR_MATERIALS.find((m) => m.id === materialId);
  if (!def) return null;

  if (def.category === 'flooring') {
    const tex = getPBRTextureSet(`floor_${materialId}`, getFloorRecipeForPreview(materialId), 128);
    materialPreviewCache.set(key, tex.previewUrl);
    return tex.previewUrl;
  }

  if (def.recipe) {
    const recipe = tintHex && def.tintable
      ? { ...def.recipe, baseColor: tintHex }
      : def.recipe;
    const tex = getPBRTextureSet(`mat_${key}`, recipe, 128);
    materialPreviewCache.set(key, tex.previewUrl);
    return tex.previewUrl;
  }

  // Fallback gradient swatch for pure chrome / clear glass
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 96, 96);
  if (materialId === 'chrome') {
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.45, '#94a3b8');
    grad.addColorStop(0.55, '#ffffff');
    grad.addColorStop(1, '#64748b');
  } else {
    grad.addColorStop(0, '#dbeafe');
    grad.addColorStop(0.5, '#f0f9ff');
    grad.addColorStop(1, '#bfdbfe');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);
  const url = canvas.toDataURL('image/png');
  materialPreviewCache.set(key, url);
  return url;
}

function getFloorRecipeForPreview(id) {
  const map = {
    italian_marble: { kind: 'marble', baseColor: '#f5f0e8', veinColor: '#b89f82', veinSharpness: 6.5, veinOpacity: 0.72, slabGrid: 2, baseRoughness: 0.14, seed: 101 },
    white_carrara_marble: { kind: 'marble', baseColor: '#f4f6f8', veinColor: '#9aa4b2', veinSharpness: 5.0, veinOpacity: 0.65, slabGrid: 2, baseRoughness: 0.15, seed: 102 },
    statuario_marble: { kind: 'marble', baseColor: '#fbfcfd', veinColor: '#5b6574', veinSharpness: 8.5, veinOpacity: 0.85, slabGrid: 2, baseRoughness: 0.12, seed: 103 },
    beige_marble: { kind: 'marble', baseColor: '#eadbc8', veinColor: '#a68b6c', veinSharpness: 5.5, veinOpacity: 0.62, slabGrid: 2, baseRoughness: 0.16, seed: 104 },
    wooden_flooring: { kind: 'wood', baseColor: '#b67b48', planks: 5, plankCols: 2, plankVariation: 22, baseRoughness: 0.42, seed: 105 },
    natural_oak_flooring: { kind: 'wood', baseColor: '#cfa97e', planks: 5, plankCols: 2, plankVariation: 18, baseRoughness: 0.46, seed: 106 },
    walnut_wood_flooring: { kind: 'wood', baseColor: '#5c3c28', planks: 5, plankCols: 2, plankVariation: 20, baseRoughness: 0.38, seed: 107 },
    grey_vitrified_tiles: { kind: 'tile', baseColor: '#949da8', groutColor: '#525b66', tiles: 2, baseRoughness: 0.24, seed: 108 },
    beige_vitrified_tiles: { kind: 'tile', baseColor: '#e5dccb', groutColor: '#a39988', tiles: 2, baseRoughness: 0.22, seed: 109 },
    concrete_flooring: { kind: 'concrete', baseColor: '#8d9298', baseRoughness: 0.56, seed: 110 }
  };
  return map[id] || map.natural_oak_flooring;
}

/**
 * Creates or returns a cached Three.js PBR material (MeshPhysicalMaterial)
 * for any Wood, Countertop, Fabric, or Metal/Glass finish ID, with optional color override.
 */
export function getPBRMaterial(materialId, colorOverride = null, repeat = [1, 1]) {
  const key = `${materialId}_${colorOverride || 'def'}_${repeat[0]}_${repeat[1]}`;
  if (cachedThreeMaterials.has(key)) {
    return cachedThreeMaterials.get(key);
  }

  const def = ALL_PBR_MATERIALS.find((m) => m.id === materialId);
  if (!def) {
    const fallback = new THREE.MeshStandardMaterial({ color: colorOverride || '#cbd5e1', roughness: 0.6 });
    cachedThreeMaterials.set(key, fallback);
    return fallback;
  }

  let texMaps = null;
  if (def.recipe) {
    const baseSet = getPBRTextureSet(`lib_${materialId}`, def.recipe, 256);
    texMaps = repeat[0] === 1 && repeat[1] === 1
      ? baseSet
      : cloneTextureSetWithRepeat(baseSet, repeat[0], repeat[1]);
  }

  const matOpts = {
    color: new THREE.Color(colorOverride || (texMaps ? '#ffffff' : def.previewColor || '#ffffff')),
    roughness: texMaps?.roughnessMap ? 1.0 : def.roughness,
    metalness: def.metalness ?? 0.0,
    envMapIntensity: def.metalness > 0.5 ? 1.15 : 0.75
  };

  if (texMaps) {
    matOpts.map = texMaps.map;
    matOpts.normalMap = texMaps.normalMap;
    matOpts.normalScale = new THREE.Vector2(0.75, 0.75);
    matOpts.roughnessMap = texMaps.roughnessMap;
    matOpts.aoMap = texMaps.aoMap;
    matOpts.aoMapIntensity = 0.55;
  }

  if (def.clearcoat) {
    matOpts.clearcoat = def.clearcoat;
    matOpts.clearcoatRoughness = def.clearcoatRoughness ?? 0.15;
  }
  if (def.sheen) {
    matOpts.sheen = def.sheen;
    matOpts.sheenColor = new THREE.Color(colorOverride || def.sheenColor || '#ffffff');
    matOpts.sheenRoughness = def.sheenRoughness ?? 0.65;
  }
  if (def.transmission) {
    matOpts.transparent = true;
    matOpts.opacity = def.opacity ?? 0.36;
    matOpts.clearcoat = 1.0;
    matOpts.clearcoatRoughness = 0.06;
    matOpts.envMapIntensity = 1.4;
    matOpts.side = THREE.DoubleSide;
  }

  const mat = new THREE.MeshPhysicalMaterial(matOpts);
  cachedThreeMaterials.set(key, mat);
  return mat;
}

/**
 * Ensures geometry has uv1 copied from uv so aoMap renders properly in Three.js.
 */
export function ensureAOUV(geometry) {
  if (geometry && geometry.attributes?.uv && !geometry.attributes?.uv1) {
    geometry.setAttribute('uv1', geometry.attributes.uv);
  }
  return geometry;
}

const MATERIALS_STORAGE_KEY = 'arch_studio_materials_v1';

export function loadMaterialsFromStorage() {
  const withDefaults = ALL_PBR_MATERIALS.map((m) => ({
    ...m,
    pricePerSqFt: m.pricePerSqFt || (m.category === 'flooring' ? (m.id.includes('marble') ? 320 : m.id.includes('wood') || m.id.includes('oak') || m.id.includes('walnut') ? 260 : 140) : 95)
  }));
  try {
    const saved = localStorage.getItem(MATERIALS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const savedMap = new Map(parsed.map((item) => [item.id, item]));
        const merged = withDefaults.map((def) => {
          const ov = savedMap.get(def.id);
          return ov ? { ...def, ...ov } : def;
        });
        parsed.forEach((item) => {
          if (!withDefaults.some((d) => d.id === item.id) && !String(item.id || '').includes('bath')) {
            merged.push(item);
          }
        });
        return merged;
      }
    }
  } catch (err) {
    console.warn('Could not load materials from storage:', err);
  }
  return withDefaults;
}

export function saveMaterialsToStorage(materials) {
  try {
    localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(materials));
    return true;
  } catch (err) {
    console.error('Failed to save materials:', err);
    return false;
  }
}

export function resetMaterialsToDefaults() {
  try {
    localStorage.removeItem(MATERIALS_STORAGE_KEY);
  } catch {
    // ignore
  }
  return loadMaterialsFromStorage();
}
