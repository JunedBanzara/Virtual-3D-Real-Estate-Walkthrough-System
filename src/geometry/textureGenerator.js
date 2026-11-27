import * as THREE from 'three';

/**
 * Seamless Tileable Procedural PBR Texture Generator
 * Produces synchronized Albedo (sRGB), Normal, Roughness, and Ambient Occlusion maps
 * completely client-side with zero external network dependencies.
 */

const pbrTextureSetCache = new Map();
const previewUrlCache = new Map();

// ---------------------------------------------------------------------------
// 1. DETERMINISTIC PERIODIC NOISE HELPERS (100% SEAMLESS TILING)
// ---------------------------------------------------------------------------

function hash2D(ix, iy, seed = 1337) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

/**
 * Tileable periodic 2D value noise over [0, period)
 */
function periodicNoise(u, v, period, seed = 101) {
  const x = u * period;
  const y = v * period;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smoothstep(x - x0);
  const fy = smoothstep(y - y0);

  const ix0 = ((x0 % period) + period) % period;
  const iy0 = ((y0 % period) + period) % period;
  const ix1 = (ix0 + 1) % period;
  const iy1 = (iy0 + 1) % period;

  const v00 = hash2D(ix0, iy0, seed);
  const v10 = hash2D(ix1, iy0, seed);
  const v01 = hash2D(ix0, iy1, seed);
  const v11 = hash2D(ix1, iy1, seed);

  return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fy);
}

/**
 * Tileable multi-octave FBM noise
 */
function periodicFbm(u, v, basePeriod = 4, octaves = 4, seed = 101) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let period = basePeriod;
  for (let i = 0; i < octaves; i++) {
    sum += amp * periodicNoise(u, v, period, seed + i * 97);
    norm += amp;
    amp *= 0.5;
    period *= 2;
  }
  return sum / norm;
}

function hexToRgb(hex) {
  const clean = (hex || '#ffffff').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, 'f');
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [248, 250, 252];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

// ---------------------------------------------------------------------------
// 2. PIXEL BUFFER -> THREE.JS PBR TEXTURE SET (ALBEDO + NORMAL + ROUGH + AO)
// ---------------------------------------------------------------------------

function buildNormalFromHeight(heightBuf, size, strength = 2.5) {
  const normalData = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const tl = heightBuf[ym * size + xm];
      const tc = heightBuf[ym * size + x];
      const tr = heightBuf[ym * size + xp];
      const ml = heightBuf[y * size + xm];
      const mr = heightBuf[y * size + xp];
      const bl = heightBuf[yp * size + xm];
      const bc = heightBuf[yp * size + x];
      const br = heightBuf[yp * size + xp];

      const dx = (tr + 2 * mr + br - (tl + 2 * ml + bl)) * strength;
      const dy = (bl + 2 * bc + br - (tl + 2 * tc + tr)) * strength;
      const dz = 1.0;

      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const idx = (y * size + x) * 4;
      normalData[idx] = clamp255((-dx * invLen * 0.5 + 0.5) * 255);
      normalData[idx + 1] = clamp255((-dy * invLen * 0.5 + 0.5) * 255);
      normalData[idx + 2] = clamp255((dz * invLen * 0.5 + 0.5) * 255);
      normalData[idx + 3] = 255;
    }
  }
  return normalData;
}

function createCanvasTextureFromRGBA(rgba, size, isColor = false) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const imgData = new ImageData(rgba, size, size);
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return { tex, canvas };
}

function makeScalarTexture(scalarBuf, size) {
  const rgba = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = clamp255(scalarBuf[i] * 255);
    const idx = i * 4;
    rgba[idx] = v;
    rgba[idx + 1] = v;
    rgba[idx + 2] = v;
    rgba[idx + 3] = 255;
  }
  return createCanvasTextureFromRGBA(rgba, size, false).tex;
}

// ---------------------------------------------------------------------------
// 3. MATERIAL SURFACE GENERATORS
// ---------------------------------------------------------------------------

