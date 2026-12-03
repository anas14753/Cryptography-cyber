"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { PuzzleId } from "../../config/escapeConfig";
import { STATION_COORDS, buildMuseumRoomScene, disposeMuseumScene, type MuseumRoomRig } from "./roomSceneBuilder";

type CameraMode = "overview" | "focus";
type Phase = "intro" | "playing" | "victory";
type FeedbackStatus = "idle" | "checking" | "correct" | "wrong" | "error";

interface MuseumCipherRoom3DProps {
  activePuzzleId: PuzzleId;
  solvedIds: number[];
  cameraMode: CameraMode;
  phase: Phase;
  feedbackStatus?: FeedbackStatus;
  onSelectPuzzle?: (id: PuzzleId) => void;
}

const EMERALD = 0x6ee7b7;
const DANGER = 0xff4d6d;
const PUZZLE_IDS: PuzzleId[] = [1, 2, 3];

function setEmissive(o: THREE.Object3D, color: number, intensity: number): void {
  o.traverse((c) => {
    if (c instanceof THREE.Mesh && c.material instanceof THREE.MeshStandardMaterial) {
      c.material.emissive.setHex(color); c.material.emissiveIntensity = intensity;
    }
  });
}

function setBeam(beam: THREE.Line, color: number, opacity: number): void {
  if (beam.material instanceof THREE.LineBasicMaterial) { beam.material.color.setHex(color); beam.material.opacity = opacity; }
}

export default function MuseumCipherRoom3D(props: MuseumCipherRoom3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  const [failed, setFailed] = useState(false);
  useEffect(() => { propsRef.current = props; }, [props]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x05080f, 1);
    Object.assign(renderer.domElement.style, { display: "block", width: "100%", height: "100%", touchAction: "none" });
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05080f);
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    const rig: MuseumRoomRig = buildMuseumRoomScene(scene);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(0, 0);
    let hoveredId: PuzzleId | null = null;

    const updatePointer = (event: { clientX: number; clientY: number }) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const pickPuzzle = (): PuzzleId | null => {
      raycaster.setFromCamera(pointer, camera);
      const id = raycaster.intersectObjects(rig.hitTargets, false)[0]?.object.userData.puzzleId;
      return id === 1 || id === 2 || id === 3 ? id : null;
    };
    const onPointerMove = (event: PointerEvent) => {
      updatePointer(event);
      hoveredId = pickPuzzle();
      renderer.domElement.style.cursor = hoveredId ? "pointer" : "default";
    };
    const onClick = (event: MouseEvent) => {
      updatePointer(event);
      const id = pickPuzzle();
      if (id !== null) propsRef.current.onSelectPuzzle?.(id);
    };
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("click", onClick);

    const resize = () => {
      const width = container.clientWidth || 1, height = container.clientHeight || 1;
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
    const desiredLook = new THREE.Vector3(0, 1.25, -1.2);
    const lookTarget = desiredLook.clone();
    let frame = 0;

    const animate = () => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1), time = clock.elapsedTime;
      const { activePuzzleId, cameraMode, phase, feedbackStatus, solvedIds } = propsRef.current;
      const station = STATION_COORDS[activePuzzleId];
      if (cameraMode === "focus") {
        desiredPosition.set(station.x * 0.92 + pointer.x * 0.15, 2.15 + pointer.y * 0.1, station.z + 2.85);
        desiredLook.set(station.x, 1.35, station.z);
      } else {
        desiredPosition.set(pointer.x * 0.5, 3.6 + pointer.y * 0.25, 7.8);
        desiredLook.set(0, 1.25, -1.2);
      }
      const ease = reducedMotion ? 1 : 1 - Math.pow(0.0015, delta);
      camera.position.lerp(desiredPosition, ease);
      lookTarget.lerp(desiredLook, ease);
      camera.lookAt(lookTarget);

      const wrong = feedbackStatus === "wrong", wrongPulse = wrong ? (Math.sin(time * 20) + 1) / 2 : 0;
      const motion = reducedMotion ? 0 : delta;
      for (const id of PUZZLE_IDS) {
        const sr = rig.stations[id], solved = solvedIds.includes(id), active = id === activePuzzleId;
        let color = STATION_COORDS[id].color, glow = active ? 2.1 : 1.2, beam = active ? 0.5 : 0.16;
        if (solved) { color = EMERALD; glow = 2.8; beam = 0.85; }
        if (active && wrong) { color = DANGER; glow = 1.4 + wrongPulse * 2.2; beam = 0.35 + wrongPulse * 0.45; }
        else if (hoveredId === id) { glow += 0.6; beam += 0.15; }
        setEmissive(sr.collar, color, glow);
        setEmissive(sr.hologram, color, glow);
        setBeam(sr.beam, color, beam);
        sr.hologram.rotation.y += motion * 0.9;
        sr.hologram.position.y = 1.75 + (reducedMotion ? 0 : Math.sin(time * 1.8 + id) * 0.06);
        sr.hologram.scale.setScalar(solved ? 1 + (reducedMotion ? 0 : Math.sin(time * 3 + id) * 0.08) : 1);
      }
      rig.vaultRings.forEach((ring, i) => {
        if (phase === "victory") {
          ring.rotation.set(THREE.MathUtils.lerp(ring.rotation.x, 0, ease), THREE.MathUtils.lerp(ring.rotation.y, 0, ease), THREE.MathUtils.lerp(ring.rotation.z, 0, ease));
        } else {
          ring.rotation.x += motion * (0.25 + i * 0.12); ring.rotation.y += motion * (0.18 + i * 0.08);
        }
      });
      if (rig.vaultCore.material instanceof THREE.MeshStandardMaterial) {
        const core = rig.vaultCore.material;
        if (phase === "victory") {
          core.emissive.setHex(EMERALD);
          core.emissiveIntensity = 2.4 + (reducedMotion ? 0 : Math.sin(time * 3.2) * 0.9);
          rig.vaultCore.rotation.y += motion * 1.1;
          rig.vaultCore.scale.setScalar(1 + (reducedMotion ? 0 : Math.sin(time * 3.2) * 0.06));
        } else if (wrong) { core.emissive.setHex(DANGER); core.emissiveIntensity = 1.5 + wrongPulse * 1.8; }
        else { core.emissive.setHex(0x7cd4ff); core.emissiveIntensity = 2.2; rig.vaultCore.scale.setScalar(1); }
      }
      if (!reducedMotion) {
        rig.particles.rotation.y += delta * 0.03;
        const attr = rig.particles.geometry.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i += 1) { const next = attr.getY(i) + delta * 0.18; attr.setY(i, next > 6 ? 0 : next); }
        attr.needsUpdate = true;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("click", onClick);
      disposeMuseumScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative h-[320px] sm:h-[440px] lg:h-[540px] w-full overflow-hidden bg-[#05080f]">
      {failed ? (
        <div className="flex h-full w-full items-center justify-center px-6 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/50">
            WebGL unavailable in this browser — use the Era Station buttons to navigate
          </p>
        </div>
      ) : null}
    </div>
  );
}
