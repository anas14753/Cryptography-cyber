import * as THREE from "three";

/**
 * Pluggable character adapter interface.
 * Right now the standalone 3D room spawns `createDefaultExplorerRig()`.
 * When integrating into the Main Museum Project (2006-2046), pass the main
 * project's character factory into `CyberEscapeRoomStage` / `MuseumCipherRoom3D`.
 */
export interface CharacterRigHandle {
  group: THREE.Group;
  updateAnimation: (isMoving: boolean, speed: number, delta: number) => void;
  dispose?: () => void;
  triggerCelebrate?: () => void;
}

export type CharacterFactory = () => CharacterRigHandle;

function makePart(
  geometry: THREE.BufferGeometry,
  color: number,
  options: Partial<THREE.MeshStandardMaterialParameters> = {},
): THREE.Mesh {
  return new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color,
      metalness: 0.45,
      roughness: 0.38,
      ...options,
    }),
  );
}

/**
 * Procedural 3D Cyber-Analyst Explorer placeholder character (~1.75m tall).
 * Local forward direction is +Z so `atan2(dx, dz)` aims the visor cleanly.
 */
export function createDefaultExplorerRig(): CharacterRigHandle {
  const group = new THREE.Group();

  // Ground beacon ring so player position is always clear on the dark gallery floor
  const beacon = new THREE.Mesh(
    new THREE.RingGeometry(0.38, 0.48, 32),
    new THREE.MeshBasicMaterial({
      color: 0x7cd4ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    }),
  );
  beacon.rotation.x = -Math.PI / 2;
  beacon.position.y = 0.03;
  group.add(beacon);

  // Body group allows subtle vertical walk bob without moving the ground ring
  const body = new THREE.Group();
  group.add(body);

  // Legs (pivoted at hip y = 0.72)
  const makeLeg = (xOffset: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.72, 0);

    const upper = makePart(new THREE.BoxGeometry(0.16, 0.62, 0.18), 0x162235);
    upper.position.y = -0.31;

    const boot = makePart(new THREE.BoxGeometry(0.18, 0.14, 0.24), 0x0f1928, {
      emissive: 0x2f6fa8,
      emissiveIntensity: 0.45,
    });
    boot.position.set(0, -0.65, 0.03);

    pivot.add(upper, boot);
    return pivot;
  };

  const leftLeg = makeLeg(-0.13);
  const rightLeg = makeLeg(0.13);
  body.add(leftLeg, rightLeg);

  // Torso & glowing analyst core stripe
  const torso = makePart(new THREE.BoxGeometry(0.46, 0.62, 0.26), 0x1c2b42, {
    metalness: 0.55,
    roughness: 0.3,
  });
  torso.position.y = 1.04;

  const chestCore = makePart(new THREE.BoxGeometry(0.24, 0.1, 0.04), 0x7cd4ff, {
    emissive: 0x7cd4ff,
    emissiveIntensity: 1.8,
  });
  chestCore.position.set(0, 1.12, 0.14);

  const backpack = makePart(new THREE.BoxGeometry(0.32, 0.4, 0.12), 0x111b2c);
  backpack.position.set(0, 1.06, -0.17);
  body.add(torso, chestCore, backpack);

  // Arms (pivoted at shoulder y = 1.3)
  const makeArm = (xOffset: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.3, 0);

    const sleeve = makePart(new THREE.BoxGeometry(0.13, 0.5, 0.14), 0x162235);
    sleeve.position.y = -0.24;

    const cuff = makePart(new THREE.BoxGeometry(0.14, 0.08, 0.15), 0x7cd4ff, {
      emissive: 0x7cd4ff,
      emissiveIntensity: 0.9,
    });
    cuff.position.y = -0.49;

    pivot.add(sleeve, cuff);
    return pivot;
  };

  const leftArm = makeArm(-0.32);
  const rightArm = makeArm(0.32);
  body.add(leftArm, rightArm);

  // Head + forward-facing glowing visor (+Z)
  const head = makePart(new THREE.BoxGeometry(0.34, 0.34, 0.34), 0x22344f, {
    metalness: 0.6,
    roughness: 0.25,
  });
  head.position.y = 1.56;

  const visor = makePart(new THREE.BoxGeometry(0.28, 0.1, 0.05), 0x7cd4ff, {
    emissive: 0x7cd4ff,
    emissiveIntensity: 2.2,
  });
  visor.position.set(0, 1.57, 0.17);
  body.add(head, visor);

  let walkPhase = 0;
  let celebrateTimer = 0;

  const triggerCelebrate = () => {
    celebrateTimer = 0.9;
  };

  const updateAnimation = (isMoving: boolean, speed: number, delta: number) => {
    const blend = Math.min(1, delta * 12);
    if (isMoving) {
      walkPhase += delta * Math.max(5.5, speed * 2.1);
      const legSwing = Math.sin(walkPhase) * 0.58;
      const armSwing = Math.sin(walkPhase) * 0.45;
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, legSwing, blend);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, -legSwing, blend);
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -armSwing, blend);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, armSwing, blend);
      body.position.y = Math.abs(Math.sin(walkPhase)) * 0.04;
      beacon.scale.setScalar(1 + Math.sin(walkPhase * 0.5) * 0.05);
    } else {
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, blend);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, blend);
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, blend);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0, blend);
      body.position.y = THREE.MathUtils.lerp(body.position.y, 0, blend);
      beacon.scale.setScalar(THREE.MathUtils.lerp(beacon.scale.x, 1, blend));
    }

    if (celebrateTimer > 0) {
      celebrateTimer = Math.max(0, celebrateTimer - delta);
      if (!isMoving) {
        body.position.y = Math.sin((celebrateTimer / 0.9) * Math.PI) * 0.28;
        leftArm.rotation.x = -2.2;
        rightArm.rotation.x = -2.2;
      }
    }
  };

  return { group, updateAnimation, triggerCelebrate };
}
