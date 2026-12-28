import type { Box, Direction } from './types'

/** Screen rectangle (canvas px) a peek must stay inside: the canvas minus floating panels. */
export interface PeekBounds {
  x0: number
  y0: number
  x1: number
  y1: number
}

const GAP = 8
const OPPOSITE: Record<Direction, Direction> = { left: 'right', right: 'left', up: 'down', down: 'up' }

/** Side the peek opens on: where the node's subtree grows. Roots and radial nodes default to the right. */
export function peekSide(attach: Direction | 'radial' | undefined): Direction {
  return attach && attach !== 'radial' ? attach : 'right'
}

/**
 * World-coords box for a `size` peek beside `node`, centred on it along the other axis.
 * Fits inside `bounds` (screen px): flips to the opposite side when only that side fits,
 * otherwise slides the box just enough back inside.
 */
export function peekBox(node: Box, side: Direction, size: { w: number; h: number }, view: { x: number; y: number; k: number }, bounds: PeekBounds): Box {
  const cy = node.y + node.h / 2
  const cx = node.x + node.w / 2
  const place: Record<Direction, Box> = {
    right: { x: node.x + node.w + GAP, y: cy - size.h / 2, w: size.w, h: size.h },
    left: { x: node.x - GAP - size.w, y: cy - size.h / 2, w: size.w, h: size.h },
    down: { x: cx - size.w / 2, y: node.y + node.h + GAP, w: size.w, h: size.h },
    up: { x: cx - size.w / 2, y: node.y - GAP - size.h, w: size.w, h: size.h },
  }
  const screen = (b: Box) => ({ x0: b.x * view.k + view.x, y0: b.y * view.k + view.y, x1: (b.x + b.w) * view.k + view.x, y1: (b.y + b.h) * view.k + view.y })
  const inside = (b: Box) => {
    const s = screen(b)
    return s.x0 >= bounds.x0 && s.y0 >= bounds.y0 && s.x1 <= bounds.x1 && s.y1 <= bounds.y1
  }
  let b = place[side]
  if (!inside(b) && inside(place[OPPOSITE[side]])) b = place[OPPOSITE[side]]
  const s = screen(b)
  const dx = s.x0 < bounds.x0 ? bounds.x0 - s.x0 : s.x1 > bounds.x1 ? bounds.x1 - s.x1 : 0
  const dy = s.y0 < bounds.y0 ? bounds.y0 - s.y0 : s.y1 > bounds.y1 ? bounds.y1 - s.y1 : 0
  return { ...b, x: b.x + dx / view.k, y: b.y + dy / view.k }
}
