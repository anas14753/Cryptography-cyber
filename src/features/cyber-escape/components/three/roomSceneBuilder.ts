import * as THREE from "three";
import type { PuzzleId } from "../../config/escapeConfig";

const VAULT_POSITION = new THREE.Vector3(0, 2.65, -4.15);
const CONDUIT_TARGET = new THREE.Vector3(0, 0.025, -4.15);
const ERA_COLORS: [number, number, number] = [0x7cd4ff, 0xd0bcff, 0x6ee7b7];

export const STATION_COORDS: Record<PuzzleId, { x: number; z: number; color: number }> = {
  1: { x: -3.1, z: 0.8, color: 0x7cd4ff },
  2: { x: 0, z: -0.2, color: 0xd0bcff },
  3: { x: 3.1, z: 0.8, color: 0x6ee7b7 },
};

export interface StationRig {
  id: PuzzleId;
  group: THREE.Group;
  pedestal: THREE.Mesh;
  collar: THREE.Mesh;
  hologram: THREE.Object3D;
  hitMesh: THREE.Mesh;
  beam: THREE.Line;
}

export interface MuseumRoomRig {
  vaultGroup: THREE.Group;
  vaultRings: THREE.Mesh[];
  vaultCore: THREE.Mesh;
  stations: Record<PuzzleId, StationRig>;
  hitTargets: THREE.Mesh[];
  particles: THREE.Points;
}

function standard(color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, ...extra });
}

function addLights(scene: THREE.Scene): void {
  scene.fog = new THREE.FogExp2(0x060b14, 0.042);
  const hemi = new THREE.HemisphereLight(0x9fd8ff, 0x0b1322, 0.75);
  const key = new THREE.DirectionalLight(0xdbeafe, 1.35);
  key.position.set(4, 8, 6);
  scene.add(hemi, key);
  for (const id of [1, 2, 3] as PuzzleId[]) {
    const { x, z, color } = STATION_COORDS[id];
    const spot = new THREE.PointLight(color, 1.8, 6.5, 1.6);
    spot.position.set(x, 2.6, z);
    scene.add(spot);
  }
  const vaultLight = new THREE.PointLight(0x6ee7b7, 2.2, 16, 1.8);
  vaultLight.position.copy(VAULT_POSITION);
  scene.add(vaultLight);
}

function addGallery(scene: THREE.Scene): THREE.Points {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), standard(0x0b1322, { metalness: 0.75, roughness: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  const grid = new THREE.GridHelper(22, 28, 0x264b73, 0x0f1d30);
  grid.position.y = 0.005;
  scene.add(floor, grid);
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), standard(0x0a1422, { metalness: 0.4, roughness: 0.7 }));
  backWall.position.set(0, 4, -5.2);
  scene.add(backWall);
  for (let i = -2; i <= 2; i += 1) {
    const at = i * 2.9;
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.26, 7, 0.3), standard(0x101d2e, { metalness: 0.6, roughness: 0.35 }));
    pilaster.position.set(at, 3.5, -5.05);
    const accent = new THREE.Mesh(new THREE.BoxGeometry(0.06, 6.4, 0.06), standard(0x0b1524, { emissive: 0x2f6fa8, emissiveIntensity: 0.9 }));
    accent.position.set(at, 3.5, -4.88);
    scene.add(pilaster, accent);
  }
  const columnMaterial = standard(0x101c2e, { metalness: 0.7, roughness: 0.32 });
  for (const x of [-5.4, 5.4]) {
    for (const z of [-1.2, -3.8]) {
      const column = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 0.5), columnMaterial);
      column.position.set(x, 2.6, z);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.6, 0.1), standard(0x0b1524, { emissive: 0x5ab0e0, emissiveIntensity: 1.2 }));
      strip.position.set(x + (x < 0 ? 0.27 : -0.27), 2.6, z);
      scene.add(column, strip);
    }
  }
  for (const z of [-1.2, -3.8]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.26, 0.34), standard(0x132033, { metalness: 0.65, roughness: 0.4 }));
    beam.position.set(0, 5.2, z);
    scene.add(beam);
  }
  const positions = new Float32Array(160 * 3);
  for (let i = 0; i < 160; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = Math.random() * 6;
    positions[i * 3 + 2] = -5 + Math.random() * 10;
  }
  const particles = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(positions, 3)),
    new THREE.PointsMaterial({ color: 0x9fd8ff, size: 0.045, transparent: true, opacity: 0.65 }),
  );
  scene.add(particles);
  return particles;
}

