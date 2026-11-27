import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createFurnitureMesh } from '../geometry/furnitureLibrary.js';

/**
 * Offscreen 3D Furniture Thumbnail Renderer
 * Renders a crisp 3/4 architectural studio preview for every furniture item using
 * a single shared offscreen WebGL context and caches PNG data URLs in memory.
 */

const THUMB_WIDTH = 224;
const THUMB_HEIGHT = 168;

const thumbnailCache = new Map();
const pendingCallbacks = new Map();
const renderQueue = [];
let isProcessingQueue = false;

let offscreenRenderer = null;
let offscreenScene = null;
let offscreenCamera = null;
let offscreenEnvRT = null;

function ensureOffscreenStudio() {
  if (offscreenRenderer) return true;

  try {
    offscreenRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'default'
    });
    offscreenRenderer.setSize(THUMB_WIDTH, THUMB_HEIGHT);
    offscreenRenderer.setPixelRatio(1);
    offscreenRenderer.outputColorSpace = THREE.SRGBColorSpace;
    offscreenRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    offscreenRenderer.toneMappingExposure = 1.08;
    offscreenRenderer.shadowMap.enabled = true;
    offscreenRenderer.shadowMap.type = THREE.PCFSoftShadowMap;

    offscreenScene = new THREE.Scene();
    offscreenScene.background = new THREE.Color(0xf4f1ea);

    const pmrem = new THREE.PMREMGenerator(offscreenRenderer);
    const roomEnv = new RoomEnvironment();
    offscreenEnvRT = pmrem.fromScene(roomEnv, 0.04);
    offscreenScene.environment = offscreenEnvRT.texture;
    offscreenScene.environmentIntensity = 0.85;
    roomEnv.dispose();
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xf8fbff, 0xc8bfb2, 0.9);
    offscreenScene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff5e6, 2.0);
    key.position.set(4, 6, 4.5);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    offscreenScene.add(key);

    const rim = new THREE.DirectionalLight(0xdbeafe, 0.65);
    rim.position.set(-4, 3, -3);
    offscreenScene.add(rim);

    // Subtle studio pedestal disc
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.5, 32),
      new THREE.MeshStandardMaterial({ color: 0xece8df, roughness: 0.88, metalness: 0.02 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    floor.receiveShadow = true;
    offscreenScene.add(floor);

    offscreenCamera = new THREE.PerspectiveCamera(34, THUMB_WIDTH / THUMB_HEIGHT, 0.05, 50);
    return true;
  } catch (err) {
    console.warn('Could not initialize thumbnail WebGL studio:', err);
    return false;
  }
}

function renderModelThumbnailSync(modelId) {
  if (thumbnailCache.has(modelId)) {
    return thumbnailCache.get(modelId);
  }
  if (!ensureOffscreenStudio()) return null;

  const mesh = createFurnitureMesh(modelId);
  offscreenScene.add(mesh);
  mesh.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(mesh);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.45);
  const fovRad = THREE.MathUtils.degToRad(offscreenCamera.fov);
  const dist = (maxDim / 2) / Math.tan(fovRad / 2) * 1.55;

  // 3/4 isometric architectural angle
  offscreenCamera.position.set(
    center.x + dist * 0.68,
    center.y + dist * 0.44,
    center.z + dist * 0.72
  );
  offscreenCamera.lookAt(center);

  offscreenRenderer.render(offscreenScene, offscreenCamera);
  const dataUrl = offscreenRenderer.domElement.toDataURL('image/webp', 0.88);

  offscreenScene.remove(mesh);
  mesh.traverse((child) => {
    if (child.isMesh) {
      child.geometry?.dispose();
    }
  });

  thumbnailCache.set(modelId, dataUrl);
  return dataUrl;
}

function processQueue() {
  if (renderQueue.length === 0) {
    isProcessingQueue = false;
    return;
  }
  isProcessingQueue = true;

  const modelId = renderQueue.shift();
  const url = renderModelThumbnailSync(modelId);
  const cbs = pendingCallbacks.get(modelId) || [];
  pendingCallbacks.delete(modelId);
  cbs.forEach((cb) => cb(url));

  if (renderQueue.length > 0) {
    requestAnimationFrame(processQueue);
  } else {
    isProcessingQueue = false;
  }
}

/**
 * Requests a cached or asynchronously rendered 3D thumbnail for a furniture modelId.
 */
export function requestFurnitureThumbnail(modelId, callback) {
  if (!modelId) return;
  if (thumbnailCache.has(modelId)) {
    callback(thumbnailCache.get(modelId));
    return;
  }
  if (!pendingCallbacks.has(modelId)) {
    pendingCallbacks.set(modelId, []);
    renderQueue.push(modelId);
  }
  pendingCallbacks.get(modelId).push(callback);
  if (!isProcessingQueue) {
    requestAnimationFrame(processQueue);
  }
}

export function getCachedFurnitureThumbnail(modelId) {
  return thumbnailCache.get(modelId) || null;
}
