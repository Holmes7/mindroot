import { describe, expect, it } from 'vitest'
import { peekBox, peekSide } from '../src/core/peek'
import type { Box } from '../src/core/types'

const node: Box = { x: 300, y: 200, w: 100, h: 40 }
const size = { w: 200, h: 100 }
const view = { x: 0, y: 0, k: 1 }
const wide = { x0: 0, y0: 0, x1: 800, y1: 600 }

describe('peekSide', () => {
  it('uses the subtree side, defaulting roots and radial nodes to the right', () => {
    expect(peekSide('left')).toBe('left')
    expect(peekSide('down')).toBe('down')
    expect(peekSide('radial')).toBe('right')
    expect(peekSide(undefined)).toBe('right')
  })
})

describe('peekBox', () => {
  it('sits on the subtree side, centred on the node', () => {
    expect(peekBox(node, 'right', size, view, wide)).toEqual({ x: 408, y: 170, w: 200, h: 100 })
    expect(peekBox(node, 'left', size, view, wide)).toEqual({ x: 92, y: 170, w: 200, h: 100 })
    expect(peekBox(node, 'down', size, view, wide)).toEqual({ x: 250, y: 248, w: 200, h: 100 })
  })

  it('flips to the opposite side only when that side fits and the child side does not', () => {
    // node whose right side is cut off by the 800px canvas edge: fits on the left
    expect(peekBox({ ...node, x: 700 }, 'right', size, view, wide).x).toBe(492)
    // both sides clip: stays on the child side, slid just enough inside
    const both = peekBox({ ...node, x: 850 }, 'right', size, view, wide)
    expect(both.x).toBe(600)
    expect(both.x + both.w).toBe(800)
  })

  it('shifts back inside vertically when the centred box would clip', () => {
    // node near the bottom: the centred box ends past y=600
    const low = peekBox({ ...node, y: 560 }, 'right', size, view, wide)
    expect(low.y + low.h).toBe(600)
    // taller than the canvas: aligned to the top edge
    expect(peekBox(node, 'right', { w: 300, h: 700 }, view, wide).y).toBe(0)
  })

  it('accounts for zoom when sliding back inside', () => {
    // zoomed to 200%: the slide is halved in world units to fix the screen position
    const b = peekBox({ ...node, y: 560 }, 'right', size, { x: 0, y: 0, k: 2 }, wide)
    expect(b.y + b.h).toBe(300) // world y1 * 2 = 600 screen px
  })
})
