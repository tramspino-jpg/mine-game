import * as THREE from 'three';
import { ArmorEquipment } from './armor';
import { buildItemMesh3D, disposeItemObject } from './itemMeshes';
import { computeMiningSlamCurve, VIEWMODEL_SCALES } from './movement';
import { ItemId } from './types';

export interface PlayerRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  helmetMesh: THREE.Mesh;
  chestMesh: THREE.Mesh;
  legOverlayL: THREE.Mesh;
  legOverlayR: THREE.Mesh;
  bootMeshL: THREE.Mesh;
  bootMeshR: THREE.Mesh;
  rightItemAnchor: THREE.Group;
  leftShieldAnchor: THREE.Group;
  rightItemObj: THREE.Object3D | null;
  leftShieldObj: THREE.Object3D | null;
  currentRightId: ItemId | null | undefined;
  currentOffhandId: ItemId | null | undefined;
}

function tierColor(id: ItemId | null): number | null {
  if (!id || typeof id !== 'string') return null;
  if (id.startsWith('diamond_')) return 0x38e8f2;
  if (id.startsWith('iron_')) return 0xd8dee9;
  if (id.startsWith('copper_')) return 0xd97d48;
  return null;
}

/**
 * Handsome, well-proportioned voxel explorer (balanced athletic build — neither bulky nor overly thin),
 * symmetrical facial features, sculpted hair bangs, expressive bright eyes, clean nose,
 * live armor overlays, oversized outward-facing shield, and animated limbs!
 */
