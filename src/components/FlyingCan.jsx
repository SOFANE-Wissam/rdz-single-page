import { useEffect } from 'react'
import * as THREE from 'three'
import { makeCan, drawLabelCanvas } from '../utils/canBuilder.js'
import { canBridge } from '../utils/canBridge.js'

// ONE can, two jobs:
//  1. While you scroll from the Hero to the About section it flies down
//     (a transparent full-screen layer above the page).
//  2. Once it arrives it is moved INTO the About image box and rests there.
// It is the very same 3D object, renderer, lights and materials the whole
// time, so the can that lands is exactly the can that left the shelf.

const CAN_COLOR = '#4a148c'   // bottom-left shelf can
const CAN_H = 1.5             // can height in world units (see makeCan)
const FOV = 40                // same camera as ShelfDisplay
const DIST = 7
const FILL = 0.843            // how much of the About box height the can fills

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)

// Position on the page ignoring CSS transforms
function docPos(el) {
  let x = 0, y = 0
  while (el) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent }
  return { x, y }
}

export default function FlyingCan() {
  useEffect(() => {
    const aboutBox = document.querySelector('.about__can-3d')
    if (!aboutBox) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Created by hand (not JSX) because it gets moved between the page
    // (flying) and the About box (resting).
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.display = 'none'
    canvas.style.pointerEvents = 'none'
    document.body.appendChild(canvas)

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
    camera.position.set(0, 0, DIST)

    // Same lights as the Hero shelf
    scene.add(new THREE.AmbientLight(0xffffff, 0.6))
    const key = new THREE.DirectionalLight(0xd0e0ff, 1.6)
    key.position.set(-3, 4, 4); scene.add(key)
    const rim = new THREE.DirectionalLight(0xc9a84c, 0.8)
    rim.position.set(2, -2, -3); scene.add(rim)
    const glint = new THREE.PointLight(0xfff2c9, 1.1, 8)
    glint.position.set(0, 3, 3); scene.add(glint)

    const can = makeCan(CAN_COLOR, true) // identical build to the shelf can
    scene.add(can)

    let disposed = false
    let ticking = false
    let mode = 'none' // 'none' | 'fly' | 'rest'

    const logoImg = new Image()
    logoImg.src = '/images/logo.png'
    logoImg.onload = () => {
      if (disposed) return
      const info = can.userData.labelInfo
      if (info) {
        drawLabelCanvas(info.ctx, info.W, info.H, info.color, logoImg)
        info.tex.needsUpdate = true
      }
      mode = 'none' // force a redraw
      update()
    }

    function setMode(next) {
      if (next === mode) return false
      mode = next
      if (next === 'fly') {
        document.body.appendChild(canvas)
        Object.assign(canvas.style, {
          display: 'block', position: 'fixed', top: '0', left: '0',
          width: '100vw', height: '100vh', zIndex: '50',
        })
      } else if (next === 'rest') {
        aboutBox.appendChild(canvas)
        Object.assign(canvas.style, {
          display: 'block', position: 'absolute', top: '0', left: '0',
          width: '100%', height: '100%', zIndex: '1',
        })
      } else {
        canvas.style.display = 'none'
      }
      return true
    }

    // Can sitting in the About box: centred, front-facing, same size the
    // flight ends at. Camera keeps the shelf's distance; only the field of
    // view narrows so the can fills the box.
    function drawRest() {
      const w = aboutBox.clientWidth, h = aboutBox.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan((CAN_H / FILL / 2) / DIST))
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      can.position.set(0, 0, 0)
      can.scale.setScalar(1)
      can.rotation.y = Math.PI // logo to the front
      renderer.render(scene, camera)
    }

    function drawFly(p) {
      const vw = window.innerWidth, vh = window.innerHeight
      renderer.setSize(vw, vh, false)
      camera.fov = FOV
      camera.aspect = vw / vh
      camera.updateProjectionMatrix()

      const e = smooth(p)
      const sx0 = canBridge.startX - window.scrollX
      const sy0 = canBridge.startY - window.scrollY
      const r = aboutBox.getBoundingClientRect()
      const cx = lerp(sx0, r.left + r.width / 2, e)
      const cy = lerp(sy0, r.top + r.height / 2, e)
      const hpx = lerp(canBridge.startH, r.height * FILL, e)

      const pxPerUnit = vh / (2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
      can.position.set((cx - vw / 2) / pxPerUnit, -(cy - vh / 2) / pxPerUnit, 0)
      can.scale.setScalar(hpx / (CAN_H * pxPerUnit))

      // keeps spinning like the shelf cans, then settles label-to-front
      const startRot = canBridge.rotY
      const TWO_PI = Math.PI * 2
      let endRot = Math.PI + Math.ceil((startRot - Math.PI) / TWO_PI) * TWO_PI
      if (endRot - startRot < 1) endRot += TWO_PI
      can.rotation.y = lerp(startRot, endRot, e)
      renderer.render(scene, camera)
    }

    function update() {
      ticking = false
      if (disposed) return

      // Reduced motion: no flight, the can simply sits in the About box
      if (reduceMotion) {
        canBridge.flying = false
        setMode('rest'); drawRest()
        return
      }

      const vh = window.innerHeight
      const d = docPos(aboutBox)
      const total = Math.max(1, d.y + aboutBox.offsetHeight / 2 - vh / 2)
      const p = clamp01(window.scrollY / total)

      canBridge.flying = p > 0 // shelf can stays hidden once it has left

      if (p >= 1) {
        const changed = setMode('rest')
        if (changed) drawRest()
      } else if (p > 0 && canBridge.ready) {
        setMode('fly')
        drawFly(p)
      } else {
        setMode('none')
      }
    }

    function onScroll() {
      if (ticking) return
      ticking = true
      requestAnimationFrame(update)
    }
    function onResize() { mode = mode === 'rest' ? 'none' : mode; onScroll() }

    const ro = new ResizeObserver(() => { if (mode === 'rest') { mode = 'none'; onScroll() } })
    ro.observe(aboutBox)

    update()
    const lateInit = setTimeout(update, 400) // after fonts / layout settle
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      disposed = true
      clearTimeout(lateInit)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      canBridge.flying = false
      renderer.dispose()
      canvas.remove()
    }
  }, [])

  return null
}
