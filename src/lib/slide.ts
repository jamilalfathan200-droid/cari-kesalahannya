/** Which way the next page change slides: 1 forward, -1 back, 0 only fades (index.css "page-in"). */
export function slide(dir: -1 | 0 | 1) {
  document.documentElement.style.setProperty('--dir', String(dir))
}
