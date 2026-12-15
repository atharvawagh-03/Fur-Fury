/**
 * Lady Anuki 3D Character Model - High-Fidelity Authoritative Edition
 * Hand-authored, fully articulated 3D character conforming exactly to the authoritative reference artwork:
 * - Ultra-adorable, round fluffy kitten head with large luminous sapphire eyes, cute pink nose, white muzzle, and signature baby pink ear bow
 * - Smooth natural anatomy with no deformed protruding meshes or distorted primitives
 * - Gleaming hand-engraved silver plate armor with floral filigree, golden borders, and polished articulated joints
 * - Soft cream/ivory draped cowl hood collar with two ornate golden circular medallions at the neck
 * - Contoured silver breastplate (cuirass) with central keel, cross-body leather harness, and waist belt
 * - Multi-tiered rounded silver shoulder pauldrons with gold rolled rims
 * - Interlocking steel chainmail hauberk skirt with engraved pointed tasset armor plates hanging in front
 * - Articulated silver greaves with knee poleyns, sabatons, and soft fluffy white kitten paws with cute toe digits
 * - Flowing ivory knight cape with the golden royal filigree crest emblem on the back and embroidered hem
 * - Fluffy multi-segment kitten tail with white tip
 * - Ornate knightly straight sword "Moonfang" with swept golden crossguard, ruby gem, and leather hip scabbard
 */

import * as THREE from 'three';
import { AnukiMaterials } from './AnukiMaterials';

export interface AnukiRig {
  root: THREE.Group;
  hips: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  faceShell: THREE.Mesh;
  leftEar: THREE.Group;
  rightEar: THREE.Group;
  bow: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;

  leftShoulder: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  leftPaw: THREE.Group;

  rightShoulder: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  rightPaw: THREE.Group;
  weaponHand: THREE.Group;

  leftThigh: THREE.Group;
  leftCalf: THREE.Group;
  leftFoot: THREE.Group;

  rightThigh: THREE.Group;
  rightCalf: THREE.Group;
  rightFoot: THREE.Group;

  tailSegments: THREE.Group[];
  capeBones: THREE.Group[];
  capeMesh: THREE.Mesh;

  swordMesh: THREE.Group;
  scabbardMesh: THREE.Group;
}

