import * as THREE from "three";
import type { PuzzleId } from "../../config/escapeConfig";

const VAULT_POSITION = new THREE.Vector3(0, 2.9, -6.8);
const CONDUIT_TARGET = new THREE.Vector3(0, 0.025, -6.8);
const ERA_COLORS: [number, number, number] = [0x7cd4ff, 0xd0bcff, 0x6ee7b7];

export const ROOM_BOUNDS = {
  minX: -8.2,
  maxX: 8.2,
  minZ: -6.1,
  maxZ: 7.2,
} as const;

export const SPAWN_POSITION = { x: 0, z: 5.2 } as const;
export const PROXIMITY_RADIUS = 2.45;

export const STATION_COORDS: Record<
  PuzzleId,
  { x: number; z: number; color: number; label: string; title: string }
> = {
  1: { x: -5.2, z: -0.6, color: 0x7cd4ff, label: "01 // 2006", title: "BASE64 NODE" },
  2: { x: 0, z: -2.4, color: 0xd0bcff, label: "02 // 2026", title: "CAESAR NODE" },
  3: { x: 5.2, z: -0.6, color: 0x6ee7b7, label: "03 // 2046", title: "SHA-256 CORE" },
};

export const ROOM_COLLIDERS: Array<{ x: number; z: number; radius: number }> = [
  { x: STATION_COORDS[1].x, z: STATION_COORDS[1].z, radius: 1.35 },
  { x: STATION_COORDS[2].x, z: STATION_COORDS[2].z, radius: 1.35 },
  { x: STATION_COORDS[3].x, z: STATION_COORDS[3].z, radius: 1.35 },
  { x: 0, z: -6.8, radius: 2.1 },
];

export interface StationRig {
  id: PuzzleId;
  group: THREE.Group;
  pedestal: THREE.Mesh;
  collar: THREE.Mesh;
  zoneRing: THREE.Mesh;
  hologram: THREE.Object3D;
  hitMesh: THREE.Mesh;
  beam: THREE.Line;
  light: THREE.PointLight;
}

export interface MuseumRoomRig {
  vaultGroup: THREE.Group;
  vaultRings: THREE.Mesh[];
  vaultCore: THREE.Mesh;
  vaultLight: THREE.PointLight;
  floorMesh: THREE.Mesh;
  stations: Record<PuzzleId, StationRig>;
  hitTargets: THREE.Mesh[];
  particles: THREE.Points;
}

function standard(
  color: number,
  extra: Partial<THREE.MeshStandardMaterialParameters> = {},
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, ...extra });
}

function createPlaqueMesh(
  heading: string,
  subtitle: string,
  accentHex: string,
  width = 1.15,
  height = 0.42,
): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#08111e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.fillStyle = accentHex;
    ctx.font = "bold 46px monospace";
    ctx.textAlign = "center";
    ctx.fillText(heading, canvas.width / 2, 78);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 30px monospace";
    ctx.fillText(subtitle, canvas.width / 2, 138);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
  );
}

function addLights(scene: THREE.Scene): THREE.PointLight {
  scene.fog = new THREE.FogExp2(0x060b14, 0.028);
  const hemi = new THREE.HemisphereLight(0xa5dcff, 0x0b1322, 0.9);
  const key = new THREE.DirectionalLight(0xe0f2fe, 1.4);
  key.position.set(5, 11, 8);
  scene.add(hemi, key);

  const vaultLight = new THREE.PointLight(0x6ee7b7, 2.4, 20, 1.6);
  vaultLight.position.copy(VAULT_POSITION);
  scene.add(vaultLight);
  return vaultLight;
}

