import * as THREE from 'three'

// ─── CAN PROFILE 1: Rounded Curved Shoulder (Top Row) ──────────────────────
export function buildCurvedCanProfile(radius, height, neckRadius, options = {}) {
  const { closeTop = false } = options
  const pts = []
  const halfH = height / 2

  // Chime base
  const archHeight = radius * 0.28
  const chimeRadius = radius * 0.88
  for (let i = 0; i <= 15; i++) {
    const t = i / 15
    const x = t * chimeRadius
    const y = -halfH + archHeight * Math.cos((x / chimeRadius) * (Math.PI / 2))
    pts.push(new THREE.Vector2(x, y))
  }

  // Heel
  const heelHeight = radius * 0.05
  for (let i = 1; i <= 8; i++) {
    const t = i / 8
    const angle = t * (Math.PI / 2)
    const x = chimeRadius + (radius - chimeRadius) * Math.sin(angle)
    const y = -halfH + heelHeight * (1 - Math.cos(angle))
    pts.push(new THREE.Vector2(x, y))
  }

  // Curved shoulder
  const targetAngleDeg = 28
  const maxArcAngleRad = ((90 - targetAngleDeg) * Math.PI) / 180
  const dx = radius - neckRadius
  const shoulderRadius = dx / (1 - Math.cos(maxArcAngleRad))
  const shoulderHeight = shoulderRadius * Math.sin(maxArcAngleRad)

  const bodyStartY = -halfH + heelHeight
  const bodyEndY = halfH - shoulderHeight

  // Body
  for (let i = 1; i <= 10; i++) {
    const t = i / 10
    pts.push(new THREE.Vector2(radius, bodyStartY + t * (bodyEndY - bodyStartY)))
  }

  // Soft Shoulder Arc
  const centerX = radius - shoulderRadius
  const centerY = bodyEndY
  for (let i = 1; i <= 30; i++) {
    const t = i / 30
    const angle = t * maxArcAngleRad
    const x = centerX + shoulderRadius * Math.cos(angle)
    const y = centerY + shoulderRadius * Math.sin(angle)
    pts.push(new THREE.Vector2(x, y))
  }

  pts.push(new THREE.Vector2(neckRadius, halfH))

  // Optionally seal the neck into a smooth rounded dome nub instead of
  // leaving it open — an open neck models a bare valve (fine seen from far
  // away, like the Hero shelf), but a close-up "capped" product shot needs
  // a fully solid top with nothing to see into.
  if (closeTop) {
    const domeCapHeight = neckRadius * 0.9
    const steps = 12
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      const angle = t * (Math.PI / 2)
      pts.push(new THREE.Vector2(
        neckRadius * Math.cos(angle),
        halfH + domeCapHeight * Math.sin(angle)
      ))
    }
  }

  return { pts, shoulderHeight }
}

// ─── CAN PROFILE 2: Flat Chamfer Bevel (Bottom Row) ──────────────────────
function buildFlatCanProfile(radius, height, neckRadius, options = {}) {
  const { closeTop = false } = options
  const pts = []
  const halfH = height / 2

  // Chime base
  const archHeight = radius * 0.28
  const chimeRadius = radius * 0.88
  for (let i = 0; i <= 15; i++) {
    const t = i / 15
    const x = t * chimeRadius
    const y = -halfH + archHeight * Math.cos((x / chimeRadius) * (Math.PI / 2))
    pts.push(new THREE.Vector2(x, y))
  }

  // Heel
  const heelHeight = radius * 0.05
  for (let i = 1; i <= 8; i++) {
    const t = i / 8
    const angle = t * (Math.PI / 2)
    const x = chimeRadius + (radius - chimeRadius) * Math.sin(angle)
    const y = -halfH + heelHeight * (1 - Math.cos(angle))
    pts.push(new THREE.Vector2(x, y))
  }

  // Flat Chamfer calculation
  const shoulderHeight = (radius - neckRadius) * 0.75 // Straight diagonal slant
  const bodyStartY = -halfH + heelHeight
  const bodyEndY = halfH - shoulderHeight

  // Straight body
  pts.push(new THREE.Vector2(radius, bodyStartY))
  pts.push(new THREE.Vector2(radius, bodyEndY))

  // Sharp/Flat bevel line straight to neck
  pts.push(new THREE.Vector2(neckRadius, halfH))

  // Optionally seal into a genuinely flat top disc (not a dome) — matches a
  // plain, unlabeled flat-cap can with no open valve hole.
  if (closeTop) {
    pts.push(new THREE.Vector2(0, halfH))
  }

  return { pts, shoulderHeight }
}