function synthesizePBRMaps(recipe, size = 256) {
  const n = size * size;
  const albedo = new Uint8ClampedArray(n * 4);
  const height = new Float32Array(n);
  const rough = new Float32Array(n);
  const ao = new Float32Array(n);

  const kind = recipe.kind;
  const baseRgb = recipe.baseColor ? hexToRgb(recipe.baseColor) : [235, 232, 226];
  const veinRgb = recipe.veinColor ? hexToRgb(recipe.veinColor) : [140, 145, 150];
  const seed = recipe.seed || 42;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const i = y * size + x;
      const idx = i * 4;

      let r = baseRgb[0];
      let g = baseRgb[1];
      let b = baseRgb[2];
      let h = 0.5;
      let rg = recipe.baseRoughness ?? 0.5;
      let a = 1.0;

      if (kind === 'marble') {
        // Multi-scale domain-warped seamless veining + optional subtle slab joints
        const warpX = periodicFbm(u, v, 3, 4, seed);
        const warpY = periodicFbm(u + 0.37, v + 0.61, 3, 4, seed + 19);
        const detail = periodicFbm(u, v, 8, 3, seed + 53);

        const p1 = Math.abs(Math.sin((u * 2 + v * 1 + warpX * 2.4 + warpY * 1.1) * Math.PI));
        const veinPrimary = Math.pow(1.0 - clamp01(p1), recipe.veinSharpness || 6.5);

        const p2 = Math.abs(Math.sin((u * 3 - v * 2 + warpY * 2.8) * Math.PI));
        const veinSecondary = Math.pow(1.0 - clamp01(p2), (recipe.veinSharpness || 6.5) * 1.4) * 0.55;

        const cloud = (detail - 0.5) * (recipe.cloudContrast || 18);
        const veinStrength = clamp01(veinPrimary * (recipe.veinOpacity || 0.72) + veinSecondary * 0.45);

        r = lerp(baseRgb[0] + cloud, veinRgb[0], veinStrength);
        g = lerp(baseRgb[1] + cloud, veinRgb[1], veinStrength);
        b = lerp(baseRgb[2] + cloud, veinRgb[2], veinStrength);

        // Optional large polished slab micro-grout (for floor marble tiles)
        if (recipe.slabGrid) {
          const tiles = recipe.slabGrid;
          const fu = (u * tiles) % 1;
          const fv = (v * tiles) % 1;
          const edge = Math.min(fu, 1 - fu, fv, 1 - fv);
          if (edge < 0.009) {
            const gMix = 1 - edge / 0.009;
            r = lerp(r, veinRgb[0] * 0.75, gMix * 0.65);
            g = lerp(g, veinRgb[1] * 0.75, gMix * 0.65);
            b = lerp(b, veinRgb[2] * 0.75, gMix * 0.65);
            h -= gMix * 0.22;
            rg = lerp(rg, 0.78, gMix);
            a = lerp(1.0, 0.72, gMix);
          }
        }

        h += (detail - 0.5) * 0.04 - veinStrength * 0.03;
        rg = clamp01(rg + veinStrength * 0.12 + (detail - 0.5) * 0.05);
      } else if (kind === 'wood') {
        const planks = recipe.planks || 1;
        const plankRow = Math.floor(v * planks);
        const fv = (v * planks) % 1;
        const rowShift = (plankRow % 2) * 0.5 + hash2D(plankRow, 7, seed) * 0.35;
        const su = (u + rowShift) % 1;
        const plankCols = recipe.plankCols || 1;
        const fu = (su * plankCols) % 1;
        const plankId = plankRow * 13 + Math.floor(su * plankCols);

        const toneVar = (hash2D(plankId, 3, seed) - 0.5) * (recipe.plankVariation || 24);
        const grainWarp = periodicFbm(u * 1.0, v * 4.0, 4, 3, seed + plankId);
        const fineGrain = periodicFbm(u * 2.0, v * 16.0, 8, 2, seed + 211);
        const ring = Math.sin((fv * 10 + grainWarp * 3.8 + u * 2) * Math.PI * 2) * 0.5 + 0.5;
        const pore = Math.pow(fineGrain, 2.2);

        r = baseRgb[0] + toneVar + (ring - 0.5) * 22 - pore * 24;
        g = baseRgb[1] + toneVar * 0.8 + (ring - 0.5) * 16 - pore * 18;
        b = baseRgb[2] + toneVar * 0.6 + (ring - 0.5) * 11 - pore * 13;

        h = 0.52 + (ring - 0.5) * 0.08 - pore * 0.1;
        rg = clamp01((recipe.baseRoughness ?? 0.45) + pore * 0.18 + (ring - 0.5) * 0.06);

        if (planks > 1) {
          const edgeV = Math.min(fv, 1 - fv);
          const edgeU = plankCols > 1 ? Math.min(fu, 1 - fu) : 1;
          const grooveV = edgeV < 0.025 ? 1 - edgeV / 0.025 : 0;
          const grooveU = edgeU < 0.012 ? 1 - edgeU / 0.012 : 0;
          const groove = Math.max(grooveV, grooveU);
          if (groove > 0) {
            r *= lerp(1.0, 0.38, groove);
            g *= lerp(1.0, 0.36, groove);
            b *= lerp(1.0, 0.34, groove);
            h -= groove * 0.35;
            rg = lerp(rg, 0.88, groove);
            a = lerp(1.0, 0.45, groove);
          }
        }
      } else if (kind === 'tile') {
        const tiles = recipe.tiles || 4;
        const fu = (u * tiles) % 1;
        const fv = (v * tiles) % 1;
        const tileId = Math.floor(u * tiles) * 17 + Math.floor(v * tiles);
        const tileVar = (hash2D(tileId, 11, seed) - 0.5) * 10;
        const fleck = periodicFbm(u, v, 8, 3, seed + tileId);
        const cloud = (fleck - 0.5) * 14;

        r = baseRgb[0] + tileVar + cloud;
        g = baseRgb[1] + tileVar + cloud;
        b = baseRgb[2] + tileVar + cloud;
        h = 0.55 + (fleck - 0.5) * 0.03;
        rg = clamp01((recipe.baseRoughness ?? 0.24) + (fleck - 0.5) * 0.06);

        const edge = Math.min(fu, 1 - fu, fv, 1 - fv);
        const groutW = 0.022;
        if (edge < groutW) {
          const gm = 1 - edge / groutW;
          const grRgb = recipe.groutColor ? hexToRgb(recipe.groutColor) : [115, 120, 128];
          r = lerp(r, grRgb[0], gm);
          g = lerp(g, grRgb[1], gm);
          b = lerp(b, grRgb[2], gm);
          h -= gm * 0.32;
          rg = lerp(rg, 0.92, gm);
          a = lerp(1.0, 0.55, gm);
        }
      } else if (kind === 'concrete') {
        const macro = periodicFbm(u, v, 3, 4, seed);
        const micro = periodicFbm(u, v, 16, 3, seed + 77);
        const pit = periodicNoise(u, v, 32, seed + 149);
        const delta = (macro - 0.5) * 32 + (micro - 0.5) * 18 - (pit > 0.84 ? 18 : 0);

        r = baseRgb[0] + delta;
        g = baseRgb[1] + delta;
        b = baseRgb[2] + delta * 0.95;
        h = 0.5 + (macro - 0.5) * 0.14 + (micro - 0.5) * 0.12 - (pit > 0.84 ? 0.25 : 0);
        rg = clamp01((recipe.baseRoughness ?? 0.6) + (macro - 0.5) * 0.22 + (pit > 0.84 ? 0.25 : 0));
        a = pit > 0.84 ? 0.72 : 0.94 + (macro - 0.5) * 0.1;
      } else if (kind === 'granite' || kind === 'quartz') {
        const speck1 = periodicNoise(u, v, 32, seed);
        const speck2 = periodicNoise(u, v, 64, seed + 41);
        const cloud = periodicFbm(u, v, 6, 3, seed + 91);

        if (kind === 'granite') {
          const mineral = speck1 > 0.72 ? 22 : speck2 < 0.18 ? -18 : (cloud - 0.5) * 14;
          const goldSpark = speck2 > 0.965 ? 38 : 0;
          r = baseRgb[0] + mineral + goldSpark;
          g = baseRgb[1] + mineral + goldSpark * 0.85;
          b = baseRgb[2] + mineral + goldSpark * 0.4;
          h = 0.5 + (speck1 - 0.5) * 0.05;
          rg = clamp01((recipe.baseRoughness ?? 0.15) + (speck2 < 0.18 ? 0.12 : 0));
        } else {
          // Engineered quartz: soft stone base + subtle crystalline flecks + whisper veins
          const vein = Math.pow(1.0 - clamp01(Math.abs(Math.sin((u + v + cloud * 1.4) * Math.PI * 2))), 10);
          const fleck = speck2 > 0.82 ? -10 : speck1 < 0.15 ? 8 : 0;
          r = lerp(baseRgb[0] + (cloud - 0.5) * 8 + fleck, veinRgb[0], vein * 0.35);
          g = lerp(baseRgb[1] + (cloud - 0.5) * 8 + fleck, veinRgb[1], vein * 0.35);
          b = lerp(baseRgb[2] + (cloud - 0.5) * 8 + fleck, veinRgb[2], vein * 0.35);
          h = 0.5 + (cloud - 0.5) * 0.02;
          rg = clamp01((recipe.baseRoughness ?? 0.16) + vein * 0.06);
        }
      } else if (kind === 'plaster' || kind === 'stucco' || kind === 'matte') {
        const macro = periodicFbm(u, v, 4, 4, seed);
        const fine = periodicFbm(u, v, 24, 2, seed + 33);
        const amp = kind === 'plaster' ? 24 : kind === 'stucco' ? 16 : 6;
        const shift = (macro - 0.5) * amp + (fine - 0.5) * (amp * 0.5);

        r = baseRgb[0] + shift;
        g = baseRgb[1] + shift;
        b = baseRgb[2] + shift;
        h = 0.5 + (macro - 0.5) * (kind === 'stucco' ? 0.25 : 0.1) + (fine - 0.5) * (kind === 'matte' ? 0.06 : 0.18);
        rg = clamp01((recipe.baseRoughness ?? 0.82) + (macro - 0.5) * (kind === 'plaster' ? 0.3 : 0.1));
        a = 0.96 + (fine - 0.5) * 0.08;
      } else if (kind === 'wallpaper') {
        // Luxury subtle linen + architectural pinstripe / geometric weave
        const weft = Math.sin(u * Math.PI * 2 * 48) * 0.5 + 0.5;
        const warp = Math.sin(v * Math.PI * 2 * 48) * 0.5 + 0.5;
        const chevron = Math.sin((u * 16 + Math.abs((v * 8) % 1 - 0.5) * 4) * Math.PI * 2) * 0.5 + 0.5;
        const delta = (weft * 0.4 + warp * 0.4 - 0.4) * 10 + (chevron - 0.5) * 14;

        r = baseRgb[0] + delta;
        g = baseRgb[1] + delta;
        b = baseRgb[2] + delta * 0.95;
        h = 0.5 + (chevron - 0.5) * 0.15 + (weft - warp) * 0.06;
        rg = clamp01(0.76 + (1 - chevron) * 0.14);
        a = 0.92 + chevron * 0.08;
      } else if (kind === 'stone_cladding') {
        // Stacked natural split-face stone strips
        const rows = 8;
        const row = Math.floor(v * rows);
        const fv = (v * rows) % 1;
        const cols = 3;
        const shift = (row % 2) * 0.35 + hash2D(row, 5, seed) * 0.25;
        const su = (u + shift) % 1;
        const col = Math.floor(su * cols);
        const fu = (su * cols) % 1;
        const stoneId = row * 19 + col;

        const tone = (hash2D(stoneId, 17, seed) - 0.5) * 42;
        const rock = periodicFbm(u * 2, v * 2, 6, 4, seed + stoneId);
        const crevice = Math.min(fv, 1 - fv) < 0.06 || Math.min(fu, 1 - fu) < 0.03;

        r = baseRgb[0] + tone + (rock - 0.5) * 38;
        g = baseRgb[1] + tone * 0.95 + (rock - 0.5) * 35;
        b = baseRgb[2] + tone * 0.9 + (rock - 0.5) * 32;
        h = 0.35 + rock * 0.55 + (hash2D(stoneId, 29, seed) - 0.5) * 0.2;
        rg = clamp01(0.84 + (0.5 - rock) * 0.15);
        a = 0.8 + rock * 0.2;

        if (crevice) {
          r *= 0.42;
          g *= 0.42;
          b *= 0.42;
          h = 0.1;
          rg = 0.95;
          a = 0.45;
        }
      } else if (kind === 'fluted') {
        // Contemporary fluted / ribbed architectural wood slats
        const flutes = recipe.flutes || 24;
        const phase = (u * flutes) % 1;
        // Rounded rib profile with deep shadow channel
        const rib = Math.sin(phase * Math.PI);
        const channel = phase < 0.18 || phase > 0.82 ? 0.0 : rib;
        const grain = periodicFbm(u * 2, v * 6, 6, 3, seed);
        const shade = lerp(0.32, 1.06, Math.pow(channel, 0.7));

        r = (baseRgb[0] + (grain - 0.5) * 18) * shade;
        g = (baseRgb[1] + (grain - 0.5) * 14) * shade;
        b = (baseRgb[2] + (grain - 0.5) * 10) * shade;
        h = 0.15 + channel * 0.8 + (grain - 0.5) * 0.05;
        rg = clamp01((recipe.baseRoughness ?? 0.48) + (1 - channel) * 0.28);
        a = lerp(0.38, 1.0, channel);
      } else if (kind === 'fabric' || kind === 'leather') {
        if (kind === 'leather') {
          const pebble = periodicFbm(u, v, 24, 3, seed);
          const macro = periodicFbm(u, v, 4, 3, seed + 61);
          const delta = (macro - 0.5) * 18 + (pebble - 0.5) * 14;
          r = baseRgb[0] + delta;
          g = baseRgb[1] + delta * 0.85;
          b = baseRgb[2] + delta * 0.7;
          h = 0.45 + pebble * 0.25;
          rg = clamp01((recipe.baseRoughness ?? 0.44) + (0.5 - pebble) * 0.16);
          a = 0.86 + pebble * 0.14;
        } else {
          // Woven linen / cotton / bouclé / velvet
          const freq = recipe.weaveFreq || 48;
          const wx = Math.sin(u * Math.PI * 2 * freq) * 0.5 + 0.5;
          const wy = Math.sin(v * Math.PI * 2 * freq) * 0.5 + 0.5;
          const slub = periodicFbm(u, v, 12, 3, seed);
          const checker = (Math.floor(u * freq) + Math.floor(v * freq)) % 2 === 0 ? wx : wy;
          const weave = lerp(checker, slub, recipe.slubMix ?? 0.3);
          const contrast = recipe.weaveContrast ?? 24;

          r = baseRgb[0] + (weave - 0.5) * contrast;
          g = baseRgb[1] + (weave - 0.5) * contrast;
          b = baseRgb[2] + (weave - 0.5) * contrast;
          h = 0.35 + weave * 0.4;
          rg = clamp01((recipe.baseRoughness ?? 0.88) + (0.5 - weave) * 0.1);
          a = 0.78 + weave * 0.22;
        }
      } else if (kind === 'brushed_metal') {
        const streak = periodicFbm(u * 0.25, v * 16, 4, 3, seed);
        const fine = periodicNoise(u, v * 8, 32, seed + 13);
        const delta = (streak - 0.5) * 16 + (fine - 0.5) * 10;
        r = baseRgb[0] + delta;
        g = baseRgb[1] + delta;
        b = baseRgb[2] + delta;
        h = 0.5 + (streak - 0.5) * 0.14 + (fine - 0.5) * 0.08;
        rg = clamp01((recipe.baseRoughness ?? 0.26) + (streak - 0.5) * 0.12);
      }

      albedo[idx] = clamp255(r);
      albedo[idx + 1] = clamp255(g);
      albedo[idx + 2] = clamp255(b);
      albedo[idx + 3] = 255;

      height[i] = clamp01(h);
      rough[i] = clamp01(rg);
      ao[i] = clamp01(a);
    }
  }

  const normalRGBA = buildNormalFromHeight(height, size, recipe.normalStrength ?? 2.4);
  const { tex: map, canvas: previewCanvas } = createCanvasTextureFromRGBA(albedo, size, true);
  const normalMap = createCanvasTextureFromRGBA(normalRGBA, size, false).tex;
  const roughnessMap = makeScalarTexture(rough, size);
  const aoMap = makeScalarTexture(ao, size);

  return {
    map,
    normalMap,
    roughnessMap,
    aoMap,
    previewUrl: previewCanvas.toDataURL('image/png')
  };
}

