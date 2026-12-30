import * as THREE from 'three'

export type RobotExpression =
  | 'logo'
  | 'idle'
  | 'happy'
  | 'talking'
  | 'thinking'
  | 'pointing'
  | 'excited'
  | 'wink'
  | 'curious'
  | 'cozy'
  | 'sneeze_buildup'
  | 'sneeze_achoo'

export interface FaceScreenController {
  texture: THREE.CanvasTexture
  update: (opts: {
    expression: RobotExpression
    time: number
    blink: number // 0 = open, 1 = closed
    talkAmount: number // 0..1
    lookX: number // -1..1
    lookY: number // -1..1
  }) => void
  dispose: () => void
}

export function createFaceScreen(): FaceScreenController {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 768
  const ctx = canvas.getContext('2d')!

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  let lastKey = ''

  const drawGlowStroke = (drawPath: () => void, color: string, width: number, glow = 18) => {
    ctx.save()
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.shadowColor = color
    ctx.shadowBlur = glow
    drawPath()
    ctx.stroke()
    ctx.restore()
  }

  const drawChevronUpEye = (cx: number, cy: number, rx: number, ry: number, stroke = 34) => {
    drawGlowStroke(
      () => {
        ctx.beginPath()
        ctx.moveTo(cx - rx, cy + ry * 0.48)
        ctx.quadraticCurveTo(cx - rx * 0.14, cy - ry * 0.56, cx, cy - ry * 0.56)
        ctx.quadraticCurveTo(cx + rx * 0.14, cy - ry * 0.56, cx + rx, cy + ry * 0.48)
      },
      '#F8FAFC',
      stroke,
      20,
    )
  }

  const drawChevronSideEye = (cx: number, cy: number, dir: 1 | -1, size = 54, color = '#F8FAFC') => {
    drawGlowStroke(
      () => {
        ctx.beginPath()
        ctx.moveTo(cx - dir * size * 0.65, cy - size * 0.62)
        ctx.lineTo(cx + dir * size * 0.55, cy)
        ctx.lineTo(cx - dir * size * 0.65, cy + size * 0.62)
      },
      color,
      34,
      22,
    )
  }

  const drawPillEye = (
    cx: number,
    cy: number,
    w: number,
    h: number,
    blink: number,
    lookX: number,
    lookY: number,
  ) => {
    const openH = Math.max(12, h * (1 - blink * 0.92))
    const ox = lookX * 28
    const oy = -lookY * 20

    ctx.save()
    ctx.fillStyle = '#F8FAFC'
    ctx.shadowColor = 'rgba(248, 250, 252, 0.85)'
    ctx.shadowBlur = 22
    ctx.beginPath()
    ctx.roundRect(cx + ox - w / 2, cy + oy - openH / 2, w, openH, Math.min(w, openH) / 2)
    ctx.fill()

    if (openH > 40) {
      ctx.shadowBlur = 0
      ctx.fillStyle = 'rgba(129, 140, 248, 0.25)'
      ctx.beginPath()
      ctx.arc(cx + ox + w * 0.16, cy + oy - openH * 0.18, 13, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  const drawSmile = (cx: number, cy: number, rx: number, ry: number, color = '#F8FAFC', stroke = 32) => {
    drawGlowStroke(
      () => {
        ctx.beginPath()
        ctx.moveTo(cx - rx, cy - ry * 0.35)
        ctx.quadraticCurveTo(cx, cy + ry * 0.95, cx + rx, cy - ry * 0.35)
      },
      color,
      stroke,
      18,
    )
  }

  const drawBlush = (cx: number, cy: number, rx = 44, ry = 20, alpha = 0.42) => {
    ctx.save()
    ctx.fillStyle = `rgba(251, 113, 133, ${alpha})`
    ctx.shadowColor = 'rgba(251, 113, 133, 0.6)'
    ctx.shadowBlur = 20
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  const update: FaceScreenController['update'] = ({
    expression,
    time,
    blink,
    talkAmount,
    lookX,
    lookY,
  }) => {
    const qBlink = Math.round(blink * 30) / 30
    const qTalk = Math.round(talkAmount * 20) / 20
    const qLookX = Math.round(lookX * 40) / 40
    const qLookY = Math.round(lookY * 40) / 40
    const animTick =
      expression === 'thinking' || expression === 'sneeze_buildup' || expression === 'sneeze_achoo'
        ? Math.floor(time * 10) % 20
        : 0
    const key = `${expression}|${qBlink}|${qTalk}|${qLookX}|${qLookY}|${animTick}`
    if (key === lastKey) return
    lastKey = key

    const W = canvas.width
    const H = canvas.height

    const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.5, W * 0.62)
    bgGrad.addColorStop(0, '#1A1E29')
    bgGrad.addColorStop(1, '#0F1218')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, W, H)

    const aura = ctx.createRadialGradient(W * 0.5, H * 0.5, 20, W * 0.5, H * 0.5, W * 0.45)
    aura.addColorStop(0, 'rgba(99, 102, 241, 0.09)')
    aura.addColorStop(1, 'rgba(99, 102, 241, 0)')
    ctx.fillStyle = aura
    ctx.fillRect(0, 0, W, H)

    const leftEyeX = W * 0.315
    const rightEyeX = W * 0.685
    const eyeY = H * 0.415
    const mouthX = W * 0.5
    const mouthY = H * 0.655

    const lx = qLookX * 24
    const ly = -qLookY * 16

    if (expression === 'logo' || expression === 'happy') {
      const squash = expression === 'happy' ? qBlink * 0.35 : 0
      drawChevronUpEye(leftEyeX + lx * 0.6, eyeY + ly * 0.6, 86, 68 * (1 - squash), 34)
      drawChevronUpEye(rightEyeX + lx * 0.6, eyeY + ly * 0.6, 86, 68 * (1 - squash), 34)
      drawSmile(mouthX + lx * 0.4, mouthY + ly * 0.4, 96, 68)
      if (expression === 'happy') {
        drawBlush(leftEyeX - 45, eyeY + 125, 44, 18, 0.32)
        drawBlush(rightEyeX + 45, eyeY + 125, 44, 18, 0.32)
      }
    } else if (expression === 'cozy') {
      // Happy rosy-cheek face when touching/patting own face
      drawChevronUpEye(leftEyeX + lx * 0.4, eyeY + ly * 0.4, 84, 58, 32)
      drawChevronUpEye(rightEyeX + lx * 0.4, eyeY + ly * 0.4, 84, 58, 32)
      drawBlush(leftEyeX - 38, eyeY + 115, 52, 22, 0.48)
      drawBlush(rightEyeX + 38, eyeY + 115, 52, 22, 0.48)
      drawSmile(mouthX + lx * 0.3, mouthY + ly * 0.3, 82, 54)
    } else if (expression === 'curious') {
      // One larger wide eye + one slightly smaller eye + small 'o' / tilted smile
      drawPillEye(leftEyeX, eyeY - 10, 90, 134, qBlink, qLookX, qLookY)
      drawPillEye(rightEyeX, eyeY + 8, 74, 88, qBlink, qLookX, qLookY)
      drawGlowStroke(
        () => {
          ctx.beginPath()
          ctx.moveTo(mouthX + lx * 0.3 - 55, mouthY + 8)
          ctx.quadraticCurveTo(mouthX + lx * 0.3, mouthY + 34, mouthX + lx * 0.3 + 58, mouthY - 8)
        },
        '#F8FAFC',
        26,
        16,
      )
    } else if (expression === 'sneeze_buildup') {
      // Tightly squeezed > < eyes with subtle quiver + wavy nose-tickle mouth
      const jx = Math.sin(time * 42) * 5
      const jy = Math.cos(time * 36) * 4
      drawChevronSideEye(leftEyeX + jx, eyeY + jy, 1, 58)
      drawChevronSideEye(rightEyeX + jx, eyeY + jy, -1, 58)
      drawGlowStroke(
        () => {
          ctx.beginPath()
          ctx.moveTo(mouthX - 65 + jx, mouthY + 10 + jy)
          ctx.quadraticCurveTo(mouthX - 22 + jx, mouthY - 18 + jy, mouthX + jx, mouthY + 10 + jy)
          ctx.quadraticCurveTo(mouthX + 22 + jx, mouthY + 34 + jy, mouthX + 65 + jx, mouthY + 10 + jy)
        },
        '#F8FAFC',
        26,
        18,
      )
    } else if (expression === 'sneeze_achoo') {
      // Explosive >< eyes + wide open O mouth + starburst lines
      drawChevronSideEye(leftEyeX, eyeY + 12, 1, 64)
      drawChevronSideEye(rightEyeX, eyeY + 12, -1, 64)

      ctx.save()
      ctx.fillStyle = '#F8FAFC'
      ctx.shadowColor = '#818CF8'
      ctx.shadowBlur = 24
      ctx.beginPath()
      ctx.ellipse(mouthX, mouthY + 16, 46, 58, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // Little sneeze sparks
      drawGlowStroke(
        () => {
          ctx.beginPath()
          ctx.moveTo(mouthX - 115, mouthY + 55)
          ctx.lineTo(mouthX - 165, mouthY + 88)
          ctx.moveTo(mouthX + 115, mouthY + 55)
          ctx.lineTo(mouthX + 165, mouthY + 88)
          ctx.moveTo(mouthX, mouthY + 95)
          ctx.lineTo(mouthX, mouthY + 145)
        },
        '#A5B4FC',
        14,
        18,
      )
    } else if (expression === 'excited') {
      drawChevronSideEye(leftEyeX + lx * 0.5, eyeY + ly * 0.5, 1, 66)
      drawChevronSideEye(rightEyeX + lx * 0.5, eyeY + ly * 0.5, -1, 66)
      ctx.save()
      ctx.fillStyle = '#F8FAFC'
      ctx.shadowColor = '#818CF8'
      ctx.shadowBlur = 20
      ctx.beginPath()
      ctx.moveTo(mouthX - 88, mouthY - 14)
      ctx.lineTo(mouthX + 88, mouthY - 14)
      ctx.quadraticCurveTo(mouthX + 88, mouthY + 76, mouthX, mouthY + 76)
      ctx.quadraticCurveTo(mouthX - 88, mouthY + 76, mouthX - 88, mouthY - 14)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    } else if (expression === 'wink') {
      drawPillEye(leftEyeX, eyeY, 82, 118, qBlink, qLookX, qLookY)
      drawChevronUpEye(rightEyeX + lx * 0.5, eyeY + ly * 0.5, 82, 58, 32)
      drawSmile(mouthX + lx * 0.4, mouthY + ly * 0.4, 88, 60)
    } else if (expression === 'thinking') {
      drawPillEye(leftEyeX, eyeY - 10, 78, 108, qBlink * 0.4, 0.35, 0.55)
      drawPillEye(rightEyeX, eyeY + 8, 82, 52, 0.15, 0.35, 0.55)

      const dotCount = 3
      const activeDot = Math.floor(time * 4) % 4
      for (let d = 0; d < dotCount; d++) {
        const dx = mouthX + (d - 1) * 58
        const isActive = d < activeDot
        ctx.save()
        ctx.fillStyle = isActive ? '#818CF8' : '#475569'
        ctx.shadowColor = '#818CF8'
        ctx.shadowBlur = isActive ? 22 : 0
        ctx.beginPath()
        ctx.arc(dx, mouthY + (isActive ? -8 : 0), isActive ? 18 : 13, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    } else if (expression === 'talking') {
      drawPillEye(leftEyeX, eyeY, 82, 116, qBlink, qLookX, qLookY)
      drawPillEye(rightEyeX, eyeY, 82, 116, qBlink, qLookX, qLookY)

      const openH = 16 + qTalk * 58
      const mouthW = 92 + (1 - qTalk) * 34
      ctx.save()
      ctx.fillStyle = '#F8FAFC'
      ctx.shadowColor = 'rgba(129, 140, 248, 0.75)'
      ctx.shadowBlur = 18
      ctx.beginPath()
      ctx.roundRect(
        mouthX + lx * 0.35 - mouthW / 2,
        mouthY + ly * 0.35 - openH / 2 + 12,
        mouthW,
        openH,
        Math.min(mouthW, openH) / 2,
      )
      ctx.fill()
      ctx.restore()
    } else if (expression === 'pointing') {
      drawPillEye(leftEyeX, eyeY, 82, 118, qBlink, qLookX, qLookY)
      drawChevronUpEye(rightEyeX + lx * 0.5, eyeY + ly * 0.5, 82, 56, 32)
      drawSmile(mouthX + lx * 0.4, mouthY + ly * 0.4, 92, 62, '#A5B4FC', 30)
    } else {
      // 'idle'
      drawPillEye(leftEyeX, eyeY, 82, 118, qBlink, qLookX, qLookY)
      drawPillEye(rightEyeX, eyeY, 82, 118, qBlink, qLookX, qLookY)
      drawSmile(mouthX + lx * 0.4, mouthY + ly * 0.4, 84, 56)
    }

    // Subtle micro-pixel grid overlay
    ctx.save()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.018)'
    for (let y = 0; y < H; y += 12) {
      ctx.fillRect(0, y, W, 2)
    }
    ctx.restore()

    texture.needsUpdate = true
  }

  return {
    texture,
    update,
    dispose: () => texture.dispose(),
  }
}