function addGallery(scene: THREE.Scene): {
  floorMesh: THREE.Mesh;
  particles: THREE.Points;
} {
  const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 28),
    standard(0x0b1322, { metalness: 0.72, roughness: 0.34 }),
  );
  floorMesh.rotation.x = -Math.PI / 2;
  const grid = new THREE.GridHelper(28, 32, 0x264b73, 0x0f1d30);
  grid.position.y = 0.006;
  scene.add(floorMesh, grid);

  // Entry threshold gate strip behind spawn
  const entryStrip = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.04, 0.12),
    standard(0x0a1524, { emissive: 0x38bdf8, emissiveIntensity: 1.1 }),
  );
  entryStrip.position.set(0, 0.02, 7.1);
  const entryPlaque = createPlaqueMesh("WING 04 // ENTRY", "CHRONOMUSEUM 2006-2046", "#7cd4ff", 2.2, 0.65);
  entryPlaque.rotation.x = -Math.PI / 2;
  entryPlaque.position.set(0, 0.02, 6.45);
  scene.add(entryStrip, entryPlaque);

  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 9),
    standard(0x0a1422, { metalness: 0.4, roughness: 0.7 }),
  );
  backWall.position.set(0, 4.5, -8.2);
  scene.add(backWall);

  for (let i = -3; i <= 3; i += 1) {
    const at = i * 3.1;
    const pilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 8.2, 0.34),
      standard(0x101d2e, { metalness: 0.6, roughness: 0.35 }),
    );
    pilaster.position.set(at, 4.1, -8.02);
    const accent = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 7.4, 0.07),
      standard(0x0b1524, { emissive: 0x2f6fa8, emissiveIntensity: 0.85 }),
    );
    accent.position.set(at, 4.1, -7.83);
    scene.add(pilaster, accent);
  }

  const columnMaterial = standard(0x101c2e, { metalness: 0.7, roughness: 0.32 });
  for (const x of [-9.0, 9.0]) {
    for (const z of [-5.5, -1.0, 3.5]) {
      const column = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 6.0, 0.6),
        columnMaterial,
      );
      column.position.set(x, 3.0, z);
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 5.2, 0.12),
        standard(0x0b1524, { emissive: 0x5ab0e0, emissiveIntensity: 1.15 }),
      );
      strip.position.set(x + (x < 0 ? 0.32 : -0.32), 3.0, z);
      scene.add(column, strip);
    }
  }

  for (const z of [-5.5, -1.0, 3.5]) {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(18.6, 0.3, 0.4),
      standard(0x132033, { metalness: 0.65, roughness: 0.4 }),
    );
    beam.position.set(0, 6.0, z);
    scene.add(beam);
  }

  const positions = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = Math.random() * 6.5;
    positions[i * 3 + 2] = -7.5 + Math.random() * 15.5;
  }
  const particles = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    ),
    new THREE.PointsMaterial({
      color: 0x9fd8ff,
      size: 0.05,
      transparent: true,
      opacity: 0.65,
    }),
  );
  scene.add(particles);
  return { floorMesh, particles };
}

function buildVault(scene: THREE.Scene): {
  group: THREE.Group;
  rings: THREE.Mesh[];
  core: THREE.Mesh;
} {
  const group = new THREE.Group();
  group.position.copy(VAULT_POSITION);
  const plinthMaterial = standard(0x162235, { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 4; i += 1) {
    const radius = 1.28 + i * 0.18;
    const step = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius + 0.08, 0.34, 40),
      plinthMaterial,
    );
    step.position.y = -1.55 - i * 0.34;
    group.add(step);
  }

  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.15, 18, 64),
    standard(0x1e2d42, {
      metalness: 0.9,
      roughness: 0.22,
      emissive: 0x0a1a2a,
      emissiveIntensity: 0.6,
    }),
  );
  group.add(bezel);

  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i += 1) {
    const color = ERA_COLORS[i];
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.12 - i * 0.25, 0.045, 12, 56),
      standard(color, {
        emissive: color,
        emissiveIntensity: 1.5,
        metalness: 0.65,
        roughness: 0.28,
      }),
    );
    ring.rotation.set(i * 0.6, i * 0.4, i * 0.2);
    rings.push(ring);
    group.add(ring);
  }

  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.66, 0)),
    new THREE.LineBasicMaterial({ color: 0x7cd4ff, transparent: true, opacity: 0.4 }),
  );
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    standard(0xbfe4ff, {
      emissive: 0x7cd4ff,
      emissiveIntensity: 2.2,
      metalness: 0.7,
      roughness: 0.15,
    }),
  );
  const vaultPlaque = createPlaqueMesh("2046 VAULT", "3 CRYPTO LOCKS", "#6ee7b7", 1.7, 0.52);
  vaultPlaque.position.set(0, -1.9, 1.85);
  group.add(cage, core, vaultPlaque);
  scene.add(group);
  return { group, rings, core };
}

