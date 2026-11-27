import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/**
 * Optimized GLB / GLTF 3D Asset Loader Pipeline
 * Supports Draco mesh compression, KTX2 Basis Universal textures, and Meshopt decoding.
 * Normalizes scale, pivot (bottom-center grounded at Y = 0), shadows, and PBR environment response.
 */

const gltfTemplateCache = new Map();
const pendingLoads = new Map();

let sharedGLTFLoader = null;
let sharedDRACOLoader = null;
let sharedKTX2Loader = null;

export function getConfiguredGLTFLoader(renderer = null) {
  if (!sharedGLTFLoader) {
    sharedGLTFLoader = new GLTFLoader();

    sharedDRACOLoader = new DRACOLoader();
    sharedDRACOLoader.setDecoderPath('/draco/');
    sharedGLTFLoader.setDRACOLoader(sharedDRACOLoader);

    if (MeshoptDecoder) {
      sharedGLTFLoader.setMeshoptDecoder(MeshoptDecoder);
    }
  }

  if (renderer && !sharedKTX2Loader) {
    try {
      sharedKTX2Loader = new KTX2Loader();
      sharedKTX2Loader.setTranscoderPath('/basis/');
      sharedKTX2Loader.detectSupport(renderer);
      sharedGLTFLoader.setKTX2Loader(sharedKTX2Loader);
    } catch {
      // KTX2 optional if transcoder assets are not hosted
    }
  }

  return sharedGLTFLoader;
}

/**
 * Normalizes a loaded GLTF scene so it rests cleanly at Y = 0, centered in X/Z,
 * and matches target real-world dimensions when specified.
 */
function normalizeLoadedModel(root, targetDimensions = null) {
  const wrapper = new THREE.Group();
  root.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Scale proportionally if target dimensions are given and model has valid bounds
  if (targetDimensions && size.x > 0 && size.y > 0 && size.z > 0) {
    const sx = (targetDimensions.width || size.x) / size.x;
    const sy = (targetDimensions.height || size.y) / size.y;
    const sz = (targetDimensions.depth || size.z) / size.z;
    const uniformScale = Math.min(sx, sy, sz);
    root.scale.multiplyScalar(uniformScale);
    root.updateMatrixWorld(true);
    box.setFromObject(root);
    box.getCenter(center);
  }

  // Center X/Z and ground lowest vertex at Y = 0
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= box.min.y;

  root.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
          if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) {
            m.envMapIntensity = 0.85;
            m.needsUpdate = true;
          }
        });
      }
    }
  });

  wrapper.add(root);
  return wrapper;
}

/**
 * Loads a GLB/GLTF asset with in-memory template caching.
 * Resolves to a cloned THREE.Group ready for scene insertion, or null on failure.
 */
export async function loadGLBModel(url, targetDimensions = null, renderer = null) {
  if (!url) return null;

  if (gltfTemplateCache.has(url)) {
    return gltfTemplateCache.get(url).clone(true);
  }

  if (pendingLoads.has(url)) {
    const cached = await pendingLoads.get(url);
    return cached ? cached.clone(true) : null;
  }

  const loader = getConfiguredGLTFLoader(renderer);
  const promise = new Promise((resolve) => {
    loader.load(
      url,
      (gltf) => {
        const normalized = normalizeLoadedModel(gltf.scene, targetDimensions);
        gltfTemplateCache.set(url, normalized);
        pendingLoads.delete(url);
        resolve(normalized);
      },
      undefined,
      (err) => {
        console.warn(`[ModelLoader] Falling back to procedural geometry for "${url}":`, err?.message || err);
        pendingLoads.delete(url);
        resolve(null);
      }
    );
  });

  pendingLoads.set(url, promise);
  const template = await promise;
  return template ? template.clone(true) : null;
}

export function disposeModelCache() {
  gltfTemplateCache.forEach((group) => {
    group.traverse((c) => {
      if (c.isMesh) {
        c.geometry?.dispose();
        const mats = Array.isArray(c.material) ? c.material : [c.material];
        mats.forEach((m) => m?.dispose());
      }
    });
  });
  gltfTemplateCache.clear();
}