export function drawLabelCanvas(ctx, W, H, color, logoImg) {
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = 'rgba(201,168,76,0.85)'
  ctx.fillRect(0, H * 0.085, W, H * 0.012)
  ctx.fillRect(0, H * 0.9, W, H * 0.012)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  if (logoImg && logoImg.complete && logoImg.naturalWidth) {
    const maxW = W * 0.50, maxH = H * 0.82
    const aspect = logoImg.naturalWidth / logoImg.naturalHeight
    let w = maxW, h = maxW / aspect
    if (h > maxH) { h = maxH; w = maxH * aspect }
    ctx.drawImage(logoImg, W / 2 - w / 2, H / 2 - h / 2, w, h)
  } else {
    ctx.font = 'bold 80px Inter, system-ui, sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.95)'
    ctx.fillText('RDZ', W / 2, H / 2)
  }
}

function buildLabelTexture(color, logoImg) {
  const W = 512, H = 512
  const cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const ctx = cv.getContext('2d')
  drawLabelCanvas(ctx, W, H, color, logoImg)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return { tex, ctx, W, H, color }
}

export function makeCan(color, isFlatShape = false, options = {}) {
  const { capDiscColor = 0x14141a, closeTop = false, noLabel = false } = options
  const r = 0.34, h = 1.5
  const neck = r * 0.52
  const group = new THREE.Group()
  group.userData.isCan = true

  const { pts: profile, shoulderHeight } = isFlatShape
    ? buildFlatCanProfile(r, h, neck, { closeTop })
    : buildCurvedCanProfile(r, h, neck, { closeTop })

  const bodyGeo = new THREE.LatheGeometry(profile, 48)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xf7f7f9, roughness: 0.15, metalness: 0.05,
  })
  group.add(new THREE.Mesh(bodyGeo, bodyMat))

  let labelInfo = null
  if (!noLabel) {
    // Label band mapped exactly to straight body section
    const labelPts = []
    const labelStartY = -h / 2 + r * 0.22
    const labelEndY = h / 2 - shoulderHeight - (h * 0.01)
    for (let i = 0; i <= 8; i++) {
      const t = i / 8
      labelPts.push(new THREE.Vector2(r * 1.002, labelStartY + t * (labelEndY - labelStartY)))
    }
    const labelGeo = new THREE.LatheGeometry(labelPts, 48)
    labelInfo = buildLabelTexture(color)
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelInfo.tex, roughness: 0.25, metalness: 0.05,
    })
    group.add(new THREE.Mesh(labelGeo, labelMat))
    group.userData.labelInfo = labelInfo
  }

  // Inner cap disc — only needed when the neck is left open (default, used
  // by the Hero's distant shelf view). A closeTop can has no hole, so there's
  // nothing for this disc to cover.
  if (!closeTop) {
    const innerCap = new THREE.Mesh(
      new THREE.CylinderGeometry(neck * 0.96, neck * 0.96, 0.02, 24),
      new THREE.MeshStandardMaterial({ color: capDiscColor, roughness: 0.85 })
    )
    innerCap.position.y = h / 2 - 0.015
    group.add(innerCap)
  }

  // Gold neck rim
  const rimGeo = new THREE.TorusGeometry(neck, 0.03, 16, 56)
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37, roughness: 0.12, metalness: 1,
    emissive: 0x3a2c05, emissiveIntensity: 0.25,
  })
  const rim = new THREE.Mesh(rimGeo, rimMat)
  rim.rotation.x = Math.PI / 2
  rim.position.y = h / 2
  group.add(rim)

  // Ensure initial rotation faces straight forward so the logo is immediately visible
  group.rotation.y = 0

  return group
}