/**
 * Get or generate a cached PBR texture bundle for a material recipe.
 */
export function getPBRTextureSet(cacheKey, recipe, size = 256) {
  const key = `${cacheKey}_${size}`;
  if (pbrTextureSetCache.has(key)) {
    return pbrTextureSetCache.get(key);
  }
  const set = synthesizePBRMaps(recipe, size);
  pbrTextureSetCache.set(key, set);
  previewUrlCache.set(cacheKey, set.previewUrl);
  return set;
}

/**
 * Clones a texture set with independent UV repeat scale for a specific room/wall dimension.
 * Shares underlying image buffer in GPU-friendly CanvasTexture clones.
 */
export function cloneTextureSetWithRepeat(baseSet, repeatX, repeatY) {
  const rx = Math.max(0.5, repeatX);
  const ry = Math.max(0.5, repeatY);

  const cloneTex = (t, isColor = false) => {
    if (!t) return null;
    const c = t.clone();
    c.repeat.set(rx, ry);
    c.wrapS = THREE.RepeatWrapping;
    c.wrapT = THREE.RepeatWrapping;
    c.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    c.anisotropy = 8;
    c.needsUpdate = true;
    return c;
  };

  return {
    map: cloneTex(baseSet.map, true),
    normalMap: cloneTex(baseSet.normalMap, false),
    roughnessMap: cloneTex(baseSet.roughnessMap, false),
    aoMap: cloneTex(baseSet.aoMap, false)
  };
}

