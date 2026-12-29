import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGalleryStore } from '../store/useGalleryStore';
import {
  ENTRANCE_SPAWN,
  EXTERIOR_CAMERA,
  PLAYER,
  RADIAL_COLLIDERS,
  STATIC_COLLIDERS,
  getAreaLabel,
  getFloorHeight,
} from './galleryLayout';
import { PAINTINGS } from '../data/paintings';

// Module 3: First-person camera, WASD movement, Shift sprint, PointerLock + drag-to-look,
// AABB & radial collision detection, stair elevation, entrance transition, and proximity detection.

const PROXIMITY_RADIUS = 5.1;

function resolveCollisions(x, z, r) {
  let nx = x;
  let nz = z;

  // Resolve against AABB walls & blocks
  for (let i = 0; i < STATIC_COLLIDERS.length; i++) {
    const [minX, maxX, minZ, maxZ] = STATIC_COLLIDERS[i];
    const closestX = Math.max(minX, Math.min(nx, maxX));
    const closestZ = Math.max(minZ, Math.min(nz, maxZ));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < r * r) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = r - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      } else {
        // Inside box fallback: push out along nearest edge
        const dLeft = Math.abs(nx - minX);
        const dRight = Math.abs(maxX - nx);
        const dTop = Math.abs(nz - minZ);
        const dBottom = Math.abs(maxZ - nz);
        const m = Math.min(dLeft, dRight, dTop, dBottom);
        if (m === dLeft) nx = minX - r;
        else if (m === dRight) nx = maxX + r;
        else if (m === dTop) nz = minZ - r;
        else nz = maxZ + r;
      }
    }
  }

  // Soft radial sliding around fountain, statues, and pillars
  for (let i = 0; i < RADIAL_COLLIDERS.length; i++) {
    const c = RADIAL_COLLIDERS[i];
    const dx = nx - c.x;
    const dz = nz - c.z;
    const minDist = c.r + r;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      nx += (dx / dist) * push;
      nz += (dz / dist) * push;
    }
  }

  return [nx, nz];
}