function buildVault(scene: THREE.Scene): { group: THREE.Group; rings: THREE.Mesh[]; core: THREE.Mesh } {
  const group = new THREE.Group();
  group.position.copy(VAULT_POSITION);
  const plinthMaterial = standard(0x162235, { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 4; i += 1) {
    const radius = 1.18 + i * 0.15;
    const step = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius + 0.06, 0.32, 40), plinthMaterial);
    step.position.y = -1.35 - i * 0.32;
    group.add(step);
  }
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.14, 18, 64), standard(0x1e2d42, { metalness: 0.9, roughness: 0.22, emissive: 0x0a1a2a, emissiveIntensity: 0.6 }));
  group.add(bezel);
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i += 1) {
    const color = ERA_COLORS[i];
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05 - i * 0.24, 0.04, 12, 56), standard(color, { emissive: color, emissiveIntensity: 1.5, metalness: 0.65, roughness: 0.28 }));
    ring.rotation.set(i * 0.6, i * 0.4, i * 0.2);
    rings.push(ring);
    group.add(ring);
  }
  const cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.62, 0)), new THREE.LineBasicMaterial({ color: 0x7cd4ff, transparent: true, opacity: 0.4 }));
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), standard(0xbfe4ff, { emissive: 0x7cd4ff, emissiveIntensity: 2.2, metalness: 0.7, roughness: 0.15 }));
  group.add(cage, core);
  scene.add(group);
  return { group, rings, core };
}

function buildHologram(id: PuzzleId, color: number): THREE.Object3D {
  const material = standard(color, { emissive: color, emissiveIntensity: 1.8, transparent: true, opacity: 0.85 });
  if (id === 1) {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), material));
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      standard(color, { emissive: color, emissiveIntensity: 1.2, transparent: true, opacity: 0.3, wireframe: true }),
    );
    group.add(shell);
    return group;
  }
  if (id === 2) {
    const group = new THREE.Group();
    for (const offset of [-0.16, 0.16]) {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 12, 32), material);
      torus.position.x = offset;
      torus.rotation.y = offset * 2.4;
      group.add(torus);
    }
    return group;
  }
  return new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), material);
}

function buildStation(scene: THREE.Scene, id: PuzzleId): StationRig {
  const { x, z, color } = STATION_COORDS[id];
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const plinthMaterial = standard(0x162235, { metalness: 0.8, roughness: 0.3 });
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.92, 0.24, 8), plinthMaterial);
  lower.position.y = 0.12;
  const middle = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.74, 0.22, 8), plinthMaterial);
  middle.position.y = 0.35;
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.62, 0.9, 8), standard(0x132033, { metalness: 0.72, roughness: 0.28 }));
  pedestal.position.y = 0.9;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 12, 48), standard(color, { emissive: color, emissiveIntensity: 1.7, metalness: 0.5, roughness: 0.3 }));
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.36;
  const vitrine = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.9, 0.9, 0.9)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 }));
  vitrine.position.y = 1.75;
  const hologram = buildHologram(id, color);
  hologram.position.y = 1.75;
  const hitMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.6, 16), new THREE.MeshBasicMaterial({ visible: false }));
  hitMesh.position.y = 1.3;
  hitMesh.userData.puzzleId = id;
  const beamPoints = [new THREE.Vector3(0, 0.025, 0), CONDUIT_TARGET.clone().sub(group.position)];
  const beam = new THREE.Line(new THREE.BufferGeometry().setFromPoints(beamPoints), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 }));
  group.add(lower, middle, pedestal, collar, vitrine, hologram, hitMesh, beam);
  scene.add(group);
  return { id, group, pedestal, collar, hologram, hitMesh, beam };
}

export function buildMuseumRoomScene(scene: THREE.Scene): MuseumRoomRig {
  addLights(scene);
  const particles = addGallery(scene);
  const vault = buildVault(scene);
  const stations = {} as Record<PuzzleId, StationRig>;
  const hitTargets: THREE.Mesh[] = [];
  for (const id of [1, 2, 3] as PuzzleId[]) {
    const station = buildStation(scene, id);
    stations[id] = station;
    hitTargets.push(station.hitMesh);
  }
  return { vaultGroup: vault.group, vaultRings: vault.rings, vaultCore: vault.core, stations, hitTargets, particles };
}

export function disposeMuseumScene(scene: THREE.Scene): void {
  scene.traverse((object) => {
    if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) {
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) material.dispose();
    }
  });
  scene.clear();
}