// ---------------------------------------------------------------------------
// 4. LEGACY COMPATIBILITY EXPORTS (flooring textures)
// ---------------------------------------------------------------------------

const FLOORING_RECIPES = {
  italian_marble: {
    kind: 'marble',
    baseColor: '#f5f0e8',
    veinColor: '#b89f82',
    veinSharpness: 6.5,
    veinOpacity: 0.72,
    slabGrid: 2,
    baseRoughness: 0.14,
    normalStrength: 1.4,
    tileMeters: 1.6,
    seed: 101
  },
  white_carrara_marble: {
    kind: 'marble',
    baseColor: '#f4f6f8',
    veinColor: '#9aa4b2',
    veinSharpness: 5.0,
    veinOpacity: 0.65,
    slabGrid: 2,
    baseRoughness: 0.15,
    normalStrength: 1.3,
    tileMeters: 1.5,
    seed: 102
  },
  statuario_marble: {
    kind: 'marble',
    baseColor: '#fbfcfd',
    veinColor: '#5b6574',
    veinSharpness: 8.5,
    veinOpacity: 0.85,
    slabGrid: 2,
    baseRoughness: 0.12,
    normalStrength: 1.5,
    tileMeters: 1.8,
    seed: 103
  },
  beige_marble: {
    kind: 'marble',
    baseColor: '#eadbc8',
    veinColor: '#a68b6c',
    veinSharpness: 5.5,
    veinOpacity: 0.62,
    slabGrid: 2,
    baseRoughness: 0.16,
    normalStrength: 1.4,
    tileMeters: 1.5,
    seed: 104
  },
  wooden_flooring: {
    kind: 'wood',
    baseColor: '#b67b48',
    planks: 6,
    plankCols: 2,
    plankVariation: 22,
    baseRoughness: 0.42,
    normalStrength: 2.2,
    tileMeters: 1.4,
    seed: 105
  },
  natural_oak_flooring: {
    kind: 'wood',
    baseColor: '#cfa97e',
    planks: 6,
    plankCols: 2,
    plankVariation: 18,
    baseRoughness: 0.46,
    normalStrength: 2.2,
    tileMeters: 1.4,
    seed: 106
  },
  walnut_wood_flooring: {
    kind: 'wood',
    baseColor: '#5c3c28',
    planks: 6,
    plankCols: 2,
    plankVariation: 20,
    baseRoughness: 0.38,
    normalStrength: 2.3,
    tileMeters: 1.4,
    seed: 107
  },
  grey_vitrified_tiles: {
    kind: 'tile',
    baseColor: '#949da8',
    groutColor: '#525b66',
    tiles: 3,
    baseRoughness: 0.24,
    normalStrength: 2.0,
    tileMeters: 1.8,
    seed: 108
  },
  beige_vitrified_tiles: {
    kind: 'tile',
    baseColor: '#e5dccb',
    groutColor: '#a39988',
    tiles: 3,
    baseRoughness: 0.22,
    normalStrength: 2.0,
    tileMeters: 1.8,
    seed: 109
  },
  concrete_flooring: {
    kind: 'concrete',
    baseColor: '#8d9298',
    baseRoughness: 0.56,
    normalStrength: 2.1,
    tileMeters: 2.0,
    seed: 110
  },
  // Legacy ID aliases so existing saved projects & samples render identically/upgraded
  hardwood: null,
  tile: null,
  slate: {
    kind: 'concrete',
    baseColor: '#485260',
    baseRoughness: 0.52,
    normalStrength: 2.2,
    tileMeters: 2.0,
    seed: 111
  }
};

