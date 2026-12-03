"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";

import type { PuzzleId } from "../../config/escapeConfig";
import {
  createDefaultExplorerRig,
  type CharacterFactory,
} from "./characterRig";
import {
  PROXIMITY_RADIUS,
  ROOM_BOUNDS,
  ROOM_COLLIDERS,
  SPAWN_POSITION,
  STATION_COORDS,
  buildMuseumRoomScene,
  disposeMuseumScene,
  type MuseumRoomRig,
} from "./roomSceneBuilder";

export type CameraMode = "follow" | "overview" | "focus";
type Phase = "intro" | "playing" | "victory";
type FeedbackStatus = "idle" | "checking" | "correct" | "wrong" | "error";

import type { PlayerPose } from "./RoomMinimap";
export type { PlayerPose };

export interface MobileMoveVector {
  x: number;
  z: number;
}

interface MuseumCipherRoom3DProps {
  activePuzzleId: PuzzleId;
  solvedIds: number[];
  cameraMode: CameraMode;
  phase: Phase;
  feedbackStatus?: FeedbackStatus;
  mobileMoveRef?: MutableRefObject<MobileMoveVector>;
  playerPoseRef?: MutableRefObject<PlayerPose>;
  createCharacter?: CharacterFactory;
  onSelectPuzzle?: (id: PuzzleId) => void;
  onNearbyPuzzleChange?: (id: PuzzleId | null) => void;
  onInteractPuzzle?: (id: PuzzleId) => void;
}

const EMERALD = 0x6ee7b7;
const DANGER = 0xff4d6d;
const PUZZLE_IDS: PuzzleId[] = [1, 2, 3];
const MOVE_SPEED = 4.9;
const CHAR_RADIUS = 0.45;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

function setEmissive(o: THREE.Object3D, color: number, intensity: number): void {
  o.traverse((c) => {
    if (c instanceof THREE.Mesh && c.material instanceof THREE.MeshStandardMaterial) {
      c.material.emissive.setHex(color);
      c.material.emissiveIntensity = intensity;
    }
  });
}

function setBeam(beam: THREE.Line, color: number, opacity: number): void {
  if (beam.material instanceof THREE.LineBasicMaterial) {
    beam.material.color.setHex(color);
    beam.material.opacity = opacity;
  }
}