export function createPlayerRig(): PlayerRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xefc29e, roughness: 0.72, metalness: 0.02 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xe3ae86, roughness: 0.68, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x2f1e16, roughness: 0.85, metalness: 0.04 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.25 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const browMat = new THREE.MeshStandardMaterial({ color: 0x291a12, roughness: 0.8 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xc97d6d, roughness: 0.65 });

  // Stylish balanced explorer outfit (teal-slate jacket, warm leather belt, dark charcoal trousers, rugged boots)
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x1d6f82, roughness: 0.82 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.8 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35, metalness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2a3342, roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.85 });

  // Balanced athletic legs (total height ~1.72m)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.11, 0.7, 0);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.62, 0.2), pantsMat);
  leftLeg.position.y = -0.31;
  leftLeg.castShadow = true;
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.23), shoeMat);
  leftShoe.position.set(0, -0.63, 0.015);
  leftShoe.castShadow = true;
  leftLegPivot.add(leftLeg, leftShoe);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.11, 0.7, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.62, 0.2), pantsMat);
  rightLeg.position.y = -0.31;
  rightLeg.castShadow = true;
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.23), shoeMat);
  rightShoe.position.set(0, -0.63, 0.015);
  rightShoe.castShadow = true;
  rightLegPivot.add(rightLeg, rightShoe);

  // Armor leg/boot overlays
  const legOverlayMatL = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.42, metalness: 0.55 });
  const legOverlayL = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.48, 0.225), legOverlayMatL);
  legOverlayL.position.y = -0.25;
  legOverlayL.visible = false;
  leftLegPivot.add(legOverlayL);

  const legOverlayMatR = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.42, metalness: 0.55 });
  const legOverlayR = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.48, 0.225), legOverlayMatR);
  legOverlayR.position.y = -0.25;
  legOverlayR.visible = false;
  rightLegPivot.add(legOverlayR);

  const bootMatL = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.38, metalness: 0.6 });
  const bootMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.17, 0.25), bootMatL);
  bootMeshL.position.set(0, -0.615, 0.015);
  bootMeshL.visible = false;
  leftLegPivot.add(bootMeshL);

  const bootMatR = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.38, metalness: 0.6 });
  const bootMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.17, 0.25), bootMatR);
  bootMeshR.position.set(0, -0.615, 0.015);
  bootMeshR.visible = false;
  rightLegPivot.add(bootMeshR);

  // Athletic V-taper torso (clean balanced shoulders & waist)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.22), jacketMat);
  torso.position.y = 0.99;
  torso.castShadow = true;
  torso.receiveShadow = true;

  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.22), collarMat);
  collar.position.set(0, 1.265, 0.005);
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.075, 0.265), new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.78 }));
  scarf.position.set(0, 1.21, 0.008);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.455, 0.08, 0.238), beltMat);
  belt.position.set(0, 0.74, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.03), buckleMat);
  buckle.position.set(0, 0.74, 0.125);

  const chestMat = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.36, metalness: 0.62 });
  const chestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.26), chestMat);
  chestMesh.position.set(0, 1.03, 0);
  chestMesh.visible = false;

  // Neck for graceful head connection
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.14), skinMat);
  neck.position.y = 1.3;

  // Symmetrical handsome head (+Z = forward!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.34, 0);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.39, 0.37), skinMat);
  head.position.y = 0.195;
  head.castShadow = true;

  // Clean sculpted hair volume & stylish layered bangs (never a flat box!)
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.12, 0.4), hairMat);
  hairTop.position.set(0, 0.39, -0.01);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.3, 0.11), hairMat);
  hairBack.position.set(0, 0.22, -0.175);
  const hairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.26), hairMat);
  hairSideL.position.set(-0.19, 0.26, -0.04);
  const hairSideR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.26), hairMat);
  hairSideR.position.set(0.19, 0.26, -0.04);
  const bangsL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.07), hairMat);
  bangsL.position.set(-0.09, 0.34, 0.175);
  bangsL.rotation.z = 0.08;
  const bangsR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.075, 0.07), hairMat);
  bangsR.position.set(0.09, 0.345, 0.178);
  bangsR.rotation.z = -0.12;

  // Symmetrical ears
  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.1, 0.07), skinMat);
  earL.position.set(-0.2, 0.18, -0.01);
  const earR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.1, 0.07), skinMat);
  earR.position.set(0.2, 0.18, -0.01);

  // Expressive symmetrical eyes, brows, clean nose & calm smile
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.024, 0.02), browMat);
  browL.position.set(-0.085, 0.26, 0.19);
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.024, 0.02), browMat);
  browR.position.set(0.085, 0.26, 0.19);

  const eyeWhiteL = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.052, 0.016), eyeWhiteMat);
  eyeWhiteL.position.set(-0.085, 0.215, 0.186);
  const eyeWhiteR = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.052, 0.016), eyeWhiteMat);
  eyeWhiteR.position.set(0.085, 0.215, 0.186);

  const irisL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.048, 0.018), irisMat);
  irisL.position.set(-0.08, 0.215, 0.188);
  const irisR = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.048, 0.018), irisMat);
  irisR.position.set(0.08, 0.215, 0.188);

  const pupilL = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.019), pupilMat);
  pupilL.position.set(-0.08, 0.215, 0.19);
  const pupilR = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.019), pupilMat);
  pupilR.position.set(0.08, 0.215, 0.19);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.075, 0.045), noseMat);
  nose.position.set(0, 0.16, 0.198);

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.018), lipMat);
  mouth.position.set(0, 0.085, 0.186);

  // Helmet overlay
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.34, metalness: 0.65 });
  const helmetMesh = new THREE.Mesh(new THREE.BoxGeometry(0.435, 0.24, 0.43), helmetMat);
  helmetMesh.position.set(0, 0.32, 0);
  helmetMesh.visible = false;

  headGroup.add(
    head,
    hairTop,
    hairBack,
    hairSideL,
    hairSideR,
    bangsL,
    bangsR,
    earL,
    earR,
    browL,
    browR,
    eyeWhiteL,
    eyeWhiteR,
    irisL,
    irisR,
    pupilL,
    pupilR,
    nose,
    mouth,
    helmetMesh
  );

  // Well-proportioned arms (neither skinny sticks nor bulky blocks)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.305, 1.24, 0);
  const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.17), jacketMat);
  lSleeve.position.y = -0.17;
  lSleeve.castShadow = true;
  const lForearm = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.24, 0.158), skinMat);
  lForearm.position.y = -0.45;
  lForearm.castShadow = true;
  const leftShieldAnchor = new THREE.Group();
  leftShieldAnchor.position.set(-0.08, -0.42, 0.16);
  leftArmPivot.add(lSleeve, lForearm, leftShieldAnchor);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.305, 1.24, 0);
  const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.17), jacketMat);
  rSleeve.position.y = -0.17;
  rSleeve.castShadow = true;
  const rForearm = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.24, 0.158), skinMat);
  rForearm.position.y = -0.45;
  rForearm.castShadow = true;
  const rightItemAnchor = new THREE.Group();
  rightItemAnchor.position.set(0.02, -0.5, 0.2);
  rightArmPivot.add(rSleeve, rForearm, rightItemAnchor);

  root.add(torso, collar, scarf, belt, buckle, chestMesh, neck, headGroup, leftLegPivot, rightLegPivot, leftArmPivot, rightArmPivot);

  return {
    root,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    helmetMesh,
    chestMesh,
    legOverlayL,
    legOverlayR,
    bootMeshL,
    bootMeshR,
    rightItemAnchor,
    leftShieldAnchor,
    rightItemObj: null,
    leftShieldObj: null,
    currentRightId: undefined,
    currentOffhandId: undefined,
  };
}

