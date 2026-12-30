// Shared state between the Hero shelf (ShelfDisplay), the travelling can
// (FlyingCan) and the About section. Plain object on purpose: it is updated
// every frame and must not trigger React re-renders.
export const canBridge = {
  ready: false,   // shelf has measured where the purple can is
  flying: false,  // true while the purple can has left the shelf
  startX: 0,      // purple can centre on the PAGE (document px)
  startY: 0,
  startH: 0,      // purple can height in px
  rotY: 0,        // purple can rotation (kept in sync, frozen while flying)
}
