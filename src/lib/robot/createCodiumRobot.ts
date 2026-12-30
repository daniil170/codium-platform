import * as THREE from 'three'
import {
  createBeveledRoundedPlate,
  createRoundedBoxGeometry,
  createRoundedScreenPlane,
} from './geometry'
import { createFaceScreen, type FaceScreenController } from './faceScreen'

export interface CodiumRobotRig {
  root: THREE.Group
  bodyBob: THREE.Group
  pelvis: THREE.Group
  torso: THREE.Group
  chestCore: THREE.Mesh
  neck: THREE.Group
  head: THREE.Group
  earLeft: THREE.Group
  earRight: THREE.Group
  leftArm: THREE.Group
  leftForearm: THREE.Group
  leftHand: THREE.Group
  rightArm: THREE.Group
  rightForearm: THREE.Group
  rightHand: THREE.Group
  leftLeg: THREE.Group
  leftFoot: THREE.Group
  rightLeg: THREE.Group
  rightFoot: THREE.Group
  faceScreen: FaceScreenController
  glowMaterials: THREE.MeshStandardMaterial[]
  dispose: () => void
}

export function createCodiumRobot(): CodiumRobotRig {
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []

  const trackGeom = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g)
    return g
  }
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m)
    return m
  }

  // Brand Palette (matched to gallery/logo.jpg & mascot-b-cubebot)
  const orangeShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FF6D1A'),
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.38,
      clearcoatRoughness: 0.24,
    }),
  )

  const indigoEarMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#5C5AF6'),
      roughness: 0.32,
      metalness: 0.08,
      clearcoat: 0.32,
      clearcoatRoughness: 0.22,
    }),
  )

  const darkGraphiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#151821'),
      roughness: 0.48,
      metalness: 0.28,
    }),
  )

  const jointMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#232836'),
      roughness: 0.42,
      metalness: 0.45,
    }),
  )

  const limbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E8ECF4'),
      roughness: 0.36,
      metalness: 0.12,
    }),
  )

  const indigoGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#818CF8'),
      emissive: new THREE.Color('#6366F1'),
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.1,
    }),
  )

  const faceScreen = createFaceScreen()

  const screenFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: faceScreen.texture,
      emissiveMap: faceScreen.texture,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.0,
    }),
  )

  const glassLensMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFFFFF'),
      transparent: true,
      opacity: 0.09,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    }),
  )

  const root = new THREE.Group()
  root.name = 'CodiBotRoot'

  const bodyBob = new THREE.Group()
  bodyBob.name = 'BodyBob'
  root.add(bodyBob)

  // ========================
  // PELVIS & LEGS
  // ========================
  const pelvis = new THREE.Group()
  pelvis.name = 'Pelvis'
  pelvis.position.set(0, 0.56, 0)
  bodyBob.add(pelvis)

  const pelvisCore = new THREE.Mesh(
    trackGeom(createRoundedBoxGeometry(0.52, 0.20, 0.40, 0.08, 10)),
    darkGraphiteMat,
  )
  pelvisCore.castShadow = true
  pelvisCore.receiveShadow = true
  pelvis.add(pelvisCore)

  const beltFront = new THREE.Mesh(
    trackGeom(createRoundedBoxGeometry(0.38, 0.09, 0.425, 0.04, 8)),
    orangeShellMat,
  )
  beltFront.position.set(0, 0.01, 0.01)
  beltFront.castShadow = true
  pelvis.add(beltFront)

  const beltBuckle = new THREE.Mesh(
    trackGeom(createRoundedBoxGeometry(0.10, 0.045, 0.04, 0.018, 6)),
    indigoGlowMat,
  )
  beltBuckle.position.set(0, 0.01, 0.215)
  pelvis.add(beltBuckle)

  const buildLeg = (side: -1 | 1): { leg: THREE.Group; foot: THREE.Group } => {
    const leg = new THREE.Group()
    leg.name = side === -1 ? 'LeftLeg' : 'RightLeg'
    leg.position.set(side * 0.19, -0.05, 0)
    pelvis.add(leg)

    const hipJoint = new THREE.Mesh(
      trackGeom(new THREE.SphereGeometry(0.10, 18, 18)),
      jointMat,
    )
    hipJoint.castShadow = true
    leg.add(hipJoint)

    const thigh = new THREE.Mesh(
      trackGeom(new THREE.CapsuleGeometry(0.088, 0.12, 10, 18)),
      limbMat,
    )
    thigh.position.set(0, -0.13, 0)
    thigh.castShadow = true
    leg.add(thigh)

    const kneeCuff = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.098, 0.098, 0.07, 20)),
      jointMat,
    )
    kneeCuff.position.set(0, -0.24, 0)
    kneeCuff.castShadow = true
    leg.add(kneeCuff)

    const foot = new THREE.Group()
    foot.name = side === -1 ? 'LeftFoot' : 'RightFoot'
    foot.position.set(0, -0.35, 0.02)
    leg.add(foot)

    const shoeUpper = new THREE.Mesh(
      trackGeom(createRoundedBoxGeometry(0.24, 0.17, 0.36, 0.075, 12, 0.01)),
      orangeShellMat,
    )
    shoeUpper.position.set(0, -0.02, 0.04)
    shoeUpper.castShadow = true
    shoeUpper.receiveShadow = true
    foot.add(shoeUpper)

    const shoeSole = new THREE.Mesh(
      trackGeom(createRoundedBoxGeometry(0.255, 0.065, 0.38, 0.028, 10)),
      darkGraphiteMat,
    )
    shoeSole.position.set(0, -0.125, 0.04)
    shoeSole.castShadow = true
    shoeSole.receiveShadow = true
    foot.add(shoeSole)

    const soleAccent = new THREE.Mesh(
      trackGeom(createRoundedBoxGeometry(0.26, 0.022, 0.36, 0.01, 8)),
      indigoGlowMat,
    )
    soleAccent.position.set(0, -0.095, 0.04)
    foot.add(soleAccent)

    return { leg, foot }
  }

  const { leg: leftLeg, foot: leftFoot } = buildLeg(-1)
  const { leg: rightLeg, foot: rightFoot } = buildLeg(1)

  // ========================
  // TORSO & ARMS
  // ========================
  const torso = new THREE.Group()
  torso.name = 'Torso'
  torso.position.set(0, 0.64, 0)
  bodyBob.add(torso)

  // Waist connector
  const waistRing = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.21, 0.19, 0.12, 24)),
    jointMat,
  )
  waistRing.position.set(0, 0.03, 0)
  waistRing.castShadow = true
  torso.add(waistRing)

  // Main rounded orange body shell
  const torsoShell = new THREE.Mesh(
    trackGeom(createRoundedBoxGeometry(0.78, 0.62, 0.56, 0.22, 18, 0.02)),
    orangeShellMat,
  )
  torsoShell.position.set(0, 0.34, 0)
  torsoShell.castShadow = true
  torsoShell.receiveShadow = true
  torso.add(torsoShell)

  // Front dark chest plate
  const chestPlate = new THREE.Mesh(
    trackGeom(createBeveledRoundedPlate(0.46, 0.32, 0.07, 0.11, 0.018, 5)),
    darkGraphiteMat,
  )
  chestPlate.position.set(0, 0.35, 0.268)
  chestPlate.castShadow = true
  torso.add(chestPlate)

  // Glowing chest core pill
  const chestCore = new THREE.Mesh(
    trackGeom(createRoundedBoxGeometry(0.20, 0.068, 0.03, 0.03, 10)),
    indigoGlowMat,
  )
  chestCore.position.set(0, 0.35, 0.30)
  torso.add(chestCore)

  // Back power pack (gives a finished 360 silhouette)
  const backpack = new THREE.Mesh(
    trackGeom(createRoundedBoxGeometry(0.46, 0.38, 0.16, 0.07, 12)),
    darkGraphiteMat,
  )
  backpack.position.set(0, 0.35, -0.26)
  backpack.castShadow = true
  torso.add(backpack)

  for (const sx of [-0.11, 0.11]) {
    const bar = new THREE.Mesh(
      trackGeom(createRoundedBoxGeometry(0.045, 0.20, 0.03, 0.02, 6)),
      indigoGlowMat,
    )
    bar.position.set(sx, 0.35, -0.335)
    torso.add(bar)
  }

  // Arms
  const buildArm = (
    side: -1 | 1,
  ): { arm: THREE.Group; forearm: THREE.Group; hand: THREE.Group } => {
    const shoulderSocket = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 20)),
      jointMat,
    )
    shoulderSocket.rotation.z = (side * Math.PI) / 2
    shoulderSocket.position.set(side * 0.39, 0.45, 0)
    torso.add(shoulderSocket)

    const arm = new THREE.Group()
    arm.name = side === -1 ? 'LeftArm' : 'RightArm'
    arm.position.set(side * 0.46, 0.45, 0)
    torso.add(arm)

    const shoulderBall = new THREE.Mesh(
      trackGeom(new THREE.SphereGeometry(0.098, 18, 18)),
      jointMat,
    )
    shoulderBall.castShadow = true
    arm.add(shoulderBall)

    const upperArm = new THREE.Mesh(
      trackGeom(new THREE.CapsuleGeometry(0.074, 0.13, 10, 16)),
      limbMat,
    )
    upperArm.position.set(0, -0.14, 0)
    upperArm.castShadow = true
    arm.add(upperArm)

    const forearm = new THREE.Group()
    forearm.name = side === -1 ? 'LeftForearm' : 'RightForearm'
    forearm.position.set(0, -0.27, 0)
    arm.add(forearm)

    const elbowBall = new THREE.Mesh(
      trackGeom(new THREE.SphereGeometry(0.076, 16, 16)),
      jointMat,
    )
    elbowBall.castShadow = true
    forearm.add(elbowBall)

    const gauntlet = new THREE.Mesh(
      trackGeom(createRoundedBoxGeometry(0.17, 0.22, 0.17, 0.07, 12)),
      orangeShellMat,
    )
    gauntlet.position.set(0, -0.12, 0)
    gauntlet.castShadow = true
    forearm.add(gauntlet)

    const wristCuff = new THREE.Mesh(
      trackGeom(new THREE.CylinderGeometry(0.072, 0.076, 0.04, 18)),
      indigoEarMat,
    )
    wristCuff.position.set(0, -0.23, 0)
    forearm.add(wristCuff)

    const hand = new THREE.Group()
    hand.name = side === -1 ? 'LeftHand' : 'RightHand'
    hand.position.set(0, -0.28, 0)
    forearm.add(hand)

    const palm = new THREE.Mesh(
      trackGeom(createRoundedBoxGeometry(0.13, 0.13, 0.10, 0.045, 10)),
      darkGraphiteMat,
    )
    palm.castShadow = true
    hand.add(palm)

    // Thumb + two cute rounded fingers
    const thumb = new THREE.Mesh(
      trackGeom(new THREE.CapsuleGeometry(0.026, 0.055, 6, 12)),
      limbMat,
    )
    thumb.position.set(-side * 0.065, -0.01, 0.035)
    thumb.rotation.z = side * 0.55
    thumb.castShadow = true
    hand.add(thumb)

    for (const fx of [-0.032, 0.032]) {
      const finger = new THREE.Mesh(
        trackGeom(new THREE.CapsuleGeometry(0.025, 0.065, 6, 12)),
        limbMat,
      )
      finger.position.set(fx, -0.085, 0)
      finger.castShadow = true
      hand.add(finger)
    }

    return { arm, forearm, hand }
  }

  const { arm: leftArm, forearm: leftForearm, hand: leftHand } = buildArm(-1)
  const { arm: rightArm, forearm: rightForearm, hand: rightHand } = buildArm(1)

  // ========================
  // NECK & HEAD (EXACT LOGO PROPORTIONS)
  // ========================
  const neck = new THREE.Group()
  neck.name = 'Neck'
  neck.position.set(0, 0.66, 0)
  torso.add(neck)

  const neckCollar = new THREE.Mesh(
    trackGeom(new THREE.CylinderGeometry(0.14, 0.16, 0.14, 24)),
    jointMat,
  )
  neckCollar.position.set(0, 0.04, 0)
  neckCollar.castShadow = true
  neck.add(neckCollar)

  const neckGlowRing = new THREE.Mesh(
    trackGeom(new THREE.TorusGeometry(0.148, 0.018, 12, 32)),
    indigoGlowMat,
  )
  neckGlowRing.rotation.x = Math.PI / 2
  neckGlowRing.position.set(0, 0.045, 0)
  neck.add(neckGlowRing)

  const head = new THREE.Group()
  head.name = 'Head'
  head.position.set(0, 0.53, 0)
  neck.add(head)

  // Main Orange Head Box — faithfully matches gallery/logo.jpg
  const headShell = new THREE.Mesh(
    trackGeom(createRoundedBoxGeometry(1.26, 1.00, 0.84, 0.24, 22, 0.022)),
    orangeShellMat,
  )
  headShell.castShadow = true
  headShell.receiveShadow = true
  head.add(headShell)

  // Dark Screen Bezel embedded on front
  const screenBezel = new THREE.Mesh(
    trackGeom(createBeveledRoundedPlate(0.92, 0.68, 0.08, 0.18, 0.02, 6)),
    darkGraphiteMat,
  )
  screenBezel.position.set(0, -0.005, 0.405)
  head.add(screenBezel)

  // Dynamic OLED Screen Plane
  const screenPlane = new THREE.Mesh(
    trackGeom(createRoundedScreenPlane(0.84, 0.61, 0.15)),
    screenFaceMat,
  )
  screenPlane.position.set(0, -0.005, 0.447)
  head.add(screenPlane)

  // Glossy Protective Glass Lens
  const glassLens = new THREE.Mesh(
    trackGeom(createRoundedScreenPlane(0.86, 0.63, 0.155)),
    glassLensMat,
  )
  glassLens.position.set(0, -0.005, 0.451)
  head.add(glassLens)

  // Back of Head Detail Panel
  const rearPanel = new THREE.Mesh(
    trackGeom(createBeveledRoundedPlate(0.68, 0.44, 0.05, 0.11, 0.015, 4)),
    darkGraphiteMat,
  )
  rearPanel.position.set(0, 0, -0.415)
  head.add(rearPanel)

  const rearGlowDot = new THREE.Mesh(
    trackGeom(createRoundedBoxGeometry(0.18, 0.05, 0.025, 0.02, 8)),
    indigoGlowMat,
  )
  rearGlowDot.position.set(0, 0.05, -0.44)
  head.add(rearGlowDot)

  // Side Indigo Ear Modules (left & right)
  const buildEar = (side: -1 | 1): THREE.Group => {
    const ear = new THREE.Group()
    ear.name = side === -1 ? 'EarLeft' : 'EarRight'
    ear.position.set(side * 0.66, -0.01, 0)
    head.add(ear)

    const mount = new THREE.Mesh(
      trackGeom(createRoundedBoxGeometry(0.10, 0.30, 0.24, 0.035, 8)),
      darkGraphiteMat,
    )
    mount.position.set(-side * 0.02, 0, 0)
    ear.add(mount)

    const earBlock = new THREE.Mesh(
      trackGeom(createRoundedBoxGeometry(0.18, 0.44, 0.34, 0.085, 16, 0.015)),
      indigoEarMat,
    )
    earBlock.position.set(side * 0.04, 0, 0)
    earBlock.castShadow = true
    earBlock.receiveShadow = true
    ear.add(earBlock)

    const earGlowStrip = new THREE.Mesh(
      trackGeom(createRoundedBoxGeometry(0.03, 0.22, 0.05, 0.012, 6)),
      indigoGlowMat,
    )
    earGlowStrip.position.set(side * 0.125, 0, 0)
    ear.add(earGlowStrip)

    return ear
  }

  const earLeft = buildEar(-1)
  const earRight = buildEar(1)

  const dispose = () => {
    geometries.forEach((g) => g.dispose())
    materials.forEach((m) => m.dispose())
    faceScreen.dispose()
  }

  return {
    root,
    bodyBob,
    pelvis,
    torso,
    chestCore,
    neck,
    head,
    earLeft,
    earRight,
    leftArm,
    leftForearm,
    leftHand,
    rightArm,
    rightForearm,
    rightHand,
    leftLeg,
    leftFoot,
    rightLeg,
    rightFoot,
    faceScreen,
    glowMaterials: [indigoGlowMat],
    dispose,
  }
}