function buildHologram(id: PuzzleId, color: number): THREE.Object3D {
  const material = standard(color, {
    emissive: color,
    emissiveIntensity: 1.8,
    transparent: true,
    opacity: 0.88,
  });
  if (id === 1) {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), material));
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.44, 0.44),
      standard(color, {
        emissive: color,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.3,
        wireframe: true,
      }),
    );
    group.add(shell);
    return group;
  }
  if (id === 2) {
    const group = new THREE.Group();
    for (const offset of [-0.16, 0.16]) {
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.045, 12, 32),
        material,
      );
      torus.position.x = offset;
      torus.rotation.y = offset * 2.4;
      group.add(torus);
    }
    return group;
  }
  return new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), material);
}

function buildStation(scene: THREE.Scene, id: PuzzleId): StationRig {
  const { x, z, color, label, title } = STATION_COORDS[id];
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const plinthMaterial = standard(0x162235, { metalness: 0.8, roughness: 0.3 });
  const lower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.96, 0.24, 8),
    plinthMaterial,
  );
  lower.position.y = 0.12;
  const middle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.78, 0.22, 8),
    plinthMaterial,
  );
  middle.position.y = 0.35;
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.64, 0.9, 8),
    standard(0x132033, { metalness: 0.72, roughness: 0.28 }),
  );
  pedestal.position.y = 0.9;

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.035, 12, 48),
    standard(color, { emissive: color, emissiveIntensity: 1.7, metalness: 0.5, roughness: 0.3 }),
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.36;

  // Walk-up floor interaction zone ring
  const zoneRing = new THREE.Mesh(
    new THREE.RingGeometry(1.55, 1.7, 48),
    new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.28,
    }),
  );
  zoneRing.rotation.x = -Math.PI / 2;
  zoneRing.position.y = 0.02;

  // Crisp era plaque on front of pedestal
  const plaque = createPlaqueMesh(label, title, `#${color.toString(16).padStart(6, "0")}`);
  plaque.position.set(0, 0.92, 0.62);
  plaque.rotation.x = -0.18;

  const vitrine = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.92, 0.92, 0.92)),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.38 }),
  );
  vitrine.position.y = 1.78;

  const hologram = buildHologram(id, color);
  hologram.position.y = 1.78;

  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 2.7, 16),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.y = 1.35;
  hitMesh.userData.puzzleId = id;

  const beamPoints = [
    new THREE.Vector3(0, 0.025, 0),
    CONDUIT_TARGET.clone().sub(group.position),
  ];
  const beam = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(beamPoints),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 }),
  );

  const light = new THREE.PointLight(color, 1.9, 7.5, 1.5);
  light.position.set(0, 2.7, 0.2);

  group.add(lower, middle, pedestal, collar, zoneRing, plaque, vitrine, hologram, hitMesh, beam, light);
  scene.add(group);
  return { id, group, pedestal, collar, zoneRing, hologram, hitMesh, beam, light };
}

export function buildMuseumRoomScene(scene: THREE.Scene): MuseumRoomRig {
  const vaultLight = addLights(scene);
  const { floorMesh, particles } = addGallery(scene);
  const vault = buildVault(scene);
  const stations = {} as Record<PuzzleId, StationRig>;
  const hitTargets: THREE.Mesh[] = [];
  for (const id of [1, 2, 3] as PuzzleId[]) {
    const station = buildStation(scene, id);
    stations[id] = station;
    hitTargets.push(station.hitMesh);
  }
  return {
    vaultGroup: vault.group,
    vaultRings: vault.rings,
    vaultCore: vault.core,
    vaultLight,
    floorMesh,
    stations,
    hitTargets,
    particles,
  };
}

export function disposeMuseumScene(scene: THREE.Scene): void {
  scene.traverse((object) => {
    if (
      object instanceof THREE.Mesh ||
      object instanceof THREE.Points ||
      object instanceof THREE.Line ||
      object instanceof THREE.LineSegments
    ) {
      object.geometry.dispose();
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      for (const material of materials) {
        if ("map" in material && material.map instanceof THREE.Texture) {
          material.map.dispose();
        }
        material.dispose();
      }
    }
  });
  scene.clear();
}