export default function MuseumCipherRoom3D(props: MuseumCipherRoom3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    propsRef.current = props;
  }, [props]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x05080f, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    Object.assign(renderer.domElement.style, {
      display: "block",
      width: "100%",
      height: "100%",
      touchAction: "none",
    });
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05080f);
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    const rig: MuseumRoomRig = buildMuseumRoomScene(scene);

    // Pluggable character rig (placeholder Explorer now; Main Project avatar later)
    const character = (propsRef.current.createCharacter ?? createDefaultExplorerRig)();
    character.group.position.set(SPAWN_POSITION.x, 0, SPAWN_POSITION.z);
    character.group.rotation.y = Math.PI;
    scene.add(character.group);

    // Subtle floor destination ring when user clicks/taps the floor to walk
    const walkMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.34, 24),
      new THREE.MeshBasicMaterial({
        color: 0x7cd4ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      }),
    );
    walkMarker.rotation.x = -Math.PI / 2;
    walkMarker.position.y = 0.025;
    walkMarker.visible = false;
    scene.add(walkMarker);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(0, 0);
    const dragOffset = new THREE.Vector2(0, 0);
    const zeroDrag = new THREE.Vector2(0, 0);
    const dragPos = new THREE.Vector2(0, 0);
    const pressedKeys = new Set<string>();
    let walkTarget: THREE.Vector2 | null = null;
    let dragging = false;
    let dragMoved = 0;
    let suppressClick = false;
    let hoveredId: PuzzleId | null = null;
    let lastNearbyId: PuzzleId | null = null;

    const updatePointer = (event: { clientX: number; clientY: number }) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickPuzzle = (): PuzzleId | null => {
      raycaster.setFromCamera(pointer, camera);
      const id = raycaster.intersectObjects(rig.hitTargets, false)[0]?.object
        .userData.puzzleId;
      return id === 1 || id === 2 || id === 3 ? id : null;
    };

    const onPointerDown = (event: PointerEvent) => {
      updatePointer(event);
      if (propsRef.current.cameraMode !== "overview") return;
      dragging = true;
      dragMoved = 0;
      suppressClick = false;
      dragPos.set(event.clientX, event.clientY);
    };

    const onPointerMove = (event: PointerEvent) => {
      updatePointer(event);
      if (dragging) {
        const dx = event.clientX - dragPos.x;
        const dy = event.clientY - dragPos.y;
        dragPos.set(event.clientX, event.clientY);
        dragMoved += Math.hypot(dx, dy);
        if (dragMoved > 6) suppressClick = true;
        dragOffset.x = THREE.MathUtils.clamp(dragOffset.x + dx * 0.007, -1.6, 1.6);
        dragOffset.y = THREE.MathUtils.clamp(dragOffset.y + dy * 0.005, -0.7, 0.7);
      }
      hoveredId = pickPuzzle();
      renderer.domElement.style.cursor = hoveredId ? "pointer" : "default";
    };

    const onPointerUp = () => {
      dragging = false;
    };

    const onClick = (event: MouseEvent) => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      updatePointer(event);
      const id = pickPuzzle();
      if (id !== null) {
        walkTarget = null;
        walkMarker.visible = false;
        propsRef.current.onSelectPuzzle?.(id);
        return;
      }

      // Click/tap floor to walk the character there
      raycaster.setFromCamera(pointer, camera);
      const floorHit = raycaster.intersectObject(rig.floorMesh, false)[0];
      if (floorHit) {
        const tx = THREE.MathUtils.clamp(floorHit.point.x, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
        const tz = THREE.MathUtils.clamp(floorHit.point.z, ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ);
        walkTarget = new THREE.Vector2(tx, tz);
        walkMarker.position.set(tx, 0.025, tz);
        walkMarker.visible = true;
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target) || isTypingTarget(document.activeElement)) {
        return;
      }
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        if (key.startsWith("arrow")) event.preventDefault();
        pressedKeys.add(key);
        walkTarget = null;
        walkMarker.visible = false;
      } else if ((key === "e" || key === "enter") && lastNearbyId !== null) {
        event.preventDefault();
        propsRef.current.onInteractPuzzle?.(lastNearbyId);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      pressedKeys.delete(event.key.toLowerCase());
    };

    const onBlur = () => {
      pressedKeys.clear();
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);
    renderer.domElement.addEventListener("click", onClick);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    const resize = () => {
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clock = new THREE.Clock();
    const desiredPosition = new THREE.Vector3();
    const desiredLook = new THREE.Vector3(0, 1.35, 1.5);
    const lookTarget = desiredLook.clone();
    let frame = 0;

    const BURST_COUNT = 36;
    const burstPositions = new Float32Array(BURST_COUNT * 3);
    for (let i = 0; i < BURST_COUNT; i += 1) {
      const angle = (i / BURST_COUNT) * Math.PI * 2;
      burstPositions[i * 3] = Math.cos(angle) * 0.15;
      burstPositions[i * 3 + 1] = 0.1 + Math.random() * 0.3;
      burstPositions[i * 3 + 2] = Math.sin(angle) * 0.15;
    }
    const burstGeometry = new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(BURST_COUNT * 3), 3),
    );
    const burstMaterial = new THREE.PointsMaterial({
      color: 0x6ee7b7,
      size: 0.12,
      transparent: true,
      opacity: 0.85,
    });
    const burstPoints = new THREE.Points(burstGeometry, burstMaterial);
    burstPoints.visible = false;
    scene.add(burstPoints);
    const burstVelocities = new Float32Array(BURST_COUNT * 3);
    for (let i = 0; i < BURST_COUNT; i += 1) {
      const angle = (i / BURST_COUNT) * Math.PI * 2;
      burstVelocities[i * 3] = Math.cos(angle) * 0.18;
      burstVelocities[i * 3 + 1] = 0.25 + Math.random() * 0.15;
      burstVelocities[i * 3 + 2] = Math.sin(angle) * 0.18;
    }
    let burstLife = 0;
    const burstMaxLife = 0.8;
    let burstPointsX = 0;
    let burstPointsY = 2.2;
    let burstPointsZ = -6.8;
    let prevSolvedIds = [...propsRef.current.solvedIds] as PuzzleId[];
    let prevPhase = propsRef.current.phase;

    const animate = () => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1);
      const time = clock.elapsedTime;
      const {
        activePuzzleId,
        cameraMode,
        phase,
        feedbackStatus,
        solvedIds,
        mobileMoveRef,
        playerPoseRef,
      } = propsRef.current;

      if (playerPoseRef) {
        playerPoseRef.current.x = character.group.position.x;
        playerPoseRef.current.z = character.group.position.z;
        playerPoseRef.current.yaw = character.group.rotation.y;
      }

      const solvedIdList = solvedIds as PuzzleId[];
      if (solvedIdList.length === 0) {
        prevSolvedIds = [];
      }
      const newSolved = solvedIdList.find((id) => !prevSolvedIds.includes(id));
      const newId = newSolved as PuzzleId | undefined;
      const isVictoryTransition = prevPhase !== "victory" && phase === "victory";

      if ((newId !== undefined || isVictoryTransition) && burstLife <= 0) {
        if (!reducedMotion) {
          burstPointsX = newId !== undefined ? STATION_COORDS[newId].x : 0;
          burstPointsY = 1.4;
          burstPointsZ = newId !== undefined ? STATION_COORDS[newId].z : -6.8;
          burstPoints.position.set(burstPointsX, burstPointsY, burstPointsZ);
          burstLife = isVictoryTransition ? 1.1 : 0.8;
          burstPoints.visible = true;
        }
        character.triggerCelebrate?.();
      }

      prevSolvedIds = [...solvedIdList];
      prevPhase = phase;

      // 1. Compute character movement from keyboard, mobile D-pad, or click-to-walk
      let moveX = 0;
      let moveZ = 0;
      if (pressedKeys.has("a") || pressedKeys.has("arrowleft")) moveX -= 1;
      if (pressedKeys.has("d") || pressedKeys.has("arrowright")) moveX += 1;
      if (pressedKeys.has("w") || pressedKeys.has("arrowup")) moveZ -= 1;
      if (pressedKeys.has("s") || pressedKeys.has("arrowdown")) moveZ += 1;

      if (mobileMoveRef) {
        moveX += mobileMoveRef.current.x;
        moveZ += mobileMoveRef.current.z;
      }

      if (Math.hypot(moveX, moveZ) > 0.05) {
        walkTarget = null;
        walkMarker.visible = false;
      } else if (walkTarget) {
        const dx = walkTarget.x - character.group.position.x;
        const dz = walkTarget.y - character.group.position.z;
        if (Math.hypot(dx, dz) > 0.16) {
          moveX = dx;
          moveZ = dz;
        } else {
          walkTarget = null;
          walkMarker.visible = false;
        }
      }

      const moveLen = Math.hypot(moveX, moveZ);
      const isMoving = moveLen > 0.05;
      if (isMoving) {
        const nx = moveX / moveLen;
        const nz = moveZ / moveLen;
        let nextX = character.group.position.x + nx * MOVE_SPEED * delta;
        let nextZ = character.group.position.z + nz * MOVE_SPEED * delta;

        nextX = THREE.MathUtils.clamp(nextX, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
        nextZ = THREE.MathUtils.clamp(nextZ, ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ);

        // Push outside pedestal/vault collision circles smoothly
        for (const col of ROOM_COLLIDERS) {
          const dx = nextX - col.x;
          const dz = nextZ - col.z;
          const dist = Math.hypot(dx, dz);
          const minDist = col.radius + CHAR_RADIUS;
          if (dist < minDist && dist > 0.0001) {
            nextX = col.x + (dx / dist) * minDist;
            nextZ = col.z + (dz / dist) * minDist;
          }
        }

        character.group.position.x = nextX;
        character.group.position.z = nextZ;

        // Smoothly rotate character toward walking direction
        const targetYaw = Math.atan2(nx, nz);
        let diff = targetYaw - character.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        character.group.rotation.y += diff * Math.min(1, delta * 12);
      }

      character.updateAnimation(isMoving, MOVE_SPEED, reducedMotion ? 0 : delta);

      // 2. Proximity kiosk detection
      let nearestId: PuzzleId | null = null;
      let nearestDist = PROXIMITY_RADIUS;
      for (const id of PUZZLE_IDS) {
        const st = STATION_COORDS[id];
        const dist = Math.hypot(
          character.group.position.x - st.x,
          character.group.position.z - st.z,
        );
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestId = id;
        }
      }
      if (nearestId !== lastNearbyId) {
        lastNearbyId = nearestId;
        propsRef.current.onNearbyPuzzleChange?.(nearestId);
      }

      // 3. Camera follow / overview / focus
      const station = STATION_COORDS[activePuzzleId];
      const ease = reducedMotion ? 1 : 1 - Math.pow(0.0015, delta);
      if (cameraMode === "focus") {
        dragOffset.lerp(zeroDrag, ease);
        desiredPosition.set(
          station.x * 0.88 + pointer.x * 0.14,
          2.75 + pointer.y * 0.08,
          station.z + 2.95,
        );
        desiredLook.set(station.x, 1.35, station.z);
      } else if (cameraMode === "overview") {
        desiredPosition.set(
          pointer.x * 0.8 + dragOffset.x,
          6.0 + pointer.y * 0.35 + dragOffset.y,
          11.4,
        );
        desiredLook.set(0, 1.6, -2.0);
      } else {
        // Default "follow" third-person museum exploration camera
        dragOffset.lerp(zeroDrag, ease);
        const cx = character.group.position.x;
        const cz = character.group.position.z;
        desiredPosition.set(cx * 0.85, 4.35, cz + 5.7);
        desiredLook.set(cx * 0.9, 1.35, cz - 1.8);
      }
      camera.position.lerp(desiredPosition, ease);
      lookTarget.lerp(desiredLook, ease);
      camera.lookAt(lookTarget);

      // 4. Animate pedestals, floor interaction rings, vault rings & particles
      const wrong = feedbackStatus === "wrong";
      const wrongPulse = wrong ? (Math.sin(time * 20) + 1) / 2 : 0;
      const motion = reducedMotion ? 0 : delta;

      for (const id of PUZZLE_IDS) {
        const sr = rig.stations[id];
        const solved = solvedIds.includes(id);
        const active = id === activePuzzleId;
        const nearby = id === lastNearbyId;

        let color = STATION_COORDS[id].color;
        let glow = active ? 2.1 : 1.2;
        let beam = active ? 0.5 : 0.18;
        let zoneOpacity = nearby ? 0.85 : 0.24;

        if (solved) {
          color = EMERALD;
          glow = 2.8;
          beam = 0.88;
          zoneOpacity = nearby ? 0.9 : 0.48;
        }
        if (active && wrong) {
          color = DANGER;
          glow = 1.4 + wrongPulse * 2.2;
          beam = 0.35 + wrongPulse * 0.45;
        } else if (hoveredId === id || nearby) {
          glow += 0.65;
          beam += 0.15;
        }

        setEmissive(sr.collar, color, glow);
        setEmissive(sr.hologram, color, glow);
        setBeam(sr.beam, color, beam);
        sr.light.color.setHex(color);
        if (sr.zoneRing.material instanceof THREE.MeshBasicMaterial) {
          sr.zoneRing.material.color.setHex(color);
          sr.zoneRing.material.opacity = zoneOpacity;
        }
        sr.zoneRing.scale.setScalar(
          nearby && !reducedMotion ? 1 + Math.sin(time * 4) * 0.04 : 1,
        );
        sr.hologram.rotation.y += motion * 0.9;
        sr.hologram.position.y =
          1.78 + (reducedMotion ? 0 : Math.sin(time * 1.8 + id) * 0.06);
        sr.hologram.scale.setScalar(
          solved ? 1 + (reducedMotion ? 0 : Math.sin(time * 3 + id) * 0.08) : 1,
        );
      }

      // Individual Vault Ring lock-in as each puzzle (1, 2, 3) is solved
      rig.vaultRings.forEach((ring, index) => {
        const ringPuzzleId = (index + 1) as PuzzleId;
        const ringSolved = solvedIds.includes(ringPuzzleId) || phase === "victory";
        if (ringSolved) {
          ring.rotation.set(
            THREE.MathUtils.lerp(ring.rotation.x, 0, ease),
            THREE.MathUtils.lerp(ring.rotation.y, 0, ease),
            THREE.MathUtils.lerp(ring.rotation.z, 0, ease),
          );
          if (ring.material instanceof THREE.MeshStandardMaterial) {
            ring.material.emissive.setHex(EMERALD);
            ring.material.emissiveIntensity = 2.4;
          }
        } else {
          ring.rotation.x += motion * (0.25 + index * 0.12);
          ring.rotation.y += motion * (0.18 + index * 0.08);
          if (ring.material instanceof THREE.MeshStandardMaterial) {
            ring.material.emissive.setHex(STATION_COORDS[ringPuzzleId].color);
            ring.material.emissiveIntensity = 1.4;
          }
        }
      });

      if (rig.vaultCore.material instanceof THREE.MeshStandardMaterial) {
        const core = rig.vaultCore.material;
        if (phase === "victory") {
          core.emissive.setHex(EMERALD);
          core.emissiveIntensity =
            2.4 + (reducedMotion ? 0 : Math.sin(time * 3.2) * 0.9);
          rig.vaultCore.rotation.y += motion * 1.1;
          rig.vaultCore.scale.setScalar(
            1 + (reducedMotion ? 0 : Math.sin(time * 3.2) * 0.08),
          );
        } else if (wrong) {
          core.emissive.setHex(DANGER);
          core.emissiveIntensity = 1.5 + wrongPulse * 1.8;
        } else {
          core.emissive.setHex(0x7cd4ff);
          core.emissiveIntensity = 2.2;
          rig.vaultCore.scale.setScalar(1);
        }
      }

      if (!reducedMotion && burstLife > 0) {
        burstLife -= delta;
        const elapsed = burstMaxLife - burstLife;
        const attr = burstPoints.geometry.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < BURST_COUNT; i += 1) {
          attr.setXYZ(
            i,
            burstPositions[i * 3] + burstVelocities[i * 3] * elapsed * 4.5,
            burstPositions[i * 3 + 1] + burstVelocities[i * 3 + 1] * elapsed * 4.5,
            burstPositions[i * 3 + 2] + burstVelocities[i * 3 + 2] * elapsed * 4.5,
          );
          if (burstMaterial.opacity !== undefined) {
            burstMaterial.opacity = Math.max(0, (burstLife / burstMaxLife) * 0.9);
          }
        }
        attr.needsUpdate = true;
        if (burstLife <= 0) {
          burstPoints.visible = false;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      renderer.domElement.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      character.dispose?.();
      disposeMuseumScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#05080f]"
    >
      {failed ? (
        <div className="flex h-full w-full items-center justify-center px-6 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/50">
            WebGL unavailable in this browser — use the Era Station buttons to
            navigate
          </p>
        </div>
      ) : null}
    </div>
  );
}