export function PlayerController() {
  const { camera, gl } = useThree();

  const mode = useGalleryStore((s) => s.mode);
  const setMode = useGalleryStore((s) => s.setMode);
  const setPointerLocked = useGalleryStore((s) => s.setPointerLocked);
  const setNearbyPainting = useGalleryStore((s) => s.setNearbyPainting);
  const setCurrentArea = useGalleryStore((s) => s.setCurrentArea);
  const resetTrigger = useGalleryStore((s) => s.resetTrigger);
  const teleportTarget = useGalleryStore((s) => s.teleportTarget);
  const setTeleportTarget = useGalleryStore((s) => s.setTeleportTarget);
  const enterTrigger = useGalleryStore((s) => s.enterTrigger);

  const keys = useRef({});
  const yaw = useRef(ENTRANCE_SPAWN.yaw);
  const pitch = useRef(ENTRANCE_SPAWN.pitch);
  const enterProgress = useRef(0);
  const dragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const currentAreaRef = useRef('Exterior Courtyard');
  const nearbyIdRef = useRef(null);

  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const moveVec = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());

  // Initialize camera at exterior entrance
  useEffect(() => {
    camera.rotation.order = 'YXZ';
    camera.position.set(...EXTERIOR_CAMERA.position);
    camera.lookAt(...EXTERIOR_CAMERA.lookAt);
  }, [camera]);

  // Reset camera to entrance inside gallery
  useEffect(() => {
    if (resetTrigger === 0) return;
    camera.position.set(...ENTRANCE_SPAWN.position);
    yaw.current = ENTRANCE_SPAWN.yaw;
    pitch.current = ENTRANCE_SPAWN.pitch;
    camera.rotation.set(pitch.current, yaw.current, 0);
    setMode('interior');
  }, [resetTrigger, camera, setMode]);

  // Handle quick wing teleport
  useEffect(() => {
    if (!teleportTarget) return;
    camera.position.set(...teleportTarget.pos);
    yaw.current = teleportTarget.yaw ?? 0;
    pitch.current = teleportTarget.pitch ?? 0;
    camera.rotation.set(pitch.current, yaw.current, 0);
    setTeleportTarget(null);
  }, [teleportTarget, camera, setTeleportTarget]);

  // Restart cinematic entrance transition
  useEffect(() => {
    if (enterTrigger === 0) return;
    enterProgress.current = 0;
  }, [enterTrigger]);

  // Keyboard & mouse listeners (supports both Pointer Lock and smooth drag-to-look)
  useEffect(() => {
    const dom = gl.domElement;

    const onKeyDown = (e) => {
      keys.current[e.code] = true;
      if (e.code === 'KeyR' && useGalleryStore.getState().mode === 'interior') {
        useGalleryStore.getState().triggerReset();
      }
      if (e.code === 'Escape') {
        const s = useGalleryStore.getState();
        if (s.selectedPainting) s.setSelectedPainting(null);
        else if (s.contactOpen) s.setContactOpen(false);
      }
    };

    const onKeyUp = (e) => {
      keys.current[e.code] = false;
    };

    const onMouseMove = (e) => {
      const state = useGalleryStore.getState();
      if (state.mode !== 'interior' || state.selectedPainting || state.contactOpen) return;

      if (document.pointerLockElement === dom) {
        yaw.current -= e.movementX * 0.0022;
        pitch.current -= e.movementY * 0.0022;
        pitch.current = Math.max(-1.05, Math.min(1.05, pitch.current));
      } else if (dragging.current) {
        const dx = e.clientX - lastMouse.current.x;
        const dy = e.clientY - lastMouse.current.y;
        lastMouse.current = { x: e.clientX, y: e.clientY };
        yaw.current -= dx * 0.004;
        pitch.current -= dy * 0.0035;
        pitch.current = Math.max(-1.05, Math.min(1.05, pitch.current));
      }
    };

    const onMouseDown = (e) => {
      const state = useGalleryStore.getState();
      if (state.mode !== 'interior' || state.selectedPainting || state.contactOpen) return;
      if (e.button === 0) {
        dragging.current = true;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = () => {
      dragging.current = false;
    };

    const onPointerLockChange = () => {
      setPointerLocked(document.pointerLockElement === dom);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('mousedown', onMouseDown);
    document.addEventListener('pointerlockchange', onPointerLockChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
    };
  }, [gl.domElement, setPointerLocked]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // 1. Exterior gentle idle orbit breathing
    if (mode === 'exterior') {
      const t = state.clock.elapsedTime * 0.16;
      camera.position.set(
        EXTERIOR_CAMERA.position[0] + Math.sin(t) * 2.2,
        EXTERIOR_CAMERA.position[1] + Math.sin(t * 0.7) * 0.28,
        EXTERIOR_CAMERA.position[2]
      );
      camera.lookAt(...EXTERIOR_CAMERA.lookAt);
      return;
    }

    // 2. Smooth cinematic camera transition from exterior to interior
    if (mode === 'entering') {
      enterProgress.current = Math.min(1, enterProgress.current + dt * 0.42);
      const t = enterProgress.current;
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      camera.position.x = THREE.MathUtils.lerp(0, ENTRANCE_SPAWN.position[0], eased);
      camera.position.y = THREE.MathUtils.lerp(3.2, ENTRANCE_SPAWN.position[1], eased);
      camera.position.z = THREE.MathUtils.lerp(29.0, ENTRANCE_SPAWN.position[2], eased);

      lookTarget.current.set(0, THREE.MathUtils.lerp(4.0, 2.2, eased), -2.0);
      camera.lookAt(lookTarget.current);

      if (t >= 1) {
        yaw.current = ENTRANCE_SPAWN.yaw;
        pitch.current = ENTRANCE_SPAWN.pitch;
        camera.rotation.set(pitch.current, yaw.current, 0);
        setMode('interior');
      }
      return;
    }

    // 3. First-person interior navigation
    const storeState = useGalleryStore.getState();
    camera.rotation.set(pitch.current, yaw.current, 0);

    if (!storeState.selectedPainting && !storeState.contactOpen) {
      const sprint = keys.current.ShiftLeft || keys.current.ShiftRight;
      const speed = sprint ? PLAYER.sprintSpeed : PLAYER.walkSpeed;

      let fInput = 0;
      let sInput = 0;
      if (keys.current.KeyW || keys.current.ArrowUp) fInput += 1;
      if (keys.current.KeyS || keys.current.ArrowDown) fInput -= 1;
      if (keys.current.KeyD || keys.current.ArrowRight) sInput += 1;
      if (keys.current.KeyA || keys.current.ArrowLeft) sInput -= 1;

      if (fInput !== 0 || sInput !== 0) {
        forwardVec.current.set(-Math.sin(yaw.current), 0, -Math.cos(yaw.current)).normalize();
        rightVec.current.set(Math.cos(yaw.current), 0, -Math.sin(yaw.current)).normalize();

        moveVec.current
          .set(0, 0, 0)
          .addScaledVector(forwardVec.current, fInput)
          .addScaledVector(rightVec.current, sInput)
          .normalize()
          .multiplyScalar(speed * dt);

        const nextX = camera.position.x + moveVec.current.x;
        const nextZ = camera.position.z + moveVec.current.z;
        const [rx, rz] = resolveCollisions(nextX, nextZ, PLAYER.radius);
        camera.position.x = rx;
        camera.position.z = rz;
      }

      // Smooth stair elevation interpolation
      const targetY = getFloorHeight(camera.position.x, camera.position.z) + PLAYER.eyeHeight;
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 1 - Math.exp(-10 * dt));
    }

    // Update current area label sparingly
    const area = getAreaLabel(camera.position.x, camera.position.z);
    if (area !== currentAreaRef.current) {
      currentAreaRef.current = area;
      setCurrentArea(area);
    }

    // 4. Proximity detection for paintings (Module 4 & 5)
    let closest = null;
    let closestDist = PROXIMITY_RADIUS;
    for (let i = 0; i < PAINTINGS.length; i++) {
      const p = PAINTINGS[i];
      const dx = camera.position.x - p.position[0];
      const dy = camera.position.y - p.position[1];
      const dz = camera.position.z - p.position[2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < closestDist) {
        closestDist = dist;
        closest = p;
      }
    }

    const nextId = closest ? closest.id : null;
    if (nextId !== nearbyIdRef.current) {
      nearbyIdRef.current = nextId;
      setNearbyPainting(closest);
    }
  });

  return null;
}