export class AnukiModel {
  private group: THREE.Group;
  private rig!: AnukiRig;
  private cuirassMaterial!: THREE.MeshStandardMaterial;
  private greavesMaterial!: THREE.MeshStandardMaterial;
  private capeMaterial!: THREE.MeshStandardMaterial;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'LadyAnuki_Character';
    this.buildCharacter();
  }

  public getRoot(): THREE.Group {
    return this.group;
  }

  public getRig(): AnukiRig {
    return this.rig;
  }

  public applyCosmetics(armorFinish: string, capeDye: string): void {
    const applyArmorFinish = (mat: THREE.MeshStandardMaterial | undefined, baseRoughness: number) => {
      if (!mat) return;
      if (armorFinish === 'SILVER_ENGRAVED') {
        mat.color.setHex(0xf4f7fa);
        mat.roughness = baseRoughness;
        mat.metalness = 0.82;
      } else if (armorFinish === 'GOLDEN_SUN') {
        mat.color.setHex(0xffd700);
        mat.roughness = 0.22;
        mat.metalness = 0.85;
      } else if (armorFinish === 'OBSIDIAN_NIGHT') {
        mat.color.setHex(0x454854);
        mat.roughness = 0.28;
        mat.metalness = 0.78;
      }
      mat.needsUpdate = true;
    };

    applyArmorFinish(this.cuirassMaterial, 0.24);
    applyArmorFinish(this.greavesMaterial, 0.26);

    if (this.capeMaterial) {
      if (capeDye === 'IVORY_PEARL') {
        this.capeMaterial.color.setHex(0xfffcf7);
      } else if (capeDye === 'ROYAL_CRIMSON') {
        this.capeMaterial.color.setHex(0x9e1b26);
      } else if (capeDye === 'VEYRHOLM_NAVY') {
        this.capeMaterial.color.setHex(0x1e3a5f);
      } else if (capeDye === 'AMETHYST_VELVET') {
        this.capeMaterial.color.setHex(0x5b2c6f);
      }
      this.capeMaterial.needsUpdate = true;
    }
  }

  public getSwordTipWorldPosition(out: THREE.Vector3): void {
    if (this.rig && this.rig.swordMesh) {
      const localTip = new THREE.Vector3(0, 0.72, 0);
      out.copy(localTip).applyMatrix4(this.rig.swordMesh.matrixWorld);
    }
  }

  public getSwordBaseWorldPosition(out: THREE.Vector3): void {
    if (this.rig && this.rig.swordMesh) {
      const localBase = new THREE.Vector3(0, 0.05, 0);
      out.copy(localBase).applyMatrix4(this.rig.swordMesh.matrixWorld);
    }
  }

  private buildCharacter(): void {
    // 1. Materials
    const faceMat = AnukiMaterials.createPhotorealisticFaceMaterial();
    const corneaMat = AnukiMaterials.createCorneaMaterial();
    const innerEarMat = AnukiMaterials.createInnerEarMaterial();
    const noseMat = AnukiMaterials.createNoseMaterial();
    const pinkBowMat = AnukiMaterials.createPinkBowMaterial();
    const furMat = AnukiMaterials.createFurPhotoMaterial();
    const cuirassMat = AnukiMaterials.createCuirassPhotoMaterial();
    const chainmailMat = AnukiMaterials.createChainmailPhotoMaterial();
    const greavesMat = AnukiMaterials.createGreavesPhotoMaterial();
    const capeMat = AnukiMaterials.createCapeMaterial();
    const silverPlateMat = AnukiMaterials.createSilverArmorMaterial();
    const goldMat = AnukiMaterials.createGoldTrimMaterial();
    const leatherMat = AnukiMaterials.createLeatherMaterial();
    const steelMat = AnukiMaterials.createSteelBladeMaterial();
    const gemMat = AnukiMaterials.createRubyGemMaterial();

    const cowlMat = new THREE.MeshStandardMaterial({
      color: 0xede6d8, // Soft warm ivory wool matching reference collar
      roughness: 0.88,
      metalness: 0.02,
    });

    const pawWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf4e8d6, // Soft fluffy cream-white kitten paws
      roughness: 0.88,
      metalness: 0.02,
    });

    this.cuirassMaterial = cuirassMat;
    this.greavesMaterial = greavesMat;
    this.capeMaterial = capeMat;

    // 2. Root and Hips Pivot
    const root = new THREE.Group();
    root.name = 'Rig_Root';
    this.group.add(root);

    const hips = new THREE.Group();
    hips.name = 'Rig_Hips';
    hips.position.y = 0.42;
    root.add(hips);

    // Pelvis core
    const pelvisGeo = new THREE.SphereGeometry(0.18, 24, 24);
    pelvisGeo.scale(1.0, 0.88, 0.90);
    const pelvisMesh = new THREE.Mesh(pelvisGeo, furMat);
    pelvisMesh.castShadow = true;
    hips.add(pelvisMesh);

    // Flared 360-degree Interlocking Steel Chainmail Hauberk Skirt
    const skirtGeo = new THREE.CylinderGeometry(0.188, 0.275, 0.23, 36, 4, true);
    const skirtMesh = new THREE.Mesh(skirtGeo, chainmailMat);
    skirtMesh.position.y = -0.065;
    skirtMesh.castShadow = true;
    hips.add(skirtMesh);

    // Three Sculpted Engraved Silver & Gold-Trimmed Armor Tassets hanging from belt
    const centerTasset = this.createTassetPlate(0.115, 0.145, greavesMat, goldMat);
    centerTasset.position.set(0, -0.045, 0.215);
    centerTasset.rotation.x = -0.22;
    hips.add(centerTasset);

    const leftTasset = this.createTassetPlate(0.14, 0.175, greavesMat, goldMat);
    leftTasset.position.set(0.145, -0.045, 0.145);
    leftTasset.rotation.set(-0.20, 0.62, 0.08);
    hips.add(leftTasset);

    const rightTasset = this.createTassetPlate(0.14, 0.175, greavesMat, goldMat);
    rightTasset.position.set(-0.145, -0.045, 0.145);
    rightTasset.rotation.set(-0.20, -0.62, -0.08);
    hips.add(rightTasset);

    // Double-wrapped Stitched Leather Waist Belt & Detailed Brass Buckle
    const beltGeo = new THREE.CylinderGeometry(0.198, 0.206, 0.042, 32);
    const beltMesh = new THREE.Mesh(beltGeo, leatherMat);
    beltMesh.position.y = 0.042;
    hips.add(beltMesh);

    const swordBeltGeo = new THREE.TorusGeometry(0.206, 0.015, 10, 32);
    const swordBelt = new THREE.Mesh(swordBeltGeo, leatherMat);
    swordBelt.rotation.set(Math.PI * 0.5 + 0.18, 0.12, 0);
    swordBelt.position.set(0, 0.025, 0);
    hips.add(swordBelt);

    // Ornate Rectangular Gold Buckle Frame & Prong
    const buckleGroup = new THREE.Group();
    buckleGroup.position.set(0, 0.042, 0.208);
    const buckleTop = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.008, 0.014), goldMat);
    buckleTop.position.y = 0.018;
    const buckleBot = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.008, 0.014), goldMat);
    buckleBot.position.y = -0.018;
    const buckleL = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.044, 0.014), goldMat);
    buckleL.position.x = 0.024;
    const buckleR = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.044, 0.014), goldMat);
    buckleR.position.x = -0.024;
    const bucklePin = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.006, 0.016), goldMat);
    buckleGroup.add(buckleTop, buckleBot, buckleL, buckleR, bucklePin);
    hips.add(buckleGroup);

    // 3. Spine & Contoured Engraved Silver Cuirass
    const spine = new THREE.Group();
    spine.name = 'Rig_Spine';
    spine.position.y = 0.08;
    hips.add(spine);

    const chest = new THREE.Group();
    chest.name = 'Rig_Chest';
    chest.position.y = 0.12;
    spine.add(chest);

    // Sculpted Contoured Silver Breastplate with central knightly keel & filigree engraving
    const cuirassGeo = new THREE.CylinderGeometry(0.206, 0.182, 0.255, 36, 12);
    const cPos = cuirassGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const vx = cPos.getX(i);
      const vy = cPos.getY(i);
      const vz = cPos.getZ(i);
      // Taper waist and push gentle contoured chest dome + central keel ridge forward
      const normY = (vy + 0.1275) / 0.255; // 0 bottom .. 1 top
      const chestBell = Math.sin(normY * Math.PI) * 0.022;
      const keel = vz > 0 ? Math.max(0, 1 - Math.abs(vx) / 0.14) * 0.024 * Math.sin(normY * Math.PI * 0.9) : 0;
      cPos.setZ(i, vz * 0.88 + (vz > 0 ? chestBell + keel : 0));
      cPos.setX(i, vx * (0.94 + normY * 0.08));
    }
    cuirassGeo.computeVertexNormals();

    const cuirassMesh = new THREE.Mesh(cuirassGeo, cuirassMat);
    cuirassMesh.position.y = 0.04;
    cuirassMesh.castShadow = true;
    cuirassMesh.receiveShadow = true;
    chest.add(cuirassMesh);

    // Raised gold rolled trim rings along cuirass neck & lower border
    const neckTrimGeo = new THREE.TorusGeometry(0.165, 0.008, 10, 32);
    const neckTrim = new THREE.Mesh(neckTrimGeo, goldMat);
    neckTrim.rotation.x = Math.PI * 0.5;
    neckTrim.position.set(0, 0.16, 0.005);
    chest.add(neckTrim);

    const waistTrimGeo = new THREE.TorusGeometry(0.194, 0.008, 10, 32);
    const waistTrim = new THREE.Mesh(waistTrimGeo, goldMat);
    waistTrim.rotation.x = Math.PI * 0.5;
    waistTrim.position.y = -0.082;
    chest.add(waistTrim);

    // Cross-chest diagonal leather harness strap with gold buckle stud
    const harnessGeo = new THREE.TorusGeometry(0.198, 0.013, 8, 32);
    const harnessMesh = new THREE.Mesh(harnessGeo, leatherMat);
    harnessMesh.rotation.set(Math.PI * 0.5 + 0.52, 0.2, 0.45);
    harnessMesh.position.set(0, 0.04, 0.008);
    chest.add(harnessMesh);

    // 4. Neck & Sleek Folded Ivory Cowl Hood Collar
    const neck = new THREE.Group();
    neck.name = 'Rig_Neck';
    neck.position.y = 0.17;
    chest.add(neck);

    // Low-profile folded ivory cloth collar hugging shoulders (not an oversized ring)
    const cowlGeo = new THREE.TorusGeometry(0.158, 0.026, 16, 36);
    const cowlMesh = new THREE.Mesh(cowlGeo, cowlMat);
    cowlMesh.scale.set(1.06, 1.0, 0.65);
    cowlMesh.rotation.set(Math.PI * 0.5, 0, 0);
    cowlMesh.position.set(0, -0.008, 0.012);
    cowlMesh.castShadow = true;
    neck.add(cowlMesh);

    // Two ornate gold circular medallion clasps with raised inner boss at collarbones
    for (const side of [1, -1]) {
      const claspGroup = new THREE.Group();
      claspGroup.position.set(side * 0.112, 0.005, 0.162);
      claspGroup.rotation.y = side * 0.35;
      const claspRim = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 10, 20), goldMat);
      const claspDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.008, 18), goldMat);
      claspDisc.rotation.x = Math.PI / 2;
      const claspGem = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 12), silverPlateMat);
      claspGem.position.z = 0.005;
      claspGroup.add(claspRim, claspDisc, claspGem);
      neck.add(claspGroup);
    }

    // 5. Seamless Sculpted 3D Kitten Head, 3D Ears, 3D Bow & Glossy Corneas
    const head = new THREE.Group();
    head.name = 'Rig_Head';
    head.position.y = 0.155;
    neck.add(head);

    const { headMesh, leftEye, rightEye, leftEar, rightEar, bow } = this.buildSculptedHead(
      head,
      faceMat,
      corneaMat,
      furMat,
      innerEarMat,
      noseMat,
      pinkBowMat,
      pawWhiteMat
    );
    const faceShell = headMesh;

    // 6. Arms, 3-Tiered Silver & Gold Pauldrons, Gauntlets & Fluffy Kitten Paws
    const leftShoulder = new THREE.Group();
    leftShoulder.name = 'Rig_LeftShoulder';
    leftShoulder.position.set(0.205, 0.06, 0.0);
    chest.add(leftShoulder);

    this.buildArticulatedPauldron(leftShoulder, 1, silverPlateMat, goldMat, chainmailMat);

    const leftArm = new THREE.Group();
    leftArm.name = 'Rig_LeftArm';
    leftArm.position.y = -0.04;
    leftShoulder.add(leftArm);

    const armUpperGeo = new THREE.CylinderGeometry(0.052, 0.046, 0.12, 24);
    const leftArmUpper = new THREE.Mesh(armUpperGeo, chainmailMat);
    leftArmUpper.position.y = -0.06;
    leftArmUpper.castShadow = true;
    leftArm.add(leftArmUpper);

    const leftForearm = new THREE.Group();
    leftForearm.name = 'Rig_LeftForearm';
    leftForearm.position.y = -0.12;
    leftArm.add(leftForearm);

    const gauntletGeo = new THREE.CylinderGeometry(0.055, 0.044, 0.125, 24);
    const leftGauntlet = new THREE.Mesh(gauntletGeo, greavesMat);
    leftGauntlet.position.y = -0.06;
    leftGauntlet.castShadow = true;
    leftForearm.add(leftGauntlet);

    const wristTrimGeo = new THREE.TorusGeometry(0.046, 0.005, 8, 20);
    const leftWristTrim = new THREE.Mesh(wristTrimGeo, goldMat);
    leftWristTrim.rotation.x = Math.PI / 2;
    leftWristTrim.position.y = -0.118;
    leftForearm.add(leftWristTrim);

    const leftPaw = new THREE.Group();
    leftPaw.name = 'Rig_LeftPaw';
    leftPaw.position.y = -0.12;
    leftForearm.add(leftPaw);

    const leftPawMesh = this.createKittenPawMesh(pawWhiteMat);
    leftPaw.add(leftPawMesh);

    // Right Arm (Sword Arm)
    const rightShoulder = new THREE.Group();
    rightShoulder.name = 'Rig_RightShoulder';
    rightShoulder.position.set(-0.205, 0.06, 0.0);
    chest.add(rightShoulder);

    this.buildArticulatedPauldron(rightShoulder, -1, silverPlateMat, goldMat, chainmailMat);

    const rightArm = new THREE.Group();
    rightArm.name = 'Rig_RightArm';
    rightArm.position.y = -0.04;
    rightShoulder.add(rightArm);

    const rightArmUpper = new THREE.Mesh(armUpperGeo, chainmailMat);
    rightArmUpper.position.y = -0.06;
    rightArmUpper.castShadow = true;
    rightArm.add(rightArmUpper);

    const rightForearm = new THREE.Group();
    rightForearm.name = 'Rig_RightForearm';
    rightForearm.position.y = -0.12;
    rightArm.add(rightForearm);

    const rightGauntlet = new THREE.Mesh(gauntletGeo, greavesMat);
    rightGauntlet.position.y = -0.06;
    rightGauntlet.castShadow = true;
    rightForearm.add(rightGauntlet);

    const rightWristTrim = new THREE.Mesh(wristTrimGeo, goldMat);
    rightWristTrim.rotation.x = Math.PI / 2;
    rightWristTrim.position.y = -0.118;
    rightForearm.add(rightWristTrim);

    const rightPaw = new THREE.Group();
    rightPaw.name = 'Rig_RightPaw';
    rightPaw.position.y = -0.12;
    rightForearm.add(rightPaw);

    const rightPawMesh = this.createKittenPawMesh(pawWhiteMat);
    rightPaw.add(rightPawMesh);

    const weaponHand = new THREE.Group();
    weaponHand.name = 'Rig_WeaponHand';
    weaponHand.position.set(0, 0, 0.04);
    rightPaw.add(weaponHand);

    // 7. Weapon: MOONFANG Sword & Scabbard
    const swordMesh = this.buildMoonfangSword(steelMat, goldMat, leatherMat, gemMat);
    weaponHand.add(swordMesh);

    const scabbardMesh = this.buildScabbard(leatherMat, goldMat);
    scabbardMesh.position.set(0.20, 0.02, -0.04);
    scabbardMesh.rotation.set(0.3, 0.2, -0.3);
    hips.add(scabbardMesh);

    // 8. Hind Legs, Winged Poleyns, Engraved Silver Greaves, Sabatons & Fluffy Paws
    const {
      thigh: leftThigh,
      calf: leftCalf,
      foot: leftFoot,
    } = this.buildArticulatedLeg(hips, 'Left', 0.12, greavesMat, goldMat, chainmailMat, pawWhiteMat);

    const {
      thigh: rightThigh,
      calf: rightCalf,
      foot: rightFoot,
    } = this.buildArticulatedLeg(hips, 'Right', -0.12, greavesMat, goldMat, chainmailMat, pawWhiteMat);

    // 9. Fluffy Kitten Tail
    const tailSegments: THREE.Group[] = [];
    let prevTailParent: THREE.Group = hips;
    const numTailSegments = 5;

    for (let t = 0; t < numTailSegments; t++) {
      const seg = new THREE.Group();
      seg.name = `Rig_Tail_${t}`;
      if (t === 0) {
        seg.position.set(0, -0.05, -0.14);
        seg.rotation.x = -0.6;
      } else {
        seg.position.set(0, 0, -0.08);
      }
      prevTailParent.add(seg);
      tailSegments.push(seg);

      const radius = 0.046 - t * 0.005;
      const tailGeo = new THREE.SphereGeometry(radius, 16, 16);
      tailGeo.scale(1.0, 1.0, 1.5);
      const tailMat = t === numTailSegments - 1 ? pawWhiteMat : furMat;
      const tailMesh = new THREE.Mesh(tailGeo, tailMat);
      tailMesh.castShadow = true;
      seg.add(tailMesh);

      prevTailParent = seg;
    }

    // 10. Flowing Ivory Knight Cape with Royal Gold Crest & Draped Cowl Hood
    const { capeMesh, capeBones } = this.buildIvoryCape(chest, capeMat, cowlMat, goldMat);

    // Complete Rig
    this.rig = {
      root,
      hips,
      spine,
      chest,
      neck,
      head,
      faceShell,
      leftEar,
      rightEar,
      bow,
      leftEye,
      rightEye,
      leftShoulder,
      leftArm,
      leftForearm,
      leftPaw,
      rightShoulder,
      rightArm,
      rightForearm,
      rightPaw,
      weaponHand,
      leftThigh,
      leftCalf,
      leftFoot,
      rightThigh,
      rightCalf,
      rightFoot,
      tailSegments,
      capeBones,
      capeMesh,
      swordMesh,
      scabbardMesh,
    };
  }

  /**
   * Builds Lady Anuki's seamless sculpted 3D head, glossy sapphire corneas, coral nose,
   * whiskers, plush 3D kitten ears, and sculpted baby-pink silk ear bow.
   */
  private buildSculptedHead(
    head: THREE.Group,
    faceMat: THREE.Material,
    corneaMat: THREE.Material,
    furMat: THREE.Material,
    innerEarMat: THREE.Material,
    noseMat: THREE.Material,
    pinkBowMat: THREE.Material,
    whiskerMat: THREE.Material
  ): {
    headMesh: THREE.Mesh;
    leftEye: THREE.Mesh;
    rightEye: THREE.Mesh;
    leftEar: THREE.Group;
    rightEar: THREE.Group;
    bow: THREE.Group;
  } {
    // High-resolution sculpted 3D cranium (64x48) with plush cheeks, forward muzzle, and recessed eye sockets
    const headGeo = new THREE.SphereGeometry(0.24, 64, 48);
    const pos = headGeo.attributes.position;
    const smoothstep = (edge0: number, edge1: number, x: number): number => {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, y, z) || 1;
      const nx = x / r;
      const ny = y / r;
      const nz = z / r;

      // 1. Plush wide cheek fur swells
      const cheekWeight =
        Math.exp(-(Math.pow(Math.abs(nx) - 0.58, 2) / 0.16 + Math.pow(ny + 0.16, 2) / 0.18)) *
        smoothstep(-0.35, 0.35, nz);
      // 2. Cute forward muzzle & twin whisker-pad swells
      const frontWeight = smoothstep(0.25, 0.82, nz);
      const muzzleWeight =
        Math.exp(-(Math.pow(nx, 2) / 0.14 + Math.pow(ny + 0.22, 2) / 0.09)) * frontWeight;
      const whiskerPadWeight =
        Math.exp(-(Math.pow(Math.abs(nx) - 0.15, 2) / 0.032 + Math.pow(ny + 0.24, 2) / 0.032)) * frontWeight;
      // 3. Soft recessed orbital eye sockets so eyes nestle smoothly in 3D fur
      const eyeSocketWeight =
        Math.exp(-(Math.pow(Math.abs(nx) - 0.34, 2) / 0.032 + Math.pow(ny + 0.01, 2) / 0.032)) *
        smoothstep(0.35, 0.85, nz);

      const radialOffset =
        cheekWeight * 0.022 + muzzleWeight * 0.022 + whiskerPadWeight * 0.014 - eyeSocketWeight * 0.012;
      const newR = r + radialOffset;
      pos.setXYZ(i, nx * newR, ny * newR, nz * newR);
    }
    headGeo.scale(1.12, 0.94, 0.96);
    headGeo.computeVertexNormals();

    const headMesh = new THREE.Mesh(headGeo, faceMat);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    head.add(headMesh);

    // Glossy 3D Cornea Highlight Domes over both eyes for wet specular catchlights
    const corneaGeo = new THREE.SphereGeometry(0.044, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.42);
    const leftEye = new THREE.Mesh(corneaGeo, corneaMat);
    leftEye.position.set(0.088, -0.002, 0.208);
    leftEye.rotation.set(Math.PI * 0.48, 0, -0.34);
    head.add(leftEye);

    const rightEye = new THREE.Mesh(corneaGeo, corneaMat);
    rightEye.position.set(-0.088, -0.002, 0.208);
    rightEye.rotation.set(Math.PI * 0.48, 0, 0.34);
    head.add(rightEye);

    // Subtle 3D Coral-Pink Kitten Nose Tip matching side/3-4 profile
    const noseGeo = new THREE.SphereGeometry(0.015, 16, 12);
    noseGeo.scale(1.15, 0.78, 0.68);
    const noseMesh = new THREE.Mesh(noseGeo, noseMat);
    noseMesh.position.set(0, -0.046, 0.244);
    head.add(noseMesh);

    // Delicate 3D Whisker Filaments (3 per cheek) for side/3-4 silhouette polish
    const whiskerGeo = new THREE.CylinderGeometry(0.0012, 0.0004, 0.095, 6);
    for (const side of [1, -1]) {
      const baseAngles = [-0.14, 0.02, 0.18];
      for (let w = 0; w < 3; w++) {
        const whisker = new THREE.Mesh(whiskerGeo, whiskerMat);
        whisker.position.set(side * 0.095, -0.062 - w * 0.010, 0.222);
        whisker.rotation.set(0.18, side * -0.25, side * (Math.PI * 0.5 + baseAngles[w]));
        head.add(whisker);
      }
    }

    // Real 3D Plush Kitten Ears (sculpted cupped triangular shells with blush-pink inner ear)
    const leftEar = this.buildKittenEar(1, furMat, innerEarMat, furMat);
    leftEar.name = 'Rig_LeftEar';
    leftEar.position.set(0.148, 0.138, 0.01);
    leftEar.rotation.set(-0.08, 0.14, -0.28);
    head.add(leftEar);

    const rightEar = this.buildKittenEar(-1, furMat, innerEarMat, furMat);
    rightEar.name = 'Rig_RightEar';
    rightEar.position.set(-0.148, 0.138, 0.01);
    rightEar.rotation.set(-0.08, -0.14, 0.28);
    head.add(rightEar);

    // Real 3D Sculpted Baby-Pink Silk Ribbon Bow on Anuki's Left Ear (viewer's right)
    const bow = this.buildPinkSilkBow(pinkBowMat);
    bow.name = 'Rig_EarBow';
    bow.position.set(0.150, 0.190, 0.078);
    bow.rotation.set(-0.14, 0.22, -0.32);
    head.add(bow);

    return { headMesh, leftEye, rightEye, leftEar, rightEar, bow };
  }

  private buildKittenEar(
    side: number,
    furMat: THREE.Material,
    innerEarMat: THREE.Material,
    tuftMat: THREE.Material
  ): THREE.Group {
    const ear = new THREE.Group();

    // Sculpted rounded-triangular plush kitten ear outer shell
    const earGeo = new THREE.SphereGeometry(0.082, 24, 20);
    const ePos = earGeo.attributes.position;
    for (let i = 0; i < ePos.count; i++) {
      let x = ePos.getX(i);
      let y = ePos.getY(i);
      let z = ePos.getZ(i);
      const hNorm = (y + 0.082) / 0.164; // 0 bottom .. 1 tip
      // Taper smoothly toward rounded-pointed kitten ear tip and slightly cup the front (+Z)
      const taper = 1.0 - Math.pow(hNorm, 1.35) * 0.72;
      x *= taper * 1.08;
      y = (y + 0.082) * 0.92;
      z = z * 0.42 - Math.max(0, 0.03 - Math.abs(x)) * 0.45 * (z > 0 ? 1 : 0);
      ePos.setXYZ(i, x, y, z);
    }
    earGeo.computeVertexNormals();
    const outerMesh = new THREE.Mesh(earGeo, furMat);
    outerMesh.castShadow = true;
    ear.add(outerMesh);

    // Soft blush-pink inner ear hollow
    const innerGeo = new THREE.SphereGeometry(0.056, 18, 16);
    const iPos = innerGeo.attributes.position;
    for (let i = 0; i < iPos.count; i++) {
      let x = iPos.getX(i);
      let y = iPos.getY(i);
      let z = iPos.getZ(i);
      const hNorm = (y + 0.056) / 0.112;
      x *= (1.0 - Math.pow(hNorm, 1.35) * 0.72) * 0.92;
      y = (y + 0.056) * 0.85 + 0.014;
      z *= 0.20;
      iPos.setXYZ(i, x, y, z);
    }
    innerGeo.computeVertexNormals();
    const innerMesh = new THREE.Mesh(innerGeo, innerEarMat);
    innerMesh.position.set(0, 0, 0.018);
    ear.add(innerMesh);

    // Fluffy cream inner-ear fur tuft puff tucked inside ear hollow
    const tuftGeo = new THREE.SphereGeometry(0.018, 12, 10);
    tuftGeo.scale(1.0, 0.7, 0.45);
    const tuftMesh = new THREE.Mesh(tuftGeo, tuftMat);
    tuftMesh.position.set(-side * 0.015, 0.028, 0.018);
    ear.add(tuftMesh);

    return ear;
  }

  private buildPinkSilkBow(pinkBowMat: THREE.Material): THREE.Group {
    const bow = new THREE.Group();

    // Two sculpted pinched-and-flared satin loops
    const loopGeo = new THREE.SphereGeometry(0.036, 20, 16);
    const lPos = loopGeo.attributes.position;
    for (let i = 0; i < lPos.count; i++) {
      let x = lPos.getX(i);
      let y = lPos.getY(i);
      let z = lPos.getZ(i);
      // Pinch near x=0 (knot) and flare outward + gently crease along horizontal midline
      const distOut = Math.abs(x) / 0.036;
      const pinch = 0.35 + 0.75 * distOut;
      y *= pinch * 0.78;
      z *= 0.42 * (1.0 - 0.25 * Math.exp(-Math.pow(y / 0.01, 2)));
      x *= 1.15;
      lPos.setXYZ(i, x, y, z);
    }
    loopGeo.computeVertexNormals();

    const leftLoop = new THREE.Mesh(loopGeo, pinkBowMat);
    leftLoop.position.set(0.034, 0.004, 0);
    leftLoop.rotation.z = 0.14;
    leftLoop.castShadow = true;
    bow.add(leftLoop);

    const rightLoop = new THREE.Mesh(loopGeo, pinkBowMat);
    rightLoop.position.set(-0.034, 0.004, 0);
    rightLoop.rotation.z = -0.14;
    rightLoop.castShadow = true;
    bow.add(rightLoop);

    // Wrapped center silk knot
    const knotGeo = new THREE.SphereGeometry(0.015, 16, 14);
    knotGeo.scale(0.85, 1.05, 0.82);
    const knot = new THREE.Mesh(knotGeo, pinkBowMat);
    knot.castShadow = true;
    bow.add(knot);

    // Two fluttering ribbon tails
    const tailGeo = new THREE.BoxGeometry(0.018, 0.052, 0.006);
    const tailL = new THREE.Mesh(tailGeo, pinkBowMat);
    tailL.position.set(0.022, -0.028, 0.002);
    tailL.rotation.set(0.08, 0, 0.45);
    bow.add(tailL);

    const tailR = new THREE.Mesh(tailGeo, pinkBowMat);
    tailR.position.set(-0.022, -0.028, 0.002);
    tailR.rotation.set(0.08, 0, -0.45);
    bow.add(tailR);

    return bow;
  }

  private buildArticulatedPauldron(
    shoulder: THREE.Group,
    side: number,
    silverMat: THREE.Material,
    goldMat: THREE.Material,
    chainmailMat: THREE.Material
  ): void {
    // Chainmail shoulder gusset beneath pauldron
    const gusset = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), chainmailMat);
    gusset.position.set(0, -0.025, 0);
    shoulder.add(gusset);

    // 3 overlapping articulated silver shoulder lames with gold rolled rims
    for (let tier = 0; tier < 3; tier++) {
      const r = 0.092 - tier * 0.008;
      const lameGeo = new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48);
      const lame = new THREE.Mesh(lameGeo, silverMat);
      lame.position.set(side * tier * 0.006, -tier * 0.026, 0);
      lame.rotation.z = side * (-0.34 - tier * 0.14);
      lame.castShadow = true;
      shoulder.add(lame);

      const rimGeo = new THREE.TorusGeometry(r * 0.96, 0.0055, 8, 24);
      const rim = new THREE.Mesh(rimGeo, goldMat);
      rim.rotation.set(Math.PI * 0.5, side * (-0.34 - tier * 0.14), 0);
      rim.position.set(side * tier * 0.006, -tier * 0.026 - 0.012, 0);
      shoulder.add(rim);
    }
  }

  private createTassetPlate(
    width: number,
    height: number,
    armorMat: THREE.Material,
    goldMat: THREE.Material
  ): THREE.Group {
    const tasset = new THREE.Group();

    const shape = new THREE.Shape();
    shape.moveTo(-width * 0.5, height * 0.45);
    shape.lineTo(width * 0.5, height * 0.45);
    shape.lineTo(width * 0.44, -height * 0.25);
    shape.lineTo(0, -height * 0.52);
    shape.lineTo(-width * 0.44, -height * 0.25);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    geo.center();

    const plate = new THREE.Mesh(geo, armorMat);
    plate.castShadow = true;
    tasset.add(plate);

    // Gold top trim strip & center rivet
    const trim = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.012, 0.024), goldMat);
    trim.position.y = height * 0.42;
    tasset.add(trim);

    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 10), goldMat);
    rivet.position.set(0, -height * 0.36, 0.012);
    tasset.add(rivet);

    return tasset;
  }

  private buildArticulatedLeg(
    hips: THREE.Group,
    sideLabel: 'Left' | 'Right',
    xOffset: number,
    greavesMat: THREE.Material,
    goldMat: THREE.Material,
    chainmailMat: THREE.Material,
    pawWhiteMat: THREE.Material
  ): { thigh: THREE.Group; calf: THREE.Group; foot: THREE.Group } {
    const thigh = new THREE.Group();
    thigh.name = `Rig_${sideLabel}Thigh`;
    thigh.position.set(xOffset, -0.08, 0.0);
    hips.add(thigh);

    const thighGeo = new THREE.CylinderGeometry(0.068, 0.056, 0.16, 24);
    const thighMesh = new THREE.Mesh(thighGeo, chainmailMat);
    thighMesh.position.y = -0.08;
    thighMesh.castShadow = true;
    thigh.add(thighMesh);

    const calf = new THREE.Group();
    calf.name = `Rig_${sideLabel}Calf`;
    calf.position.y = -0.16;
    thigh.add(calf);

    // Sculpted Winged Knee Poleyn with Gold Boss
    const poleynGeo = new THREE.SphereGeometry(0.054, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.58);
    const poleyn = new THREE.Mesh(poleynGeo, greavesMat);
    poleyn.rotation.x = Math.PI * 0.5;
    poleyn.position.set(0, 0.02, 0.044);
    poleyn.castShadow = true;
    calf.add(poleyn);

    const poleynRim = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.005, 8, 20), goldMat);
    poleynRim.position.set(0, 0.02, 0.042);
    calf.add(poleynRim);

    // Flared Engraved Silver Shin Greave with Gold Collar Trim
    const greaveGeo = new THREE.CylinderGeometry(0.060, 0.048, 0.15, 24);
    const greave = new THREE.Mesh(greaveGeo, greavesMat);
    greave.position.y = -0.07;
    greave.castShadow = true;
    calf.add(greave);

    const greaveTrim = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.005, 8, 20), goldMat);
    greaveTrim.rotation.x = Math.PI / 2;
    greaveTrim.position.y = -0.01;
    calf.add(greaveTrim);

    const foot = new THREE.Group();
    foot.name = `Rig_${sideLabel}Foot`;
    foot.position.y = -0.14;
    calf.add(foot);

    const footMesh = this.createHindKittenPaw(pawWhiteMat);
    footMesh.position.set(0, -0.018, 0.03);
    foot.add(footMesh);

    const sabatonGeo = new THREE.CylinderGeometry(0.048, 0.054, 0.085, 20, 1, false, 0, Math.PI);
    const sabaton = new THREE.Mesh(sabatonGeo, greavesMat);
    sabaton.rotation.x = -Math.PI * 0.5;
    sabaton.position.set(0, 0.005, 0.035);
    foot.add(sabaton);

    return { thigh, calf, foot };
  }

  private createKittenPawMesh(furMat: THREE.Material): THREE.Group {
    const pawGroup = new THREE.Group();

    const palmGeo = new THREE.SphereGeometry(0.044, 18, 16);
    palmGeo.scale(1.0, 0.76, 1.15);
    const palmMesh = new THREE.Mesh(palmGeo, furMat);
    palmMesh.castShadow = true;
    pawGroup.add(palmMesh);

    const toeGeo = new THREE.SphereGeometry(0.016, 12, 12);
    toeGeo.scale(1.0, 0.8, 1.1);

    const toeOffsets = [-0.03, -0.01, 0.01, 0.03];
    for (let i = 0; i < 4; i++) {
      const toe = new THREE.Mesh(toeGeo, furMat);
      toe.position.set(toeOffsets[i], -0.012, 0.044 - Math.abs(toeOffsets[i]) * 0.2);
      toe.castShadow = true;
      pawGroup.add(toe);
    }

    return pawGroup;
  }

  private createHindKittenPaw(furMat: THREE.Material): THREE.Group {
    const footGroup = new THREE.Group();

    const archGeo = new THREE.SphereGeometry(0.05, 18, 16);
    archGeo.scale(0.85, 0.65, 1.35);
    const archMesh = new THREE.Mesh(archGeo, furMat);
    archMesh.castShadow = true;
    footGroup.add(archMesh);

    const toeGeo = new THREE.SphereGeometry(0.017, 12, 12);
    toeGeo.scale(0.95, 0.75, 1.1);

    const toeOffsets = [-0.028, -0.009, 0.009, 0.028];
    for (let i = 0; i < 4; i++) {
      const toe = new THREE.Mesh(toeGeo, furMat);
      toe.position.set(toeOffsets[i], -0.014, 0.06 - Math.abs(toeOffsets[i]) * 0.15);
      toe.castShadow = true;
      footGroup.add(toe);
    }

    return footGroup;
  }

  private buildMoonfangSword(
    steelMat: THREE.Material,
    goldMat: THREE.Material,
    leatherMat: THREE.Material,
    gemMat: THREE.Material
  ): THREE.Group {
    const sword = new THREE.Group();
    sword.name = 'Weapon_Moonfang';

    const bladeLength = 0.62;
    const bladeWidth = 0.058;
    const bladeThickness = 0.016;

    // Beveled diamond-cross-section knightly broadsword blade
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, bladeThickness * 0.5);
    bladeShape.lineTo(bladeWidth * 0.5, 0);
    bladeShape.lineTo(0, -bladeThickness * 0.5);
    bladeShape.lineTo(-bladeWidth * 0.5, 0);
    bladeShape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: bladeLength,
      bevelEnabled: false,
      steps: 1,
    });
    bladeGeo.rotateX(-Math.PI / 2);
    const blade = new THREE.Mesh(bladeGeo, steelMat);
    blade.position.y = 0.04;
    blade.castShadow = true;
    sword.add(blade);

    const tipGeo = new THREE.ConeGeometry(bladeWidth * 0.5, 0.13, 4);
    tipGeo.scale(1.0, 1.0, bladeThickness / bladeWidth);
    const tip = new THREE.Mesh(tipGeo, steelMat);
    tip.position.y = bladeLength + 0.04 + 0.065;
    tip.castShadow = true;
    sword.add(tip);

    const fullerGeo = new THREE.BoxGeometry(0.011, bladeLength * 0.72, bladeThickness * 0.95);
    const fullerMat = new THREE.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.9, roughness: 0.25 });
    const fuller = new THREE.Mesh(fullerGeo, fullerMat);
    fuller.position.y = bladeLength / 2 + 0.02;
    sword.add(fuller);

    const guardGeo = new THREE.BoxGeometry(0.20, 0.028, 0.034);
    const guard = new THREE.Mesh(guardGeo, goldMat);
    guard.position.y = 0.04;
    guard.castShadow = true;
    sword.add(guard);

    const wingGeo = new THREE.ConeGeometry(0.022, 0.055, 12);
    const leftWing = new THREE.Mesh(wingGeo, goldMat);
    leftWing.position.set(0.10, 0.05, 0);
    sword.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, goldMat);
    rightWing.position.set(-0.10, 0.05, 0);
    sword.add(rightWing);

    const gemGeo = new THREE.OctahedronGeometry(0.018);
    const gem = new THREE.Mesh(gemGeo, gemMat);
    gem.position.set(0, 0.04, 0.02);
    sword.add(gem);

    const hiltGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.12, 16);
    const hilt = new THREE.Mesh(hiltGeo, leatherMat);
    hilt.position.y = -0.02;
    sword.add(hilt);

    const pommelGeo = new THREE.SphereGeometry(0.028, 16, 16);
    const pommel = new THREE.Mesh(pommelGeo, goldMat);
    pommel.position.y = -0.09;
    pommel.castShadow = true;
    sword.add(pommel);

    sword.position.set(0, 0, 0.02);
    sword.rotation.set(Math.PI / 2, 0, 0);

    return sword;
  }

  private buildScabbard(leatherMat: THREE.Material, goldMat: THREE.Material): THREE.Group {
    const scabbard = new THREE.Group();
    scabbard.name = 'Scabbard_Moonfang';

    const sheathGeo = new THREE.BoxGeometry(0.065, 0.65, 0.03);
    const sheath = new THREE.Mesh(sheathGeo, leatherMat);
    sheath.position.y = -0.32;
    sheath.castShadow = true;
    scabbard.add(sheath);

    const locketGeo = new THREE.BoxGeometry(0.07, 0.04, 0.035);
    const locket = new THREE.Mesh(locketGeo, goldMat);
    locket.position.y = 0.0;
    scabbard.add(locket);

    const chapeGeo = new THREE.ConeGeometry(0.035, 0.08, 12);
    chapeGeo.scale(1.0, 1.0, 0.5);
    const chape = new THREE.Mesh(chapeGeo, goldMat);
    chape.position.y = -0.66;
    chape.rotation.x = Math.PI;
    scabbard.add(chape);

    return scabbard;
  }

  private buildIvoryCape(
    chestParent: THREE.Group,
    capeMat: THREE.Material,
    cowlMat: THREE.Material,
    goldMat: THREE.Material
  ): { capeMesh: THREE.Mesh; capeBones: THREE.Group[] } {
    const claspGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.014, 16);
    const leftClasp = new THREE.Mesh(claspGeo, goldMat);
    leftClasp.rotation.x = Math.PI / 2;
    leftClasp.position.set(0.12, 0.14, -0.06);
    chestParent.add(leftClasp);

    const rightClasp = new THREE.Mesh(claspGeo, goldMat);
    rightClasp.rotation.x = Math.PI / 2;
    rightClasp.position.set(-0.12, 0.14, -0.06);
    chestParent.add(rightClasp);

    const capeBones: THREE.Group[] = [];
    let prevBone: THREE.Group = chestParent;
    const numCapeBones = 4;

    for (let b = 0; b < numCapeBones; b++) {
      const bone = new THREE.Group();
      bone.name = `Rig_CapeBone_${b}`;
      if (b === 0) {
        bone.position.set(0, 0.14, -0.14);
      } else {
        bone.position.set(0, -0.15, -0.01);
      }
      prevBone.add(bone);
      capeBones.push(bone);
      prevBone = bone;
    }

    const widthTop = 0.38;
    const widthBottom = 0.58;
    const height = 0.64;

    const capeGeo = new THREE.PlaneGeometry(widthBottom, height, 24, 32);
    const pos = capeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const normalizedY = (y + height / 2) / height;
      const widthFactor = (1 - normalizedY) + normalizedY * (widthTop / widthBottom);
      pos.setX(i, pos.getX(i) * widthFactor);

      const x = pos.getX(i);
      pos.setZ(i, -Math.cos((x / (widthBottom / 2)) * (Math.PI / 2.4)) * 0.05);
    }
    capeGeo.computeVertexNormals();

    // Soft draped ivory cowl hood resting naturally at back of neck (turnaround BACK view)
    const cowlBackGeo = new THREE.TorusGeometry(0.135, 0.030, 14, 28, Math.PI * 1.15);
    const cowlBackMesh = new THREE.Mesh(cowlBackGeo, cowlMat);
    cowlBackMesh.scale.set(1.05, 1.0, 0.72);
    cowlBackMesh.rotation.set(Math.PI * 0.48, 0, Math.PI * 0.42);
    cowlBackMesh.position.set(0, 0.115, -0.12);
    cowlBackMesh.castShadow = true;
    chestParent.add(cowlBackMesh);

    const capeMesh = new THREE.Mesh(capeGeo, capeMat);
    capeMesh.rotation.y = Math.PI;
    capeMesh.castShadow = true;
    capeMesh.receiveShadow = true;
    capeMesh.position.set(0, -0.18, -0.21);
    chestParent.add(capeMesh);

    return { capeMesh, capeBones };
  }
}
