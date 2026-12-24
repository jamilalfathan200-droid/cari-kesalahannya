---
name: sal-animasi
description: How scroll animations work in carikes with Sal (sal.js) and the Reveal component. Use when a card, section or new piece of content should move in as it scrolls into view, when a Sal animation does not start, stays hidden or replays, or when the user mentions Sal, animasi scroll, or "muncul saat digeser".
---

# Sal in carikes

[Sal](https://github.com/mciastek/sal) (MIT, `sal.js` 0.8.5) animates elements as they scroll into view. It has two halves:

1. **CSS** (`sal.js/dist/sal.css`, imported in `src/index.css`): hides every `[data-sal]` element in its start position, and moves it to its place when the class `sal-animate` is added. Attributes choose the look.
2. **JS**: one `IntersectionObserver` over all `[data-sal]` elements. When enough of an element is visible it adds `sal-animate`, sends a `sal:in` event, and (with `once`, the default) stops watching it.

So an element that Sal never sees stays invisible. Most problems below come from that.

## Use it

Never call Sal directly. Use the wrapper:

```tsx
import { Reveal } from '@/components/patterns/Reveal'

<Reveal>...</Reveal>
<Reveal as="li" effect="slide-right" delay={50 * i}>...</Reveal>
```

| Prop | Values |
| --- | --- |
| `effect` | `slide-up` (default), `slide-left`, `slide-right`, `fade`, `zoom-in`, `flip-up` |
| `delay` | 0 to 1000, in steps of 50 |
| `as` | `div` or `li` |

Duration (400 ms) and easing (`ease-out-back`) are fixed in the wrapper so the whole app moves alike.

When to use: content the student has not seen yet (cards further down, a new hint, a result). Not for a whole page, a form field, the bottom nav, or anything that must be readable at once. Keep a stagger under 300 ms in total.

## Traps, and what Reveal does about them

| Trap | Handling |
| --- | --- |
| Elements React adds later are not observed, so they stay hidden | Every `Reveal` calls `instance.update()` when it mounts |
| Sal adds `sal-animate` in the DOM only; React removes it on the next `className` change and the element disappears | `Reveal` listens for `sal:in` and keeps the class in state |
| The default threshold (0.5) never fires for an element taller than two screens | `threshold: 0.1` |
| `sal()` with `disabled: true` creates no observer, and `update()` then throws | `Reveal` skips `update()` under reduced motion |
| `data-sal-delay` and `data-sal-duration` only exist in steps of 50 (delay to 1000, duration 200 to 2000); other numbers are ignored | Use steps of 50 |
| `overflow: hidden` or a side-scrolling parent hides `slide-left` / `slide-right` start positions | Use `slide-up` or `fade` inside scrollers; the app shell uses `overflow-x-clip` |
| Sal sets `transform`, so another transform on the same element is lost | Put the other transform on a child |

## Reduced motion

With `prefers-reduced-motion: reduce` Sal gets `disabled: true`, which adds `sal-disabled` to `<body>`; the CSS then shows everything at once. Test it: `tests/e2e/prototype/motion.spec.ts` checks both modes.

## Other motion in the app

Sal only covers "appears on scroll". The opening screen, page slides (View Transitions), pressable buttons and the tilt of the swipe cards are plain CSS in `src/index.css`; the scraps on "Betul!" use `motion/mini` in `Burst.tsx`. See `docs/DESIGN.md` "Gerak".