FLOORING_RECIPES.hardwood = FLOORING_RECIPES.natural_oak_flooring;
FLOORING_RECIPES.tile = FLOORING_RECIPES.beige_vitrified_tiles;

export function createHardwoodTexture() {
  return getPBRTextureSet('floor_natural_oak_flooring', FLOORING_RECIPES.natural_oak_flooring, 256).map;
}

export function createTileTexture() {
  return getPBRTextureSet('floor_beige_vitrified_tiles', FLOORING_RECIPES.beige_vitrified_tiles, 256).map;
}

export function getFlooringTextureSet(style, roomWidthM = 5, roomLengthM = 4) {
  const recipe = FLOORING_RECIPES[style] || FLOORING_RECIPES.natural_oak_flooring;
  const cacheId = `floor_${style}`;
  const baseSet = getPBRTextureSet(cacheId, recipe, 256);
  const scaleM = recipe.tileMeters || 1.5;
  return {
    ...cloneTextureSetWithRepeat(baseSet, roomWidthM / scaleM, roomLengthM / scaleM),
    roughness: recipe.baseRoughness ?? 0.4
  };
}

export function getFlooringTexture(style, roomWidthM, roomLengthM) {
  return getFlooringTextureSet(style, roomWidthM, roomLengthM).map;
}

export function getFlooringRecipe(style) {
  return FLOORING_RECIPES[style] || FLOORING_RECIPES.natural_oak_flooring;
}
