import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Architectural Rendering Environment & Lighting Presets
 * Calibrated for ACESFilmicToneMapping + GTAO with bright, realistic architectural daylight.
 */

export const LIGHTING_MOODS = [
  {
    id: 'daylight',
    label: 'Daylight',
    icon: '☀️',
    bgHex: 0xd9e4ee,
    groundHex: 0xd4cfc5,
    sunColor: 0xfff8eb,
    sunIntensity: 2.05,
    sunPosition: [14, 22, 16],
    hemiSky: 0xe6f0fa,
    hemiGround: 0xb8ab99,
    hemiIntensity: 0.62,
    fillColor: 0xdce8fa,
    fillIntensity: 0.32,
    envIntensity: 0.6,
    interiorMultiplier: 0.65,
    exposure: 0.96
  },
  {
    id: 'golden',
    label: 'Golden Hour',
    icon: '🌅',
    bgHex: 0xe6d3be,
    groundHex: 0xc2b29f,
    sunColor: 0xffc68a,
    sunIntensity: 1.95,
    sunPosition: [20, 9.5, 14],
    hemiSky: 0xfde0ba,
    hemiGround: 0x8c735a,
    hemiIntensity: 0.48,
    fillColor: 0xd2deef,
    fillIntensity: 0.24,
    envIntensity: 0.52,
    interiorMultiplier: 0.95,
    exposure: 0.95
  },
  {
    id: 'evening',
    label: 'Evening',
    icon: '🌙',
    bgHex: 0x263244,
    groundHex: 0x3b414a,
    sunColor: 0x90b0e0,
    sunIntensity: 0.55,
    sunPosition: [-14, 18, -12],
    hemiSky: 0x5c76a0,
    hemiGround: 0x453b30,
    hemiIntensity: 0.34,
    fillColor: 0x8ea4c8,
    fillIntensity: 0.18,
    envIntensity: 0.38,
    interiorMultiplier: 1.55,
    exposure: 1.02
  }
];

/**
 * Generates a realistic architectural sky gradient CanvasTexture for the viewport background.
 */
export function createStudioBackdropTexture(moodId = 'daylight') {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);

  if (moodId === 'evening') {
    grad.addColorStop(0, '#162033');
    grad.addColorStop(0.55, '#27354c');
    grad.addColorStop(1, '#313a48');
  } else if (moodId === 'golden') {
    grad.addColorStop(0, '#8ba8c4');
    grad.addColorStop(0.45, '#e8cbb0');
    grad.addColorStop(1, '#f3e7d8');
  } else {
    grad.addColorStop(0, '#adc7de');
    grad.addColorStop(0.45, '#dce8f2');
    grad.addColorStop(1, '#f2eee6');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a PMREM environment map from RoomEnvironment for physically accurate reflections.
 */
export function createArchitecturalEnvironment(renderer) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  pmremGenerator.dispose();
  return envRT;
}

/**
 * Applies a lighting mood preset to the active scene, renderer, and interior room lights.
 */
export function applyLightingMood(scene, renderer, lights, moodId = 'daylight', homeGroup = null) {
  const mood = LIGHTING_MOODS.find((m) => m.id === moodId) || LIGHTING_MOODS[0];

  if (scene.background && scene.background.isTexture) {
    scene.background.dispose();
  }
  scene.background = createStudioBackdropTexture(mood.id);
  scene.environmentIntensity = mood.envIntensity;

  if (renderer) {
    renderer.toneMappingExposure = mood.exposure;
  }

  if (lights.sunLight) {
    lights.sunLight.color.setHex(mood.sunColor);
    lights.sunLight.intensity = mood.sunIntensity;
    lights.sunLight.position.set(...mood.sunPosition);
  }
  if (lights.hemiLight) {
    lights.hemiLight.color.setHex(mood.hemiSky);
    lights.hemiLight.groundColor.setHex(mood.hemiGround);
    lights.hemiLight.intensity = mood.hemiIntensity;
  }
  if (lights.fillLight) {
    lights.fillLight.color.setHex(mood.fillColor);
    lights.fillLight.intensity = mood.fillIntensity;
  }

  if (homeGroup) {
    homeGroup.traverse((child) => {
      if (child.isPointLight && child.userData?.isInteriorLight) {
        const base = child.userData.baseIntensity || 0.6;
        child.intensity = base * mood.interiorMultiplier;
      }
    });
  }
}

/**
 * Dynamically fits the directional sun shadow camera frustum to the bounds of the home layout.
 */
export function fitSunShadowToBounds(sunLight, homeGroup) {
  if (!sunLight || !homeGroup) return;
  const bbox = new THREE.Box3().setFromObject(homeGroup);
  if (bbox.isEmpty()) return;

  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  bbox.getCenter(center);
  bbox.getSize(size);

  const halfExtent = Math.max(12, Math.max(size.x, size.z) * 0.72);
  sunLight.target.position.copy(center);
  sunLight.target.updateMatrixWorld();

  sunLight.shadow.camera.left = -halfExtent;
  sunLight.shadow.camera.right = halfExtent;
  sunLight.shadow.camera.top = halfExtent;
  sunLight.shadow.camera.bottom = -halfExtent;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = Math.max(60, halfExtent * 4);
  sunLight.shadow.camera.updateProjectionMatrix();
}
