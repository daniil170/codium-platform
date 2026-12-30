import * as THREE from 'three'

/**
 * Creates a smooth rounded-box (capsule-cuboid) BufferGeometry with exact
 * analytical normals so specular highlights flow seamlessly across edges.
 */
export function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  segments = 16,
  pillow = 0,
): THREE.BufferGeometry {
  const maxR = Math.min(width, height, depth) * 0.49
  const r = Math.max(0.002, Math.min(radius, maxR))

  const geom = new THREE.BoxGeometry(width, height, depth, segments, segments, segments)
  const pos = geom.attributes.position as THREE.BufferAttribute
  const norm = geom.attributes.normal as THREE.BufferAttribute

  const hx = width * 0.5
  const hy = height * 0.5
  const hz = depth * 0.5
  const ix = hx - r
  const iy = hy - r
  const iz = hz - r

  const v = new THREE.Vector3()
  const q = new THREE.Vector3()
  const n = new THREE.Vector3()

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)

    q.set(
      THREE.MathUtils.clamp(v.x, -ix, ix),
      THREE.MathUtils.clamp(v.y, -iy, iy),
      THREE.MathUtils.clamp(v.z, -iz, iz),
    )

    n.subVectors(v, q)
    if (n.lengthSq() > 1e-10) {
      n.normalize()
    } else {
      n.set(0, 0, 1)
    }

    v.copy(q).addScaledVector(n, r)

    if (pillow > 0) {
      const nx = v.x / hx
      const ny = v.y / hy
      const nz = v.z / hz
      const factor = 1 + pillow * (1 - 0.35 * (nx * nx + ny * ny + nz * nz))
      v.multiplyScalar(factor)
    }

    pos.setXYZ(i, v.x, v.y, v.z)
    norm.setXYZ(i, n.x, n.y, n.z)
  }

  pos.needsUpdate = true
  norm.needsUpdate = true
  geom.computeBoundingSphere()
  geom.computeBoundingBox()
  return geom
}

/**
 * Creates a rounded rectangle Shape centered at (0, 0).
 */
export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  const r = Math.min(radius, width / 2, height / 2)

  shape.moveTo(x + r, y)
  shape.lineTo(x + width - r, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + r)
  shape.lineTo(x + width, y + height - r)
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  shape.lineTo(x + r, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)

  return shape
}

/**
 * Creates a beveled rounded-rectangle ExtrudeGeometry centered along Z.
 */
export function createBeveledRoundedPlate(
  width: number,
  height: number,
  depth: number,
  cornerRadius: number,
  bevelSize = 0.015,
  bevelSegments = 5,
): THREE.BufferGeometry {
  const innerW = Math.max(0.02, width - bevelSize * 2)
  const innerH = Math.max(0.02, height - bevelSize * 2)
  const shape = createRoundedRectShape(innerW, innerH, Math.max(0.005, cornerRadius - bevelSize))
  const extrudeDepth = Math.max(0.004, depth - bevelSize * 2)

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments,
    curveSegments: 24,
  })
  geom.center()
  geom.computeVertexNormals()
  return geom
}

/**
 * Creates a flat rounded-rectangle plane with normalized UVs in [0, 1] x [0, 1]
 * so a CanvasTexture maps 1:1 onto the screen.
 */
export function createRoundedScreenPlane(width: number, height: number, radius: number): THREE.BufferGeometry {
  const shape = createRoundedRectShape(width, height, radius)
  const geom = new THREE.ShapeGeometry(shape, 24)
  const pos = geom.attributes.position as THREE.BufferAttribute
  const uv = geom.attributes.uv as THREE.BufferAttribute

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    uv.setXY(i, (x + width / 2) / width, (y + height / 2) / height)
  }
  uv.needsUpdate = true
  return geom
}
