import * as THREE from "three";

import type { PuzzleId } from "../../config/escapeConfig";

const VAULT_POSITION = new THREE.Vector3(0, 1.9, -4.0);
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
  const key = new THREE.DirectionalLight(0xbfe4ff, 1.1);
  key.position.set(2.5, 6, 4);
  const vaultLight = new THREE.PointLight(0x7cd4ff, 2.4, 22, 2);
  vaultLight.position.copy(VAULT_POSITION);
  scene.add(new THREE.AmbientLight(0x223047, 0.7), key, vaultLight);
}

function addGallery(scene: THREE.Scene): THREE.Points {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), standard(0x060a12, { roughness: 0.95, metalness: 0.1 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  scene.add(new THREE.GridHelper(18, 24, 0x1e3a5f, 0x101c2e));

  const wallMaterial = standard(0x0a1422, { roughness: 0.9, metalness: 0.2 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), wallMaterial);
  backWall.position.set(0, 4, -5);
  scene.add(backWall);
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), wallMaterial);
    wall.position.set(side * 7, 4, 0);
    wall.rotation.y = side * (Math.PI / 2);
    scene.add(wall);
  }

  ERA_COLORS.forEach((color, index) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(11, 0.05, 0.05), standard(0x081018, { emissive: color, emissiveIntensity: 1.6 }));
    strip.position.set(0, 1.1 + index * 1.4, -4.94);
    scene.add(strip);
  });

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
  group.add(new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.12, 16, 64), standard(0x2a3b52, { metalness: 0.95, roughness: 0.25, emissive: 0x0a1a2a })));

  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i += 1) {
    const color = ERA_COLORS[i];
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.05 - i * 0.24, 0.035, 12, 56),
      standard(color, { emissive: color, emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.3 }),
    );
    ring.rotation.set(i * 0.6, i * 0.4, i * 0.2);
    rings.push(ring);
    group.add(ring);
  }

  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.34, 0),
    standard(0xbfe4ff, { emissive: 0x7cd4ff, emissiveIntensity: 2.2, metalness: 0.7, roughness: 0.15 }),
  );
  group.add(core);
  scene.add(group);
  return { group, rings, core };
}

function buildHologram(id: PuzzleId, color: number): THREE.Object3D {
  const material = standard(color, { emissive: color, emissiveIntensity: 1.8, transparent: true, opacity: 0.85 });
  if (id === 1) return new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), material);
  if (id === 2) {
    const group = new THREE.Group();
    for (const offset of [-0.16, 0.16]) {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 12, 32), material);
      torus.position.x = offset;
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

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 1.0, 28), standard(0x0c1626, { metalness: 0.6, roughness: 0.4 }));
  pedestal.position.y = 0.5;
  group.add(pedestal);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 12, 48), standard(color, { emissive: color, emissiveIntensity: 1.7, metalness: 0.5, roughness: 0.3 }));
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.02;
  group.add(collar);

  const hologram = buildHologram(id, color);
  hologram.position.y = 1.75;
  group.add(hologram);

  const hitMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.9, 16), new THREE.MeshBasicMaterial({ visible: false }));
  hitMesh.position.y = 1.0;
  hitMesh.userData.puzzleId = id;
  group.add(hitMesh);

  const beamPoints = [new THREE.Vector3(0, 1.3, 0), VAULT_POSITION.clone().sub(group.position)];
  const beam = new THREE.Line(new THREE.BufferGeometry().setFromPoints(beamPoints), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 }));
  group.add(beam);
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
