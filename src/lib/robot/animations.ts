import * as THREE from 'three'
import type { CodiumRobotRig } from './createCodiumRobot'
import type { RobotExpression } from './faceScreen'

export type RobotAction =
  | 'idle'
  | 'wave'
  | 'talk'
  | 'think'
  | 'point'
  | 'celebrate'
  | 'walk'

export type IdleQuirk =
  | 'touchFace'
  | 'hop'
  | 'sneeze'
  | 'lookAround'
  | 'stretch'
  | 'happyWiggle'

export interface RobotAnimationState {
  action: RobotAction
  expressionOverride: RobotExpression | null
  followCursor: boolean
  idleLife: boolean
  pointerX: number // -1..1
  pointerY: number // -1..1
  isMoving: boolean
  moveSpeed: number
}

const damp = THREE.MathUtils.damp

const DEFAULT_EXPRESSION_BY_ACTION: Record<RobotAction, RobotExpression> = {
  idle: 'idle',
  wave: 'wink',
  talk: 'talking',
  think: 'thinking',
  point: 'pointing',
  celebrate: 'excited',
  walk: 'idle',
}

const IDLE_MOODS: RobotExpression[] = [
  'idle',
  'logo',
  'happy',
  'curious',
  'idle',
  'wink',
  'thinking',
  'cozy',
]

const QUIRK_DURATIONS: Record<IdleQuirk, number> = {
  touchFace: 2.75,
  hop: 1.45,
  sneeze: 2.45,
  lookAround: 2.4,
  stretch: 2.2,
  happyWiggle: 1.85,
}

const ALL_QUIRKS: IdleQuirk[] = [
  'touchFace',
  'hop',
  'sneeze',
  'lookAround',
  'stretch',
  'happyWiggle',
]

export class RobotAnimator {
  private time = 0
  private blinkTimer = 2.2
  private blinkValue = 0

  // Autonomous idle mood & glance state
  private moodTimer = 2.0
  private currentIdleMood: RobotExpression = 'logo'
  private glanceTimer = 1.6
  private glanceTargetX = 0
  private glanceTargetY = 0
  private glanceX = 0
  private glanceY = 0

  // Autonomous idle quirk state
  private activeQuirk: IdleQuirk | null = null
  private quirkElapsed = 0
  private nextQuirkTimer = 2.2
  private lastQuirk: IdleQuirk | null = null

  triggerQuirk(quirk: IdleQuirk) {
    this.activeQuirk = quirk
    this.quirkElapsed = 0
    this.lastQuirk = quirk
  }

  getActiveQuirk(): IdleQuirk | null {
    return this.activeQuirk
  }

  private pickRandomQuirk(): IdleQuirk {
    const pool = ALL_QUIRKS.filter((q) => q !== this.lastQuirk)
    return pool[Math.floor(Math.random() * pool.length)]
  }

