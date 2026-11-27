import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { generateHomeLayout } from '../geometry/homeGenerator';
import { getRoomBounds } from '../geometry/roomLayoutSolver';
import { createFurnitureMesh, applyFurnitureMaterialOverrides } from '../geometry/furnitureLibrary';
import { loadGLBModel } from '../geometry/modelLoader';
import {
  LIGHTING_MOODS,
  createArchitecturalEnvironment,
  applyLightingMood,
  fitSunShadowToBounds
} from '../rendering/sceneEnvironment';
import { getDraggingRoomTemplate, setDraggingRoomTemplate } from '../utils/dragState';
import FurnitureGizmoToolbar from './FurnitureGizmoToolbar';

export default function Viewer3D({
  project,
  viewMode = 'exterior', // 'exterior' | 'interior' | 'birdeye' | 'walkthrough'
  onChangeViewMode,
  showCeiling = true,
  selectedRoomId = null,
  onSelectRoom,
  selectedWall = null,
  onSelectWall,
  selectedFurnitureId = null,
  onSelectFurniture,
  stagedItems = [],
  onUpdateStagedItems,
  onAddFurnitureToScene,
  onDropNewRoomOnFloor,
  catalog = []
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const composerRef = useRef(null);
  const gtaoPassRef = useRef(null);
  const bloomPassRef = useRef(null);
  const lightsRef = useRef({});
  const envRTRef = useRef(null);

  const orbitControlsRef = useRef(null);
  const pointerControlsRef = useRef(null);
  const homeGroupRef = useRef(null);
  const groundPlaneRef = useRef(null);
  const gridHelperRef = useRef(null);
  const furnitureGroupRef = useRef(new THREE.Group());
  const transformControlsRef = useRef(null);
  const wallHighlightMeshRef = useRef(null);
  const roomHighlightMeshRef = useRef(null);

  const onUpdateStagedItemsRef = useRef(onUpdateStagedItems);
  useEffect(() => {
    onUpdateStagedItemsRef.current = onUpdateStagedItems;
  }, [onUpdateStagedItems]);

  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [gizmoMode, setGizmoMode] = useState('translate');
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [isDragOverCanvas, setIsDragOverCanvas] = useState(false);
  const [dragLabel, setDragLabel] = useState('Drop onto floor to place');
  const [lightingMood, setLightingMood] = useState('daylight');
  const [renderQuality, setRenderQuality] = useState('standard');
  const [showLabels, setShowLabels] = useState(false);
  const [loadingAssetCount, setLoadingAssetCount] = useState(0);
  const [walkthroughRoomId, setWalkthroughRoomId] = useState(null);

  const renderQualityRef = useRef(renderQuality);
  useEffect(() => {
    renderQualityRef.current = renderQuality;
  }, [renderQuality]);

  const lightingMoodRef = useRef(lightingMood);
  useEffect(() => {
    lightingMoodRef.current = lightingMood;
  }, [lightingMood]);

  const showLabelsRef = useRef(showLabels);
  useEffect(() => {
    showLabelsRef.current = showLabels;
  }, [showLabels]);

  const viewModeRef = useRef(viewMode);
  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  const showCeilingRef = useRef(showCeiling);
  useEffect(() => {
    showCeilingRef.current = showCeiling;
  }, [showCeiling]);

  const projectRef = useRef(project);
  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  const selectedRoomIdRef = useRef(selectedRoomId);
  useEffect(() => {
    selectedRoomIdRef.current = selectedRoomId;
  }, [selectedRoomId]);

  const onSelectFurnitureRef = useRef(onSelectFurniture);
  useEffect(() => {
    onSelectFurnitureRef.current = onSelectFurniture;
  }, [onSelectFurniture]);

  const dragCounterRef = useRef(0);
  const isDraggingGizmoRef = useRef(false);
  const wasDraggingGizmoRef = useRef(false);
  const raycasterRef = useRef(new THREE.Raycaster());
  const pointerDownPosRef = useRef({ x: 0, y: 0 });

  // Walkthrough smooth camera state (mouse drag look + optional pointer lock + WASD + Arrows)
  const playerPos = useRef(new THREE.Vector3(-1.8, 1.65, 8.2));
  const targetGlidePos = useRef(null);
  const walkYaw = useRef(0);
  const walkPitch = useRef(-0.04);
  const isMouseLooking = useRef(false);
  const lastMouseLook = useRef({ x: 0, y: 0 });
  const keysPressed = useRef({
    forward: false,
    backward: false,
    strafeLeft: false,
    strafeRight: false,
    turnLeft: false,
    turnRight: false,
    sprint: false
  });
  const velocity = useRef(new THREE.Vector3());
  const prevTime = useRef(0);

  // Compute main entrance exterior start point
  const getExteriorEntranceSpawn = (proj) => {
    const rooms = proj?.rooms || [];
    const entranceRoom =
      rooms.find((r) => (r.doors || []).some((d) => d.isMainEntrance)) ||
      rooms.find((r) => r.type === 'foyer') ||
      rooms[0];
    if (!entranceRoom) return { pos: new THREE.Vector3(0, 1.65, 8.5), yaw: 0 };
    const b = getRoomBounds(entranceRoom);
    const mainDoor = (entranceRoom.doors || []).find((d) => d.isMainEntrance) || (entranceRoom.doors || [])[0];
    const doorOffset = mainDoor ? Number(mainDoor.position) || 0 : 0;
    return {
      pos: new THREE.Vector3(b.cx + doorOffset, 1.65, b.maxZ + 3.8),
      yaw: 0
    };
  };

  // Initialize Three.js Scene, Camera, Renderer, IBL, Post-Processing, Controls
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    prevTime.current = performance.now();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 1000);
    camera.position.set(12.5, 8.5, 16.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    const envRT = createArchitecturalEnvironment(renderer);
    envRTRef.current = envRT;
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.6;

    const msaaTarget = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      samples: 2
    });
    const composer = new EffectComposer(renderer, msaaTarget);
    composer.addPass(new RenderPass(scene, camera));

    const gtaoPass = new GTAOPass(scene, camera, width, height);
    gtaoPass.output = GTAOPass.OUTPUT.Default;
    gtaoPass.blendIntensity = 0.48;
    gtaoPass.updateGtaoMaterial({
      radius: 0.38,
      distanceExponent: 1.4,
      thickness: 0.9,
      scale: 1.0,
      samples: 6
    });
    gtaoPassRef.current = gtaoPass;
    composer.addPass(gtaoPass);

    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.06, 0.25, 1.4);
    bloomPassRef.current = bloomPass;
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    composerRef.current = composer;

    const orbitControls = new OrbitControls(camera, renderer.domElement);
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.06;
    orbitControls.maxPolarAngle = Math.PI / 2 - 0.02;
    orbitControls.minDistance = 1.0;
    orbitControls.maxDistance = 120;
    orbitControlsRef.current = orbitControls;

    const pointerControls = new PointerLockControls(camera, container);
    pointerControlsRef.current = pointerControls;
    pointerControls.addEventListener('lock', () => setIsPointerLocked(true));
    pointerControls.addEventListener('unlock', () => setIsPointerLocked(false));

    // Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xe6f0fa, 0xb8ab99, 0.62);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff8eb, 2.05);
    sunLight.position.set(14, 22, 16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.bias = -0.0002;
    sunLight.shadow.normalBias = 0.02;
    sunLight.shadow.radius = 2.6;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const fillLight = new THREE.DirectionalLight(0xdce8fa, 0.32);
    fillLight.position.set(-12, 10, -12);
    scene.add(fillLight);

    lightsRef.current = { hemiLight, sunLight, fillLight };
    applyLightingMood(scene, renderer, lightsRef.current, lightingMoodRef.current, null);

    // Subtle soft horizon plinth around exterior yard
    const groundGeo = new THREE.CircleGeometry(85, 48);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xd4cfc5,
      roughness: 0.95,
      metalness: 0.0
    });
    const groundPlane = new THREE.Mesh(groundGeo, groundMat);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -0.23;
    groundPlane.receiveShadow = true;
    groundPlane.raycast = () => { };
    scene.add(groundPlane);
    groundPlaneRef.current = groundPlane;

    const furnitureGroup = furnitureGroupRef.current;
    furnitureGroup.name = 'FurnitureStagingGroup';
    scene.add(furnitureGroup);

    // TransformControls
    const transformControls = new TransformControls(camera, renderer.domElement);
    transformControls.size = 0.85;
    transformControlsRef.current = transformControls;
    const gizmoHelper = transformControls.getHelper();
    gizmoHelper.name = 'TransformGizmoHelper';
    scene.add(gizmoHelper);

    transformControls.addEventListener('dragging-changed', (event) => {
      orbitControls.enabled = !event.value && viewModeRef.current !== 'walkthrough';
      isDraggingGizmoRef.current = event.value;
      if (event.value) {
        wasDraggingGizmoRef.current = true;
      } else {
        const obj = transformControls.object;
        if (obj) {
          obj.updateMatrixWorld(true);
          obj.userData.worldBox = new THREE.Box3().setFromObject(obj);
          renderer.shadowMap.needsUpdate = true;
          if (onUpdateStagedItemsRef.current) {
            onUpdateStagedItemsRef.current((prev) =>
              prev.map((item) =>
                item.instanceId === obj.userData.instanceId
                  ? {
                      ...item,
                      position: { x: obj.position.x, y: obj.position.y, z: obj.position.z },
                      rotation: { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z },
                      scale: { x: obj.scale.x, y: obj.scale.y, z: obj.scale.z }
                    }
                  : item
              )
            );
          }
        }
        setTimeout(() => {
          wasDraggingGizmoRef.current = false;
        }, 150);
      }
    });

    transformControls.addEventListener('objectChange', () => {
      const obj = transformControls.object;
      if (!obj) return;
      if (transformControls.getMode() === 'translate') {
        obj.position.y = 0;
      }
      renderer.shadowMap.needsUpdate = true;
    });

    // Keyboard controls for 3D Home Walkthrough (WASD + Arrow Keys)
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysPressed.current.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysPressed.current.backward = true;
          break;
        case 'KeyA':
          keysPressed.current.strafeLeft = true;
          break;
        case 'KeyD':
          keysPressed.current.strafeRight = true;
          break;
        case 'ArrowLeft':
          keysPressed.current.turnLeft = true;
          break;
        case 'ArrowRight':
          keysPressed.current.turnRight = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysPressed.current.sprint = true;
          break;
        default:
          break;
      }
    };

    const onKeyUp = (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysPressed.current.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysPressed.current.backward = false;
          break;
        case 'KeyA':
          keysPressed.current.strafeLeft = false;
          break;
        case 'KeyD':
          keysPressed.current.strafeRight = false;
          break;
        case 'ArrowLeft':
          keysPressed.current.turnLeft = false;
          break;
        case 'ArrowRight':
          keysPressed.current.turnRight = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysPressed.current.sprint = false;
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const time = performance.now();
      const delta = Math.min((time - prevTime.current) / 1000, 0.08);
      prevTime.current = time;

      if (viewModeRef.current === 'walkthrough') {
        const keys = keysPressed.current;

        // Smooth glide to clicked room position if active
        if (targetGlidePos.current) {
          playerPos.current.lerp(targetGlidePos.current, Math.min(1, delta * 5.5));
          if (playerPos.current.distanceTo(targetGlidePos.current) < 0.05) {
            playerPos.current.copy(targetGlidePos.current);
            targetGlidePos.current = null;
          }
        }

        // Arrow Left / Right smooth turning when not pointer-locked or anytime
        const turnSpeed = 1.65;
        if (keys.turnLeft) {
          walkYaw.current += turnSpeed * delta;
        }
        if (keys.turnRight) {
          walkYaw.current -= turnSpeed * delta;
        }

        if (!pointerControls.isLocked) {
          const euler = new THREE.Euler(walkPitch.current, walkYaw.current, 0, 'YXZ');
          camera.quaternion.setFromEuler(euler);
        } else {
          // Keep walkYaw synced with pointer lock camera orientation
          const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
          walkYaw.current = euler.y;
          walkPitch.current = euler.x;
          if (keys.turnLeft) {
            euler.y += turnSpeed * delta;
            camera.quaternion.setFromEuler(euler);
          }
          if (keys.turnRight) {
            euler.y -= turnSpeed * delta;
            camera.quaternion.setFromEuler(euler);
          }
        }

        // Smooth velocity damping
        const vel = velocity.current;
        vel.x -= vel.x * 11.0 * delta;
        vel.z -= vel.z * 11.0 * delta;

        const baseSpeed = keys.sprint ? 5.2 : 3.1;
        if (keys.forward) {
          vel.z += baseSpeed * 11.0 * delta;
          targetGlidePos.current = null;
        }
        if (keys.backward) {
          vel.z -= baseSpeed * 11.0 * delta;
          targetGlidePos.current = null;
        }
        if (keys.strafeLeft) {
          vel.x -= baseSpeed * 11.0 * delta;
          targetGlidePos.current = null;
        }
        if (keys.strafeRight) {
          vel.x += baseSpeed * 11.0 * delta;
          targetGlidePos.current = null;
        }

        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() > 0.0001) forward.normalize();

        const right = new THREE.Vector3();
        right.crossVectors(camera.up, forward).negate().normalize();

        const dispX = (right.x * vel.x + forward.x * vel.z) * delta;
        const dispZ = (right.z * vel.x + forward.z * vel.z) * delta;

        if (Math.abs(dispX) > 0.0001 || Math.abs(dispZ) > 0.0001) {
          const wallColliders = homeGroupRef.current?.userData?.colliders || [];
          const colliders = [...wallColliders];
          if (furnitureGroupRef.current) {
            for (const item of furnitureGroupRef.current.children) {
              if (item.userData?.productId === 'persian_area_rug') continue;
              if (!item.userData.worldBox) {
                item.updateMatrixWorld(true);
                item.userData.worldBox = new THREE.Box3().setFromObject(item);
              }
              colliders.push(item.userData.worldBox);
            }
          }
          const playerRadius = 0.24;

          const testPosX = playerPos.current.x + dispX;
          const playerBoxX = new THREE.Box3(
            new THREE.Vector3(testPosX - playerRadius, 0.25, playerPos.current.z - playerRadius),
            new THREE.Vector3(testPosX + playerRadius, 1.85, playerPos.current.z + playerRadius)
          );
          if (!colliders.some((col) => col.intersectsBox(playerBoxX))) {
            playerPos.current.x = testPosX;
          } else {
            vel.x = 0;
          }

          const testPosZ = playerPos.current.z + dispZ;
          const playerBoxZ = new THREE.Box3(
            new THREE.Vector3(playerPos.current.x - playerRadius, 0.25, testPosZ - playerRadius),
            new THREE.Vector3(playerPos.current.x + playerRadius, 1.85, testPosZ + playerRadius)
          );
          if (!colliders.some((col) => col.intersectsBox(playerBoxZ))) {
            playerPos.current.z = testPosZ;
          } else {
            vel.z = 0;
          }
        }

        playerPos.current.y = 1.65;
        camera.position.copy(playerPos.current);
      } else {
        orbitControls.update();
      }

      if (renderQualityRef.current === 'studio' && composerRef.current) {
        composerRef.current.render();
      } else {
        renderer.render(scene, camera);
      }
    };
    animate();

    const resizeObserver = new ResizeObserver(() => {
      if (!container || !renderer || !camera) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      if (newWidth === 0 || newHeight === 0) return;

      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
      composerRef.current?.setSize(newWidth, newHeight);
      gtaoPassRef.current?.setSize(newWidth, newHeight);
      bloomPassRef.current?.setSize(newWidth, newHeight);
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      cancelAnimationFrame(animationFrameId);
      transformControls.dispose();
      orbitControls.dispose();
      pointerControls.dispose();
      gtaoPass.dispose();
      bloomPass.dispose();
      composer.dispose();
      msaaTarget.dispose();
      envRT.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      if (scene.background && scene.background.isTexture) {
        scene.background.dispose();
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild Architectural Home Geometry when project structure changes
  const projectKey = JSON.stringify({
    exterior: project?.exterior,
    rooms: project?.rooms?.map((r) => ({
      id: r.id,
      name: r.name,
      w: r.width,
      l: r.length,
      h: r.wallHeight,
      t: r.wallThickness,
      pos: r.position,
      rot: r.rotation,
      fl: r.flooring,
      fin: r.wallFinishes,
      fc: r.falseCeiling,
      doors: r.doors,
      win: r.windows
    }))
  });

  useEffect(() => {
    const scene = sceneRef.current;
    const currentProject = projectRef.current;
    if (!scene || !currentProject) return;

    if (homeGroupRef.current) {
      scene.remove(homeGroupRef.current);
      homeGroupRef.current.traverse((child) => {
        if (child.isMesh || child.isLineSegments) {
          child.geometry?.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m?.dispose());
          } else if (child.material) {
            child.material.dispose();
          }
        }
        if (child.isLight && child.shadow?.map) {
          child.shadow.map.dispose();
        }
      });
      homeGroupRef.current = null;
    }

    if (gridHelperRef.current) {
      scene.remove(gridHelperRef.current);
      gridHelperRef.current.geometry?.dispose();
      gridHelperRef.current.material?.dispose();
      gridHelperRef.current = null;
    }

    const showRoofNow = viewModeRef.current === 'exterior' || viewModeRef.current === 'walkthrough';
    const showCeilNow = viewModeRef.current === 'exterior' || viewModeRef.current === 'walkthrough'
      ? true
      : showCeilingRef.current;

    const newHome = generateHomeLayout(currentProject, showCeilNow, showLabelsRef.current, showRoofNow);
    homeGroupRef.current = newHome;
    scene.add(newHome);

    const bbox = new THREE.Box3().setFromObject(newHome);
    const size = new THREE.Vector3();
    bbox.getSize(size);
    const center = new THREE.Vector3();
    bbox.getCenter(center);

    const maxDim = Math.max(18, Math.max(size.x, size.z) * 1.4);
    const gridHelper = new THREE.GridHelper(maxDim, Math.round(maxDim), 0xa8a29e, 0xd6d3cd);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.2;
    gridHelper.position.set(center.x, -0.225, center.z);
    gridHelperRef.current = gridHelper;
    scene.add(gridHelper);

    if (groundPlaneRef.current) {
      groundPlaneRef.current.position.set(center.x, -0.23, center.z);
    }

    fitSunShadowToBounds(lightsRef.current.sunLight, newHome);
    applyLightingMood(scene, rendererRef.current, lightsRef.current, lightingMoodRef.current, newHome);
    if (rendererRef.current) {
      rendererRef.current.shadowMap.needsUpdate = true;
    }

    if (orbitControlsRef.current && cameraRef.current && !cameraRef.current.userData.hasFramedInitial) {
      const span = Math.max(11, Math.max(size.x, size.z) * 0.72);
      orbitControlsRef.current.target.set(center.x + 0.5, 1.3, center.z + 1.0);
      cameraRef.current.position.set(center.x - span * 0.65, span * 0.52 + 2.2, center.z + span * 1.05);
      cameraRef.current.userData.hasFramedInitial = true;
      orbitControlsRef.current.update();
    }
  }, [projectKey]);

  // Synchronize View Mode (Exterior / Interior / Bird's-Eye / Walkthrough)
  useEffect(() => {
    const camera = cameraRef.current;
    const orbitControls = orbitControlsRef.current;
    const pointerControls = pointerControlsRef.current;
    const homeGroup = homeGroupRef.current;
    if (!camera || !orbitControls) return;

    // Update Roof & Ceiling Visibility cleanly
    if (homeGroup) {
      const shouldShowRoof = viewMode === 'exterior' || viewMode === 'walkthrough';
      const shouldShowCeil = viewMode === 'exterior' || viewMode === 'walkthrough' ? true : showCeilingRef.current;
      homeGroup.traverse((child) => {
        if (child.userData?.type === 'roof') {
          child.visible = shouldShowRoof;
        }
        if (child.userData?.type === 'ceiling') {
          child.visible = shouldShowCeil;
        }
      });
    }

    if (viewMode === 'walkthrough') {
      transformControlsRef.current?.detach();
      onSelectFurnitureRef.current?.(null);
      orbitControls.enabled = false;
      const spawn = getExteriorEntranceSpawn(projectRef.current);
      playerPos.current.copy(spawn.pos);
      targetGlidePos.current = null;
      walkYaw.current = spawn.yaw;
      walkPitch.current = -0.02;
      camera.position.copy(spawn.pos);
      camera.quaternion.setFromEuler(new THREE.Euler(walkPitch.current, walkYaw.current, 0, 'YXZ'));
      queueMicrotask(() => setWalkthroughRoomId('exterior'));
      return;
    }

    if (pointerControls?.isLocked) {
      pointerControls.unlock();
    }
    orbitControls.enabled = true;

    if (!homeGroup) return;
    const bbox = new THREE.Box3().setFromObject(homeGroup);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bbox.getSize(size);
    bbox.getCenter(center);
    const span = Math.max(10, Math.max(size.x, size.z) * 0.68);

    if (viewMode === 'exterior') {
      camera.position.set(center.x - span * 0.58, span * 0.45 + 2.4, center.z + span * 1.02);
      orbitControls.target.set(center.x + 0.6, 1.3, center.z + 0.8);
    } else if (viewMode === 'birdeye') {
      camera.position.set(center.x - span * 0.48, span * 0.98 + 3.2, center.z + span * 0.72);
      orbitControls.target.set(center.x, 0.5, center.z);
    } else if (viewMode === 'interior') {
      const rooms = projectRef.current?.rooms || [];
      const targetRoom = rooms.find((r) => r.id === selectedRoomIdRef.current) || rooms[0];
      if (targetRoom) {
        const b = getRoomBounds(targetRoom);
        camera.position.set(b.cx - b.W * 0.34, 1.75, b.cz + b.L * 0.36);
        orbitControls.target.set(b.cx + b.W * 0.08, 1.1, b.cz - b.L * 0.15);
      }
    }
    camera.lookAt(orbitControls.target);
    orbitControls.update();
    if (rendererRef.current) {
      rendererRef.current.shadowMap.needsUpdate = true;
    }
  }, [viewMode]);

  // Apply Lighting Mood dynamically
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!scene || !renderer) return;
    applyLightingMood(scene, renderer, lightsRef.current, lightingMood, homeGroupRef.current);
    if (groundPlaneRef.current) {
      groundPlaneRef.current.material.color.setHex(
        lightingMood === 'evening' ? 0x313a48 : lightingMood === 'golden' ? 0xc2b29f : 0xd4cfc5
      );
    }
    renderer.shadowMap.needsUpdate = true;
  }, [lightingMood]);

  // Synchronize Ceiling Visibility
  useEffect(() => {
    if (!homeGroupRef.current) return;
    const effective = viewMode === 'exterior' || viewMode === 'walkthrough' ? true : showCeiling;
    homeGroupRef.current.traverse((child) => {
      if (child.userData?.type === 'ceiling') {
        child.visible = effective;
      }
    });
    if (rendererRef.current) {
      rendererRef.current.shadowMap.needsUpdate = true;
    }
  }, [showCeiling, viewMode]);

  // Synchronize Room Label Visibility
  useEffect(() => {
    if (!homeGroupRef.current) return;
    homeGroupRef.current.traverse((child) => {
      if (child.userData?.type === 'roomLabel') {
        child.visible = showLabels;
      }
    });
  }, [showLabels]);

  // Highlight Selected Wall
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (wallHighlightMeshRef.current) {
      scene.remove(wallHighlightMeshRef.current);
      wallHighlightMeshRef.current.geometry?.dispose();
      wallHighlightMeshRef.current.material?.dispose();
      wallHighlightMeshRef.current = null;
    }
    if (!selectedWall || !homeGroupRef.current) return;

    let targetMesh = null;
    homeGroupRef.current.traverse((child) => {
      if (
        child.userData?.type === 'wall' &&
        child.userData?.roomId === selectedWall.roomId &&
        child.userData?.wallSide === selectedWall.wallSide
      ) {
        targetMesh = child;
      }
    });

    if (targetMesh) {
      targetMesh.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(targetMesh);
      const boxSize = new THREE.Vector3();
      box.getSize(boxSize);
      const boxCenter = new THREE.Vector3();
      box.getCenter(boxCenter);

      const outlineGeo = new THREE.BoxGeometry(boxSize.x * 1.02, boxSize.y * 1.02, boxSize.z * 1.02);
      const outlineMat = new THREE.MeshBasicMaterial({
        color: 0x4a6e8a,
        wireframe: true,
        transparent: true,
        opacity: 0.85
      });
      const highlight = new THREE.Mesh(outlineGeo, outlineMat);
      highlight.position.copy(boxCenter);
      scene.add(highlight);
      wallHighlightMeshRef.current = highlight;
    }
  }, [selectedWall, projectKey]);

  // Highlight Selected Room subtle floor outline
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (roomHighlightMeshRef.current) {
      scene.remove(roomHighlightMeshRef.current);
      roomHighlightMeshRef.current.geometry?.dispose();
      roomHighlightMeshRef.current.material?.dispose();
      roomHighlightMeshRef.current = null;
    }
    if (!selectedRoomId || viewMode === 'walkthrough' || viewMode === 'exterior') return;
    const room = project?.rooms?.find((r) => r.id === selectedRoomId);
    if (!room) return;
    const b = getRoomBounds(room);
    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(b.W - 0.04, 0.04, b.L - 0.04));
    const mat = new THREE.LineBasicMaterial({ color: 0x4a6e8a, transparent: true, opacity: 0.75 });
    const line = new THREE.LineSegments(geo, mat);
    line.position.set(b.cx, 0.025, b.cz);
    scene.add(line);
    roomHighlightMeshRef.current = line;
  }, [selectedRoomId, project?.rooms, viewMode]);

  // Synchronize Staged Furniture Meshes & Material Overrides
  const furnitureSignature = JSON.stringify(
    stagedItems.map((i) => ({
      id: i.instanceId,
      pid: i.productId,
      ov: i.materialOverrides || null
    }))
  );

  useEffect(() => {
    const group = furnitureGroupRef.current;
    if (!group) return;

    if (transformControlsRef.current && !selectedFurnitureId) {
      transformControlsRef.current.detach();
    }

    const existingMap = new Map(group.children.map((c) => [c.userData.instanceId, c]));
    const targetIds = new Set(stagedItems.map((i) => i.instanceId));

    let needFullRebuild = existingMap.size !== targetIds.size;
    if (!needFullRebuild) {
      for (const item of stagedItems) {
        const mesh = existingMap.get(item.instanceId);
        if (!mesh) {
          needFullRebuild = true;
          break;
        }
        const prevOv = JSON.stringify(mesh.userData.materialOverrides || null);
        const nextOv = JSON.stringify(item.materialOverrides || null);
        if (prevOv !== nextOv) {
          applyFurnitureMaterialOverrides(mesh, item.materialOverrides || {});
          mesh.userData.materialOverrides = item.materialOverrides || null;
        }
        // Sync position/rotation/scale if modified from Inspector
        mesh.position.set(item.position.x, item.position.y || 0, item.position.z);
        if (item.rotation) mesh.rotation.set(item.rotation.x || 0, item.rotation.y || 0, item.rotation.z || 0);
        if (item.scale) mesh.scale.set(item.scale.x || 1, item.scale.y || 1, item.scale.z || 1);
        mesh.updateMatrixWorld(true);
        mesh.userData.worldBox = new THREE.Box3().setFromObject(mesh);
      }
    }

    if (needFullRebuild) {
      while (group.children.length > 0) {
        const child = group.children[0];
        group.remove(child);
        child.traverse((c) => {
          if (c.isMesh) c.geometry?.dispose();
        });
      }

      stagedItems.forEach((item) => {
        const catEntry = catalog.find((c) => c.id === item.productId);
        const typeId = item.productId || catEntry?.modelId || item.modelId || item.id;
        const mesh = createFurnitureMesh(typeId, item.materialOverrides);
        mesh.userData.instanceId = item.instanceId;
        mesh.userData.name = item.name;
        mesh.userData.productId = item.productId;
        mesh.userData.materialOverrides = item.materialOverrides || null;
        mesh.position.set(item.position.x, item.position.y || 0, item.position.z);
        if (item.rotation) mesh.rotation.set(item.rotation.x, item.rotation.y, item.rotation.z);
        if (item.scale) mesh.scale.set(item.scale.x, item.scale.y, item.scale.z);
        group.add(mesh);
        mesh.updateMatrixWorld(true);
        mesh.userData.worldBox = new THREE.Box3().setFromObject(mesh);

        if (catEntry?.glbUrl) {
          setLoadingAssetCount((n) => n + 1);
          loadGLBModel(catEntry.glbUrl, catEntry.dimensions, rendererRef.current).then((glbMesh) => {
            setLoadingAssetCount((n) => Math.max(0, n - 1));
            if (!glbMesh || !group.children.includes(mesh)) return;
            glbMesh.userData = { ...mesh.userData };
            glbMesh.position.copy(mesh.position);
            glbMesh.rotation.copy(mesh.rotation);
            glbMesh.scale.copy(mesh.scale);
            group.remove(mesh);
            mesh.traverse((c) => {
              if (c.isMesh) c.geometry?.dispose();
            });
            group.add(glbMesh);
            if (selectedFurnitureId === item.instanceId && viewModeRef.current !== 'walkthrough') {
              transformControlsRef.current?.attach(glbMesh);
            }
          });
        }
      });
    }

    if (selectedFurnitureId && viewModeRef.current !== 'walkthrough') {
      const selectedMesh = group.children.find((c) => c.userData.instanceId === selectedFurnitureId);
      if (selectedMesh) {
        transformControlsRef.current?.attach(selectedMesh);
      } else {
        transformControlsRef.current?.detach();
      }
    }
    if (rendererRef.current) {
      rendererRef.current.shadowMap.needsUpdate = true;
    }
  }, [furnitureSignature, stagedItems, selectedFurnitureId, catalog]);

  // Gizmo Sync
  useEffect(() => {
    if (transformControlsRef.current) {
      transformControlsRef.current.setMode(gizmoMode);
    }
  }, [gizmoMode]);

  useEffect(() => {
    if (transformControlsRef.current) {
      if (snapEnabled) {
        transformControlsRef.current.setTranslationSnap(0.15);
        transformControlsRef.current.setRotationSnap(THREE.MathUtils.degToRad(15));
        transformControlsRef.current.setScaleSnap(0.05);
      } else {
        transformControlsRef.current.setTranslationSnap(null);
        transformControlsRef.current.setRotationSnap(null);
        transformControlsRef.current.setScaleSnap(null);
      }
    }
  }, [snapEnabled]);

  // Smoothly navigate to a room in Walkthrough or Interior View
  const handleNavigateToRoom = (roomId) => {
    if (roomId === 'exterior') {
      setWalkthroughRoomId('exterior');
      const spawn = getExteriorEntranceSpawn(project);
      targetGlidePos.current = spawn.pos.clone();
      walkYaw.current = spawn.yaw;
      walkPitch.current = -0.02;
      return;
    }

    const room = project?.rooms?.find((r) => r.id === roomId);
    if (!room) return;
    onSelectRoom?.(room.id);
    setWalkthroughRoomId(room.id);
    const b = getRoomBounds(room);

    if (viewMode === 'walkthrough') {
      targetGlidePos.current = new THREE.Vector3(b.cx, 1.65, b.cz + Math.min(0.6, b.L * 0.2));
      walkYaw.current = 0;
      walkPitch.current = -0.04;
    } else if (cameraRef.current && orbitControlsRef.current) {
      cameraRef.current.position.set(b.cx - b.W * 0.34, 1.85, b.cz + b.L * 0.36);
      orbitControlsRef.current.target.set(b.cx, 0.9, b.cz);
      cameraRef.current.lookAt(orbitControlsRef.current.target);
      orbitControlsRef.current.update();
    }
  };

  // Mouse handlers (Supports both Walkthrough mouse-drag look AND Orbit click-picking)
  const handleCanvasPointerDown = (e) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    if (viewMode === 'walkthrough' && !isPointerLocked) {
      isMouseLooking.current = true;
      lastMouseLook.current = { x: e.clientX, y: e.clientY };
      return;
    }
    if (transformControlsRef.current?.axis) {
      isDraggingGizmoRef.current = true;
    }
  };

  const handleCanvasPointerMove = (e) => {
    if (viewMode === 'walkthrough' && isMouseLooking.current && !isPointerLocked) {
      const dx = e.clientX - lastMouseLook.current.x;
      const dy = e.clientY - lastMouseLook.current.y;
      lastMouseLook.current = { x: e.clientX, y: e.clientY };
      walkYaw.current -= dx * 0.0045;
      walkPitch.current = Math.max(-1.1, Math.min(1.1, walkPitch.current - dy * 0.0045));
    }
  };

  const handleCanvasPointerUp = (e) => {
    isMouseLooking.current = false;
    if (viewMode === 'walkthrough') return;
    if (isDraggingGizmoRef.current || wasDraggingGizmoRef.current) return;
    if (transformControlsRef.current?.axis) return;

    const dx = Math.abs(e.clientX - pointerDownPosRef.current.x);
    const dy = Math.abs(e.clientY - pointerDownPosRef.current.y);
    if (dx > 6 || dy > 6) return;

    const container = mountRef.current;
    if (!container || !cameraRef.current) return;
    const rect = container.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = raycasterRef.current;
    raycaster.setFromCamera(mouse, cameraRef.current);

    const gizmoHelper = sceneRef.current?.getObjectByName('TransformGizmoHelper');
    if (gizmoHelper && transformControlsRef.current?.object) {
      const gizmoHits = raycaster.intersectObject(gizmoHelper, true);
      if (gizmoHits.length > 0) return;
    }

    const furnHits = raycaster.intersectObjects(furnitureGroupRef.current.children, true);
    if (furnHits.length > 0) {
      let current = furnHits[0].object;
      while (current.parent && current.parent !== furnitureGroupRef.current) {
        current = current.parent;
      }
      if (current.userData?.instanceId) {
        onSelectFurniture?.(current.userData.instanceId);
        onSelectWall?.(null);
        return;
      }
    }

    if (homeGroupRef.current) {
      const hits = raycaster.intersectObject(homeGroupRef.current, true);
      if (hits.length > 0) {
        const wallObj = hits.find((h) => h.object.userData?.type === 'wall');
        if (wallObj) {
          const { roomId, wallSide, roomName } = wallObj.object.userData;
          onSelectWall?.({ roomId, wallSide, roomName });
          onSelectRoom?.(roomId);
          onSelectFurniture?.(null);
          return;
        }
        const floorObj = hits.find((h) => h.object.userData?.type === 'floor');
        if (floorObj?.object?.userData?.roomId) {
          onSelectRoom?.(floorObj.object.userData.roomId);
          onSelectFurniture?.(null);
          onSelectWall?.(null);
          return;
        }
      }
    }

    onSelectFurniture?.(null);
    onSelectWall?.(null);
  };

  // Drag-and-Drop Furniture OR Rooms onto 3D Scene
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    dragCounterRef.current += 1;
    const isRoom = Boolean(getDraggingRoomTemplate()) || Array.from(e.dataTransfer.types || []).includes('application/room-template');
    setDragLabel(isRoom ? '📍 Drop on floor to place & connect room' : '📍 Drop onto floor to place furniture');
    setIsDragOverCanvas(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragOverCanvas) setIsDragOverCanvas(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0;
      setIsDragOverCanvas(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    dragCounterRef.current = 0;
    setIsDragOverCanvas(false);

    const container = mountRef.current;
    if (!container || !cameraRef.current) return;
    const rect = container.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = raycasterRef.current;
    raycaster.setFromCamera(mouse, cameraRef.current);
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const intersectPoint = new THREE.Vector3();
    const hit = raycaster.ray.intersectPlane(floorPlane, intersectPoint);
    const spawnPos = hit && Math.abs(intersectPoint.x) < 40 && Math.abs(intersectPoint.z) < 40
      ? intersectPoint
      : new THREE.Vector3(orbitControlsRef.current?.target.x || 0, 0, orbitControlsRef.current?.target.z || 0);

    // Check Room Template drop first
    let roomTemplate = getDraggingRoomTemplate();
    try {
      const rawRoom = e.dataTransfer.getData('application/room-template');
      if (rawRoom) roomTemplate = JSON.parse(rawRoom);
    } catch {
      // ignore
    }
    if (roomTemplate) {
      setDraggingRoomTemplate(null);
      onDropNewRoomOnFloor?.(roomTemplate, { x: spawnPos.x, z: spawnPos.z });
      return;
    }

    let productId = e.dataTransfer.getData('text/plain');
    if (!productId) {
      try {
        const json = JSON.parse(e.dataTransfer.getData('application/json'));
        productId = json?.productId || json?.id;
      } catch {
        // ignore
      }
    }
    if (!productId) return;
    onAddFurnitureToScene?.(productId, spawnPos);
  };

  const selectedItemData = stagedItems.find((i) => i.instanceId === selectedFurnitureId);

  const handleRotate90 = () => {
    const mesh = furnitureGroupRef.current?.children.find(
      (c) => c.userData.instanceId === selectedFurnitureId
    );
    if (!mesh) return;
    mesh.rotation.y += Math.PI / 2;
    onUpdateStagedItems?.((prev) =>
      prev.map((i) =>
        i.instanceId === selectedFurnitureId
          ? { ...i, rotation: { ...i.rotation, y: mesh.rotation.y } }
          : i
      )
    );
  };

  const handleDuplicate = () => {
    if (!selectedItemData || !onAddFurnitureToScene) return;
    const newPos = {
      x: selectedItemData.position.x + 0.4,
      y: 0,
      z: selectedItemData.position.z + 0.4
    };
    onAddFurnitureToScene(selectedItemData.productId, newPos);
  };

  const handleDeleteSelected = () => {
    if (!selectedFurnitureId || !onUpdateStagedItems) return;
    transformControlsRef.current?.detach();
    onUpdateStagedItems((prev) => prev.filter((i) => i.instanceId !== selectedFurnitureId));
    onSelectFurniture?.(null);
  };

  return (
    <div className="viewer-3d-wrapper">
      {/* Top Floating Viewport Controls */}
      <div className="viewport-overlay-controls">
        {/* View Mode Selector */}
        <div className="mode-toggle-group">
          {[
            { id: 'exterior', label: 'Exterior View', icon: '🏡' },
            { id: 'interior', label: 'Interior View', icon: '🛋️' },
            { id: 'floorplan', label: 'Floor Plan', icon: '📐' },
            { id: 'birdeye', label: "Bird's-Eye", icon: '🦅' },
            { id: 'walkthrough', label: '3D Walkthrough', icon: '🚶' }
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              className={`btn-mode ${viewMode === m.id ? 'active' : ''}`}
              onClick={() => onChangeViewMode?.(m.id)}
            >
              <span>{m.icon}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Lighting Mood & Render Quality */}
        <div className="render-mood-bar">
          {LIGHTING_MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`btn-view ${lightingMood === m.id ? 'active' : ''}`}
              onClick={() => setLightingMood(m.id)}
              title={`Switch lighting mood to ${m.label}`}
            >
              {m.icon} {m.label}
            </button>
          ))}
          <span className="mood-sep" />
          <button
            type="button"
            className={`btn-view ${renderQuality === 'studio' ? 'active' : ''}`}
            onClick={() => setRenderQuality((q) => (q === 'studio' ? 'standard' : 'studio'))}
            title="Toggle Studio AO & Soft Bloom Post-Processing"
          >
            ✨ {renderQuality === 'studio' ? 'Studio AO' : 'Fast'}
          </button>
          <button
            type="button"
            className={`btn-view ${showLabels ? 'active' : ''}`}
            onClick={() => setShowLabels((v) => !v)}
            title="Toggle floor area labels"
          >
            🏷️ Labels
          </button>
        </div>
      </div>

      {loadingAssetCount > 0 && (
        <div className="asset-loading-pill">
          <span className="spinner-dot" />
          <span>Loading 3D asset ({loadingAssetCount})...</span>
        </div>
      )}

      {/* 3D WebGL Canvas */}
      <div
        ref={mountRef}
        className={`threejs-canvas-container ${isDragOverCanvas ? 'drag-over-active' : ''}`}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerLeave={() => { isMouseLooking.current = false; }}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isDragOverCanvas && (
          <div className="canvas-drag-indicator">
            <span>{dragLabel}</span>
          </div>
        )}
      </div>

      {/* Floating 3D Transform Gizmo HUD Toolbar */}
      {viewMode !== 'walkthrough' && selectedItemData && (
        <FurnitureGizmoToolbar
          selectedItem={selectedItemData}
          gizmoMode={gizmoMode}
          onChangeMode={setGizmoMode}
          onRotate90={handleRotate90}
          onDuplicate={handleDuplicate}
          onDelete={handleDeleteSelected}
          onDeselect={() => {
            transformControlsRef.current?.detach();
            onSelectFurniture?.(null);
          }}
          snapEnabled={snapEnabled}
          onToggleSnap={() => setSnapEnabled((prev) => !prev)}
        />
      )}

      {/* 3D Home Walkthrough Room Navigator & Controls HUD */}
      {viewMode === 'walkthrough' && (
        <>
          {isPointerLocked && (
            <div className="fps-crosshair">
              <div className="crosshair-dot" />
            </div>
          )}

          {/* Room Navigation Panel */}
          <div className="walkthrough-room-nav">
            <span className="wt-nav-label">Navigate:</span>
            <button
              type="button"
              className={`wt-room-pill ${walkthroughRoomId === 'exterior' ? 'active' : ''}`}
              onClick={() => handleNavigateToRoom('exterior')}
            >
              🏡 Exterior Entrance
            </button>
            {(project?.rooms || []).map((r) => (
              <button
                key={r.id}
                type="button"
                className={`wt-room-pill ${walkthroughRoomId === r.id ? 'active' : ''}`}
                onClick={() => handleNavigateToRoom(r.id)}
              >
                {r.name}
              </button>
            ))}
          </div>

          {/* Bottom Walkthrough Control Bar */}
          <div className="walkthrough-controls-hud">
            <span className="wt-key-hint">
              <strong>W / A / S / D</strong> or <strong>Arrows</strong>: Move &amp; Turn ·{' '}
              <strong>Drag Mouse</strong>: Look Around
            </span>
            <div className="wt-hud-btns">
              {!isPointerLocked ? (
                <button
                  type="button"
                  className="btn-wt-action"
                  onClick={() => pointerControlsRef.current?.lock()}
                >
                  🎯 Lock Mouse (ESC to Release)
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-wt-action"
                  onClick={() => pointerControlsRef.current?.unlock()}
                >
                  🔓 Release Mouse (ESC)
                </button>
              )}
              <button
                type="button"
                className="btn-wt-exit"
                onClick={() => onChangeViewMode?.('exterior')}
              >
                Exit to Exterior
              </button>
              <button
                type="button"
                className="btn-wt-exit secondary"
                onClick={() => onChangeViewMode?.('floorplan')}
              >
                Floor Plan
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
