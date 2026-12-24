import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { play } from '@/lib/sound'
import { slide } from '@/lib/slide'

/** The bottom-nav pages, left to right. */
export const tabs = ['/', '/foto', '/buku-kesalahan', '/profil']

/** Screen edges belong to the phone's own back gesture. */
const EDGE = 24
const FAR_ENOUGH = 70

/** True when a row under the finger scrolls sideways itself. */
function inSideScroller(el: Element | null, root: Element) {
  for (; el && el !== root; el = el.parentElement) {
    if (
      el.scrollWidth > el.clientWidth &&
      /auto|scroll/.test(getComputedStyle(el).overflowX)
    ) {
      return true
    }
  }
  return false
}

/** Swipe left or right on a main page to open the tab beside it; the nav buttons do the same. */
export function useTabSwipe<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const el = ref.current
    const tab = tabs.indexOf(pathname)
    if (!el || tab < 0) return
    let from: { x: number; y: number } | null = null
    let sideways = false
    const settle = () => {
      from = null
      sideways = false
      el.style.transition = 'transform 200ms ease-out'
      el.style.transform = ''
    }
    const start = (e: TouchEvent) => {
      const { clientX: x, clientY: y } = e.touches[0]
      const target = e.target as Element
      const free =
        e.touches.length === 1 &&
        x > EDGE &&
        x < innerWidth - EDGE &&
        !target.closest('input, textarea, select') &&
        !inSideScroller(target, el)
      from = free ? { x, y } : null
    }
    const move = (e: TouchEvent) => {
      if (!from) return
      const dx = e.touches[0].clientX - from.x
      const dy = Math.abs(e.touches[0].clientY - from.y)
      if (!sideways) {
        if (dy > 12) from = null // an ordinary scroll
        sideways = dy <= 12 && Math.abs(dx) > 14
        if (!sideways) return
      }
      // Past the first or last tab the page barely gives.
      const pull = tabs[tab - Math.sign(dx)] ? 0.45 : 0.12
      el.style.transition = 'none'
      el.style.transform = `translateX(${dx * pull}px)`
    }
    const end = (e: TouchEvent) => {
      const dx = from && sideways ? e.changedTouches[0].clientX - from.x : 0
      const dir = dx < 0 ? 1 : -1
      const to = tabs[tab + dir]
      settle()
      if (Math.abs(dx) < FAR_ENOUGH || !to) return
      void play(to === '/' ? 'back' : 'press')
      slide(dir)
      void navigate(to, { viewTransition: true })
    }
    const passive = { passive: true }
    el.addEventListener('touchstart', start, passive)
    el.addEventListener('touchmove', move, passive)
    el.addEventListener('touchend', end)
    el.addEventListener('touchcancel', settle)
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', settle)
      el.style.transform = ''
    }
  }, [pathname, navigate])

  return ref
}