  update(rig: CodiumRobotRig, dt: number, state: RobotAnimationState) {
    const safeDt = Math.min(dt, 0.05)
    this.time += safeDt
    const t = this.time

    // Natural periodic blinking
    this.blinkTimer -= safeDt
    if (this.blinkTimer <= 0) {
      if (this.blinkTimer > -0.16) {
        const p = Math.abs(this.blinkTimer / 0.16)
        this.blinkValue = Math.sin(p * Math.PI)
      } else {
        this.blinkValue = 0
        this.blinkTimer = 2.0 + Math.random() * 2.8
      }
    } else {
      this.blinkValue = 0
    }

    const activeAction: RobotAction = state.isMoving ? 'walk' : state.action

    // Cancel active idle quirk if robot switches to another action or moves
    if (activeAction !== 'idle' || !state.idleLife) {
      this.activeQuirk = null
      this.quirkElapsed = 0
    }

    // Autonomous idle mood & eye glance updates
    if (activeAction === 'idle' && state.idleLife) {
      this.moodTimer -= safeDt
      if (this.moodTimer <= 0) {
        const pool = IDLE_MOODS.filter((m) => m !== this.currentIdleMood)
        const nextMood = pool[Math.floor(Math.random() * pool.length)]
        this.currentIdleMood = nextMood
        this.moodTimer =
          nextMood === 'wink' || nextMood === 'thinking'
            ? 1.4 + Math.random() * 0.8
            : 2.0 + Math.random() * 2.4
      }

      this.glanceTimer -= safeDt
      if (this.glanceTimer <= 0) {
        if (Math.random() < 0.35) {
          this.glanceTargetX = 0
          this.glanceTargetY = 0
        } else {
          this.glanceTargetX = (Math.random() * 2 - 1) * 0.85
          this.glanceTargetY = (Math.random() * 2 - 1) * 0.5
        }
        this.glanceTimer = 1.1 + Math.random() * 2.0
      }

      if (this.activeQuirk) {
        this.quirkElapsed += safeDt
        if (this.quirkElapsed >= QUIRK_DURATIONS[this.activeQuirk]) {
          this.activeQuirk = null
          this.quirkElapsed = 0
          // Unpredictable organic intervals: sometimes quick, sometimes calm
          this.nextQuirkTimer = 2.2 + Math.random() * 4.8
        }
      } else {
        this.nextQuirkTimer -= safeDt
        if (this.nextQuirkTimer <= 0) {
          this.triggerQuirk(this.pickRandomQuirk())
        }
      }
    } else {
      this.glanceTargetX = 0
      this.glanceTargetY = 0
    }

    this.glanceX = damp(this.glanceX, this.glanceTargetX, 6, safeDt)
    this.glanceY = damp(this.glanceY, this.glanceTargetY, 6, safeDt)

    // Target pose variables
    let bobY = Math.sin(t * 2.2) * 0.025
    let bodyPitch = 0
    let bodyRoll = 0

    let torsoPitch = Math.sin(t * 2.2 - 0.4) * 0.025
    let torsoYaw = 0
    let torsoRoll = 0

    let headPitch = Math.sin(t * 2.2 - 0.8) * 0.03
    let headYaw = 0
    let headRoll = 0

    let lArmX = 0.06
    let lArmZ = -0.18
    let lForearmX = -0.22
    const lHandZ = 0

    let rArmX = 0.06
    let rArmZ = 0.18
    let rForearmX = -0.22
    let rHandZ = 0

    let lLegX = 0
    let rLegX = 0
    let lFootX = 0
    let rFootX = 0

    let earBounce = Math.sin(t * 3.0) * 0.015
    let talkAmount = 0
    let glowPulse = 1.15 + Math.sin(t * 2.5) * 0.2
    let quirkExpression: RobotExpression | null = null

    // Cursor tracking + subtle autonomous glance
    const cursorX = state.followCursor ? THREE.MathUtils.clamp(state.pointerX, -1, 1) : 0
    const cursorY = state.followCursor ? THREE.MathUtils.clamp(state.pointerY, -1, 1) : 0
    const lookX = THREE.MathUtils.clamp(cursorX * 0.75 + this.glanceX * 0.45, -1, 1)
    const lookY = THREE.MathUtils.clamp(cursorY * 0.75 + this.glanceY * 0.45, -1, 1)

    if (state.followCursor && activeAction !== 'think' && !this.activeQuirk) {
      headYaw += lookX * 0.36
      headPitch += -lookY * 0.22
      torsoYaw += lookX * 0.12
    }

    switch (activeAction) {
      case 'idle': {
        // Gentle idle breathing + subtle weight shift
        lArmZ = -0.18 - Math.sin(t * 2.0) * 0.03
        rArmZ = 0.18 + Math.sin(t * 2.0) * 0.03

        if (state.idleLife && !this.activeQuirk) {
          torsoRoll = Math.sin(t * 1.1) * 0.025
          headRoll += this.glanceX * 0.08
          if (!state.followCursor) {
            headYaw += this.glanceX * 0.22
            headPitch += -this.glanceY * 0.15
          }
        }

        // Choreographed random idle quirks
        if (this.activeQuirk === 'touchFace') {
          const qt = this.quirkElapsed
          const dur = QUIRK_DURATIONS.touchFace
          const lift = Math.min(1, qt / 0.45) * Math.min(1, (dur - qt) / 0.45)
          const rub = Math.sin(qt * 9.0) * 0.14 * lift

          // Raise arm (+X) up to cheek/screen edge without clipping into visor
          rArmX = THREE.MathUtils.lerp(rArmX, -1.92, lift)
          rArmZ = THREE.MathUtils.lerp(rArmZ, 0.26 + rub * 0.4, lift)
          rForearmX = THREE.MathUtils.lerp(rForearmX, -1.24 + rub * 0.5, lift)
          rHandZ = -0.15 * lift

          // Tilt head gently into hand
          headRoll = THREE.MathUtils.lerp(headRoll, -0.16, lift)
          headYaw = THREE.MathUtils.lerp(headYaw, 0.12, lift)
          headPitch = THREE.MathUtils.lerp(headPitch, 0.08, lift)
          torsoRoll = THREE.MathUtils.lerp(torsoRoll, 0.05, lift)

          lArmZ = -0.24
          earBounce = Math.sin(qt * 8) * 0.025 * lift
          quirkExpression = 'cozy'
        } else if (this.activeQuirk === 'hop') {
          const qt = this.quirkElapsed
          if (qt < 0.22) {
            // Anticipation crouch
            const p = qt / 0.22
            bobY = -0.11 * p
            bodyPitch = 0.12 * p
            lLegX = -0.22 * p
            rLegX = -0.22 * p
            lFootX = 0.18 * p
            rFootX = 0.18 * p
            lArmX = 0.28 * p
            rArmX = 0.28 * p
            quirkExpression = 'happy'
          } else if (qt < 1.2) {
            // Two cheerful hops
            const hopPhase = ((qt - 0.22) / 0.49) % 1
            const arc = Math.sin(hopPhase * Math.PI)
            bobY = arc * 0.34
            bodyPitch = -0.05 * arc
            headPitch = -0.12 * arc
            lArmX = -0.25
            rArmX = -0.25
            lArmZ = -0.4 - arc * 1.45
            rArmZ = 0.4 + arc * 1.45
            lLegX = arc * 0.26
            rLegX = arc * 0.26
            lFootX = -arc * 0.22
            rFootX = -arc * 0.22
            earBounce = arc * 0.055
            glowPulse = 1.65 + arc * 0.55
            quirkExpression = 'excited'
          } else {
            // Soft landing cushion
            const p = 1 - (qt - 1.2) / 0.25
            bobY = -0.06 * p
            bodyPitch = 0.07 * p
            lLegX = -0.12 * p
            rLegX = -0.12 * p
            quirkExpression = 'happy'
          }
        } else if (this.activeQuirk === 'sneeze') {
          const qt = this.quirkElapsed
          if (qt < 1.0) {
            // Stage 1: Inhale buildup + quiver
            const p = Math.min(1, qt / 0.75)
            const shiver = qt > 0.35 ? Math.sin(qt * 44) * 0.025 : 0
            bobY = 0.05 * p
            torsoPitch = -0.18 * p
            headPitch = -0.34 * p + shiver
            headRoll = shiver * 1.5
            lArmX = -0.75 * p
            rArmX = -0.75 * p
            lArmZ = -0.22
            rArmZ = 0.22
            lForearmX = -1.1 * p
            rForearmX = -1.1 * p
            quirkExpression = 'sneeze_buildup'
          } else if (qt < 1.42) {
            // Stage 2: ACHOO!
            const p = (qt - 1.0) / 0.42
            const snap = Math.sin(Math.min(1, p * 2.2) * (Math.PI / 2))
            bobY = Math.sin(p * Math.PI) * 0.14
            torsoPitch = 0.26 * snap
            headPitch = 0.42 * snap
            lArmX = 0.25
            rArmX = 0.25
            lArmZ = -0.95 * snap
            rArmZ = 0.95 * snap
            lForearmX = -0.15
            rForearmX = -0.15
            earBounce = 0.065 * snap
            glowPulse = 2.1
            quirkExpression = 'sneeze_achoo'
          } else {
            // Stage 3: Shake head & shy recover
            const p = 1 - (qt - 1.42) / (QUIRK_DURATIONS.sneeze - 1.42)
            headYaw = Math.sin(qt * 18) * 0.22 * p
            headRoll = Math.cos(qt * 14) * 0.1 * p
            quirkExpression = 'wink'
          }
        } else if (this.activeQuirk === 'lookAround') {
          const qt = this.quirkElapsed
          const sweep = Math.sin((qt / QUIRK_DURATIONS.lookAround) * Math.PI * 2)
          headYaw = sweep * 0.52
          torsoYaw = sweep * 0.18
          headRoll = -sweep * 0.12
          earBounce = Math.sin(qt * 11) * 0.035
          lArmZ = -0.25
          rArmZ = 0.25
          quirkExpression = 'curious'
        } else if (this.activeQuirk === 'stretch') {
          const qt = this.quirkElapsed
          const env = Math.sin((qt / QUIRK_DURATIONS.stretch) * Math.PI)
          bobY = 0.06 * env
          torsoPitch = -0.12 * env
          headPitch = -0.14 * env
          lArmX = -0.2 * env
          rArmX = -0.2 * env
          lArmZ = -0.18 - 1.85 * env
          rArmZ = 0.18 + 1.85 * env
          lForearmX = -0.15
          rForearmX = -0.15
          earBounce = 0.03 * env
          quirkExpression = 'happy'
        } else if (this.activeQuirk === 'happyWiggle') {
          const qt = this.quirkElapsed
          const env = Math.sin((qt / QUIRK_DURATIONS.happyWiggle) * Math.PI)
          const groove = Math.sin(qt * 12)
          bobY = Math.abs(groove) * 0.055 * env
          torsoRoll = groove * 0.1 * env
          headRoll = -groove * 0.12 * env
          lArmZ = -0.3 - Math.abs(groove) * 0.35 * env
          rArmZ = 0.3 + Math.abs(groove) * 0.35 * env
          lForearmX = -0.65 * env
          rForearmX = -0.65 * env
          earBounce = groove * 0.045 * env
          glowPulse = 1.55 + Math.abs(groove) * 0.4 * env
          quirkExpression = 'logo'
        }

        break
      }

      case 'wave': {
        bobY = Math.abs(Math.sin(t * 4.5)) * 0.045
        torsoRoll = -0.06
        headRoll = 0.09
        headPitch -= 0.05

        rArmX = -0.35
        rArmZ = 2.05 + Math.sin(t * 8.5) * 0.28
        rForearmX = -0.22
        rHandZ = Math.sin(t * 8.5 - 0.5) * 0.25

        lArmX = 0.12
        lArmZ = -0.26
        lForearmX = -0.3
        earBounce = Math.sin(t * 8.5) * 0.04
        glowPulse = 1.5 + Math.sin(t * 6) * 0.35
        break
      }

      case 'talk': {
        bobY = Math.sin(t * 3.8) * 0.025
        torsoPitch = 0.05 + Math.sin(t * 4.2) * 0.04
        torsoYaw += Math.sin(t * 2.4) * 0.08
        headPitch += Math.sin(t * 5.2) * 0.06

        lArmX = -0.55 + Math.sin(t * 4.5) * 0.18
        lArmZ = -0.32 - Math.cos(t * 3.5) * 0.08
        lForearmX = -0.85 + Math.sin(t * 5.0) * 0.22

        rArmX = -0.62 + Math.cos(t * 4.5) * 0.2
        rArmZ = 0.32 + Math.sin(t * 3.5) * 0.08
        rForearmX = -0.85 + Math.cos(t * 5.0) * 0.22

        talkAmount = 0.5 + 0.5 * Math.sin(t * 14) * Math.cos(t * 6.5)
        glowPulse = 1.45 + talkAmount * 0.65
        break
      }

      case 'think': {
        bobY = Math.sin(t * 1.6) * 0.018
        torsoPitch = 0.06
        torsoYaw = -0.14
        headPitch = -0.12
        headRoll = -0.14
        headYaw = 0.18

        rArmX = -1.1
        rArmZ = 0.12
        rForearmX = -1.4
        rHandZ = -0.2

        lArmX = 0.15
        lArmZ = -0.22
        lForearmX = -0.38
        earBounce = Math.sin(t * 4) * 0.02
        glowPulse = 1.0 + Math.sin(t * 5) * 0.45
        break
      }

      case 'point': {
        bobY = Math.sin(t * 3.0) * 0.025
        torsoYaw = -0.22
        torsoPitch = 0.06
        headYaw = 0.12
        headRoll = 0.06

        rArmX = -1.35
        rArmZ = 0.32 - Math.sin(t * 4.5) * 0.05
        rForearmX = -0.12
        rHandZ = 0

        lArmX = 0.16
        lArmZ = -0.24
        lForearmX = -0.42
        glowPulse = 1.6 + Math.sin(t * 4) * 0.25
        break
      }

      case 'celebrate': {
        const jump = Math.abs(Math.sin(t * 6.2))
        bobY = jump * 0.22
        bodyPitch = -0.06 * jump
        torsoPitch = -0.08
        headPitch = -0.12
        headRoll = Math.sin(t * 6.2) * 0.1

        lArmX = -0.3
        lArmZ = -2.35 - Math.sin(t * 9) * 0.18
        lForearmX = -0.2

        rArmX = -0.3
        rArmZ = 2.35 + Math.sin(t * 9) * 0.18
        rForearmX = -0.2

        lLegX = jump * 0.28
        rLegX = jump * 0.28
        lFootX = -jump * 0.22
        rFootX = -jump * 0.22

        earBounce = Math.sin(t * 12) * 0.05
        glowPulse = 1.85 + jump * 0.65
        break
      }

      case 'walk': {
        const stride = state.isMoving ? Math.max(1, state.moveSpeed) * 7.5 : 7.0
        const swing = Math.sin(t * stride)
        bobY = Math.abs(Math.cos(t * stride)) * 0.075
        bodyPitch = 0.08
        bodyRoll = swing * 0.045
        torsoYaw = -swing * 0.12
        headRoll = -swing * 0.04

        lLegX = swing * 0.58
        rLegX = -swing * 0.58
        lFootX = -swing * 0.22
        rFootX = swing * 0.22

        lArmX = -swing * 0.52
        rArmX = swing * 0.52
        lArmZ = -0.22
        rArmZ = 0.22
        lForearmX = -0.45
        rForearmX = -0.45
        earBounce = Math.abs(swing) * 0.035
        break
      }
    }

    const speed = this.activeQuirk === 'sneeze' || this.activeQuirk === 'hop' ? 16 : 10
    rig.bodyBob.position.y = damp(rig.bodyBob.position.y, bobY, speed, safeDt)
    rig.bodyBob.rotation.x = damp(rig.bodyBob.rotation.x, bodyPitch, speed, safeDt)
    rig.bodyBob.rotation.z = damp(rig.bodyBob.rotation.z, bodyRoll, speed, safeDt)

    rig.torso.rotation.x = damp(rig.torso.rotation.x, torsoPitch, speed, safeDt)
    rig.torso.rotation.y = damp(rig.torso.rotation.y, torsoYaw, speed, safeDt)
    rig.torso.rotation.z = damp(rig.torso.rotation.z, torsoRoll, speed, safeDt)

    rig.head.rotation.x = damp(rig.head.rotation.x, headPitch, speed, safeDt)
    rig.head.rotation.y = damp(rig.head.rotation.y, headYaw, speed, safeDt)
    rig.head.rotation.z = damp(rig.head.rotation.z, headRoll, speed, safeDt)

    rig.earLeft.position.y = damp(rig.earLeft.position.y, -0.01 + earBounce, 14, safeDt)
    rig.earRight.position.y = damp(rig.earRight.position.y, -0.01 + earBounce, 14, safeDt)

    rig.leftArm.rotation.x = damp(rig.leftArm.rotation.x, lArmX, speed, safeDt)
    rig.leftArm.rotation.z = damp(rig.leftArm.rotation.z, lArmZ, speed, safeDt)
    rig.leftForearm.rotation.x = damp(rig.leftForearm.rotation.x, lForearmX, speed, safeDt)
    rig.leftHand.rotation.z = damp(rig.leftHand.rotation.z, lHandZ, speed, safeDt)

    rig.rightArm.rotation.x = damp(rig.rightArm.rotation.x, rArmX, speed, safeDt)
    rig.rightArm.rotation.z = damp(rig.rightArm.rotation.z, rArmZ, speed, safeDt)
    rig.rightForearm.rotation.x = damp(rig.rightForearm.rotation.x, rForearmX, speed, safeDt)
    rig.rightHand.rotation.z = damp(rig.rightHand.rotation.z, rHandZ, speed, safeDt)

    rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, lLegX, speed, safeDt)
    rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, rLegX, speed, safeDt)
    rig.leftFoot.rotation.x = damp(rig.leftFoot.rotation.x, lFootX, speed, safeDt)
    rig.rightFoot.rotation.x = damp(rig.rightFoot.rotation.x, rFootX, speed, safeDt)

    for (const mat of rig.glowMaterials) {
      mat.emissiveIntensity = damp(mat.emissiveIntensity, glowPulse, 10, safeDt)
    }

    let expression: RobotExpression
    if (state.expressionOverride) {
      expression = state.expressionOverride
    } else if (quirkExpression) {
      expression = quirkExpression
    } else if (activeAction === 'idle' && state.idleLife) {
      expression = this.currentIdleMood
    } else {
      expression = DEFAULT_EXPRESSION_BY_ACTION[activeAction]
    }

    rig.faceScreen.update({
      expression,
      time: t,
      blink: this.blinkValue,
      talkAmount,
      lookX: quirkExpression === 'sneeze_buildup' ? 0 : lookX,
      lookY: quirkExpression === 'sneeze_buildup' ? 0 : lookY,
    })
  }
}