export function syncPlayerRigEquipment(
  rig: PlayerRig,
  equipment: ArmorEquipment,
  heldId: ItemId | null,
  materials: { opaque: THREE.Material; cutout: THREE.Material }
): void {
  const hc = tierColor(equipment.helmet);
  rig.helmetMesh.visible = hc !== null;
  if (hc !== null) (rig.helmetMesh.material as THREE.MeshStandardMaterial).color.setHex(hc);

  const cc = tierColor(equipment.chestplate);
  rig.chestMesh.visible = cc !== null;
  if (cc !== null) (rig.chestMesh.material as THREE.MeshStandardMaterial).color.setHex(cc);

  const lc = tierColor(equipment.leggings);
  rig.legOverlayL.visible = lc !== null;
  rig.legOverlayR.visible = lc !== null;
  if (lc !== null) {
    (rig.legOverlayL.material as THREE.MeshStandardMaterial).color.setHex(lc);
    (rig.legOverlayR.material as THREE.MeshStandardMaterial).color.setHex(lc);
  }

  const bc = tierColor(equipment.boots);
  rig.bootMeshL.visible = bc !== null;
  rig.bootMeshR.visible = bc !== null;
  if (bc !== null) {
    (rig.bootMeshL.material as THREE.MeshStandardMaterial).color.setHex(bc);
    (rig.bootMeshR.material as THREE.MeshStandardMaterial).color.setHex(bc);
  }

  if (rig.currentRightId !== heldId) {
    rig.currentRightId = heldId;
    if (rig.rightItemObj) {
      rig.rightItemAnchor.remove(rig.rightItemObj);
      disposeItemObject(rig.rightItemObj);
      rig.rightItemObj = null;
    }
    if (heldId !== null) {
      const obj = buildItemMesh3D(heldId, materials, 0.34, false);
      obj.rotation.set(0.35, Math.PI / 2, 0);
      rig.rightItemObj = obj;
      rig.rightItemAnchor.add(obj);
    }
  }

  if (rig.currentOffhandId !== equipment.offhand) {
    rig.currentOffhandId = equipment.offhand;
    if (rig.leftShieldObj) {
      rig.leftShieldAnchor.remove(rig.leftShieldObj);
      disposeItemObject(rig.leftShieldObj);
      rig.leftShieldObj = null;
    }
    if (equipment.offhand !== null) {
      const obj = buildItemMesh3D(equipment.offhand, materials, 0.46, false);
      // Outer emblem (-Z in mesh space) rotated Math.PI so it faces +Z forward away from the body, inner grip hugs forearm!
      obj.scale.setScalar(VIEWMODEL_SCALES.SHIELD_THIRD_PERSON);
      obj.rotation.set(0, Math.PI, 0);
      rig.leftShieldObj = obj;
      rig.leftShieldAnchor.add(obj);
    }
  }
}

export function posePlayerRig(
  rig: PlayerRig,
  opts: {
    eyeX: number;
    eyeY: number;
    eyeZ: number;
    playerHeight: number;
    playerYaw: number;
    headPitch: number;
    moving: boolean;
    walkCycle: number;
    isSitting: boolean;
    crouchBlend: number;
    isBlocking: boolean;
    isMining: boolean;
    minePhase: number;
    eatProgress: number;
  }
): void {
  const sitLift = opts.isSitting ? 0.16 : 0;
  const crouchDrop = opts.crouchBlend * 0.18;
  rig.root.position.set(opts.eyeX, opts.eyeY - opts.playerHeight + sitLift - crouchDrop, opts.eyeZ);
  rig.root.rotation.set(opts.crouchBlend * 0.22, opts.playerYaw + Math.PI, 0);
  rig.headGroup.rotation.set(opts.headPitch * 0.55 - opts.crouchBlend * 0.14, 0, 0);

  const swing = opts.moving ? Math.sin(opts.walkCycle) * (0.55 - opts.crouchBlend * 0.18) : 0;
  const crouchKnee = opts.crouchBlend * 0.34;
  rig.leftLegPivot.rotation.x = opts.isSitting ? -1.1 : -swing - crouchKnee;
  rig.rightLegPivot.rotation.x = opts.isSitting ? -1.1 : swing + crouchKnee * 0.6;

  rig.leftArmPivot.rotation.x = opts.isBlocking ? -1.05 : swing * 0.65 - opts.crouchBlend * 0.15;

  if (opts.eatProgress > 0) {
    const chew = Math.sin(opts.eatProgress * Math.PI * 6) * 0.14;
    rig.rightArmPivot.rotation.set(-1.35 + chew, 0.38, -0.2);
  } else if (opts.isMining) {
    const slam = computeMiningSlamCurve(opts.minePhase);
    rig.rightArmPivot.rotation.set(-0.65 + slam.pitch * 0.9, -0.15 + slam.yaw * 0.5, 0);
  } else {
    rig.rightArmPivot.rotation.set(-swing * 0.65 - opts.crouchBlend * 0.15, 0, 0);
  }
}
