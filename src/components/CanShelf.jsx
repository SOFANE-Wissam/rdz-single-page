import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import './CanShelf.css'
import { makeCan, drawLabelCanvas } from '../utils/canBuilder.js'
import { canBridge } from '../utils/canBridge.js'

const COLORS = ['#21428A', '#8B0000', '#1B4D2E', '#4a148c', '#006064', '#2d2f3a']

export default function CanShelf() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas.parentElement

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    camera.position.set(0, 0, 7)

    scene.add(new THREE.AmbientLight(0xffffff, 0.6))
    const key = new THREE.DirectionalLight(0xd0e0ff, 1.6)
    key.position.set(-3, 4, 4)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0xc9a84c, 0.8)
    rim.position.set(2, -2, -3)
    scene.add(rim)
    const topGlint = new THREE.PointLight(0xfff2c9, 1.1, 8)
    topGlint.position.set(0, 3, 3)
    scene.add(topGlint)

    // ── Shelves: 2 rows x 3 slots ────────────────────────────────────────
    const shelfYs = [1.1, -1.1]
    const spacing = 1.4
    const slots = []
    shelfYs.forEach((y) => {
      for (let k = 0; k < 3; k++) slots.push({ x: (k - 1) * spacing, y, z: 0 })
    })

    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x2c3347, roughness: 0.6 })
    shelfYs.forEach((y) => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(spacing * 3 + 0.7, 0.07, 0.9), shelfMat)
      plank.position.set(0, y - 0.78, 0)
      scene.add(plank)
    })

    // ── Cans placed into slots ───────────────────────────────────────────
    // Top row (indices 0, 1, 2) = Curved Shoulder
    // Bottom row (indices 3, 4, 5) = Flat Chamfer Bevel
    const canGroups = slots.map((slot, i) => {
      const isBottomRow = i >= 3
      const g = makeCan(COLORS[i % COLORS.length], isBottomRow)
      g.position.set(slot.x, slot.y, slot.z)
      g.userData.slotIndex = i
      g.rotation.y = Math.PI // start with the logo facing the visitor
      g.userData.floatSeed = Math.random() * Math.PI * 2
      scene.add(g)
      return g
    })

    // The bottom-left purple can is the one that travels down to the About
    // section on scroll (see components/FlyingCan.jsx).
    const purple = canGroups[3]

    // Tell FlyingCan where the purple can is on the page (document px).
    function updateBridge() {
      if (canBridge.flying) return
      const rect = canvas.getBoundingClientRect()
      const pxPerUnit = rect.height / (2 * 7 * Math.tan(THREE.MathUtils.degToRad(20)))
      canBridge.startX = rect.left + rect.width / 2 + purple.position.x * pxPerUnit + window.scrollX
      canBridge.startY = rect.top + rect.height / 2 - purple.position.y * pxPerUnit + window.scrollY
      canBridge.startH = 1.5 * pxPerUnit
      canBridge.rotY = purple.rotation.y
      canBridge.ready = true
    }

    // Load logo
    const logoImg = new Image()
    logoImg.src = '/images/logo.png'
    logoImg.onload = () => {
      canGroups.forEach((g) => {
        const info = g.userData.labelInfo
        if (!info) return
        drawLabelCanvas(info.ctx, info.W, info.H, info.color, logoImg)
        info.tex.needsUpdate = true
      })
    }

    // ── Drag interaction ─────────────────────────────────────────────────
    const raycaster = new THREE.Raycaster()
    const pointerNDC = new THREE.Vector2()
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const planeHit = new THREE.Vector3()
    const dragOffset = new THREE.Vector3()
    let dragged = null

    function setPointer(e) {
      const rect = canvas.getBoundingClientRect()
      const cx = e.touches ? e.touches[0].clientX : e.clientX
      const cy = e.touches ? e.touches[0].clientY : e.clientY
      pointerNDC.x = ((cx - rect.left) / rect.width) * 2 - 1
      pointerNDC.y = -((cy - rect.top) / rect.height) * 2 + 1
    }

    function findCanFromIntersect(obj) {
      while (obj && !obj.userData.isCan) obj = obj.parent
      return obj
    }

    function onDown(e) {
      setPointer(e)
      raycaster.setFromCamera(pointerNDC, camera)
      const hits = raycaster.intersectObjects(canGroups, true)
      if (!hits.length) return
      const group = findCanFromIntersect(hits[0].object)
      if (!group) return
      if (group === purple && canBridge.flying) return
      dragged = group
      canvas.style.cursor = 'grabbing'
      raycaster.ray.intersectPlane(dragPlane, planeHit)
      dragOffset.copy(dragged.position).sub(planeHit)
      e.preventDefault()
    }

    function onMove(e) {
      if (!dragged) return
      setPointer(e)
      raycaster.setFromCamera(pointerNDC, camera)
      raycaster.ray.intersectPlane(dragPlane, planeHit)
      dragged.position.x = planeHit.x + dragOffset.x
      dragged.position.y = planeHit.y + dragOffset.y
      e.preventDefault()
    }

    function onUp() {
      if (!dragged) return
      canvas.style.cursor = 'grab'
      let nearest = 0, minDist = Infinity
      slots.forEach((s, idx) => {
        const d = Math.hypot(dragged.position.x - s.x, dragged.position.y - s.y)
        if (d < minDist) { minDist = d; nearest = idx }
      })
      const occupant = canGroups.find(g => g !== dragged && g.userData.slotIndex === nearest)
      if (occupant) occupant.userData.slotIndex = dragged.userData.slotIndex
      dragged.userData.slotIndex = nearest
      dragged = null
    }

    canvas.style.cursor = 'grab'
    canvas.addEventListener('mousedown', onDown)
    canvas.addEventListener('touchstart', onDown, { passive: false })
    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('mouseup', onUp)
    window.addEventListener('touchend', onUp)

    // ── Animate ───────────────────────────────────────────────────────────
    // The scene is only rendered while it's actually visible on screen and
    // the tab is active. This is purely a scheduling optimization — the
    // visuals, motion, and interactivity are identical whenever it's showing;
    // it just avoids burning CPU/GPU (and fighting scroll compositing) while
    // the canvas is scrolled out of view or the tab is backgrounded.
    let raf = null
    let isVisible = true
    const clock = new THREE.Clock()

    function renderFrame() {
      const t = clock.getElapsedTime()
      canGroups.forEach((g) => {
        if (g === dragged) return
        if (g === purple) {
          // Purple can has left the shelf (user scrolled) — hide it, freeze its spin
          if (canBridge.flying) { g.visible = false; return }
          if (!g.visible) { g.visible = true; g.rotation.y = canBridge.rotY }
        }
        const target = slots[g.userData.slotIndex]
        g.position.x += (target.x - g.position.x) * 0.12
        g.position.y += (target.y + Math.sin(t * 0.8 + g.userData.floatSeed) * 0.03 - g.position.y) * 0.12
        g.position.z += (target.z - g.position.z) * 0.12

        // Slightly faster rotation speed (0.008 per frame)
        g.rotation.y += 0.008
      })
      updateBridge()
      renderer.render(scene, camera)
    }

    function animate() {
      raf = requestAnimationFrame(animate)
      renderFrame()
    }

    function startLoop() {
      if (raf !== null) return
      clock.start()
      animate()
    }

    function stopLoop() {
      if (raf === null) return
      cancelAnimationFrame(raf)
      raf = null
    }

    startLoop()

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible && document.visibilityState !== 'hidden') startLoop()
        else stopLoop()
      },
      { threshold: 0 }
    )
    visibilityObserver.observe(canvas)

    function onTabVisibility() {
      if (document.visibilityState === 'hidden') stopLoop()
      else if (isVisible) startLoop()
    }
    document.addEventListener('visibilitychange', onTabVisibility)

    function onResize() {
      const w = parent.clientWidth, h = parent.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      // Keep the scene fresh even while the animation loop is paused
      // (e.g. resizing while scrolled away) so it's correct when it resumes.
      if (raf === null) renderer.render(scene, camera)
      updateBridge()
    }
    onResize()
    window.addEventListener('resize', onResize)

    return () => {
      stopLoop()
      visibilityObserver.disconnect()
      document.removeEventListener('visibilitychange', onTabVisibility)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('touchend', onUp)
      canvas.removeEventListener('mousedown', onDown)
      canvas.removeEventListener('touchstart', onDown)
      renderer.dispose()
    }
  }, [])

  return (
    <div className="can-shelf">
      <canvas ref={canvasRef} aria-label="RDZ aerosol cans" />
    </div>
  )
}
