// The backdrops (SVG). Shapes only: a backdrop may not hold PNGs, embedded images or fonts.
// The root svg has no viewBox, so its units are screen points. The residents sit in a zero-size svg placed at
// the bottom-left or bottom-right corner (x/y in %), drawn upward from there in points, so they keep the same
// size whatever the window's size (a theme covers the whole app window, split views included).
import type { Layout, Resident, Size } from '../types'
import { HETAUMA } from './hetauma'

export const RESIDENTS: readonly Resident[] = ['hina', 'yuzu', 'rei', 'mio', 'saki', 'luna', 'chika']
/** Height of the residents in points (/kisekae size large | medium | small) */
export const HEIGHTS: Record<Size, number> = { S: 90, M: 140, L: 210 }
const LIFT = 10
const SIDE = 14

/** silhouette: one flat color / outline: lines only (chalk) / opacity: a little see-through */
type GroupOptions = { silhouette?: string; outline?: string; opacity?: number }

/** Line up some residents and pin them to the bottom-left or bottom-right corner at a fixed size */
const group = (who: readonly Resident[], side: 'left' | 'right', height: number, o: GroupOptions = {}) => {
  if (!who.length) {
    return ''
  }
  const figs = who.map(r => HETAUMA[r])
  const overlap = height * 0.05
  const widths = figs.map(f => (f.w * height) / f.h)
  const total = widths.reduce((a, b) => a + b, 0) - overlap * (who.length - 1)
  let x = side === 'left' ? SIDE : -SIDE - total
  const top = -LIFT - height
  const parts = figs.map((f, i) => {
    const s = height / f.h
    const paths = o.silhouette || o.outline ? f.paths.replace(/ fill="#[0-9A-Fa-f]{6}"/g, '') : f.paths
    const out = `<g transform="translate(${x.toFixed(1)},${top.toFixed(1)}) scale(${s.toFixed(4)})">${paths}</g>`
    x += (widths[i] ?? 0) - overlap

    return out
  })
  const attrs = [
    // .cast shrinks toward its corner on a narrow window (COMMON_CSS)
    `class="cast${o.outline ? ' chalk' : ''}"`,
    o.silhouette ? `fill="${o.silhouette}"` : '',
    // The line keeps one width whatever the scale (vector-effect on .chalk path, in the scene's CSS)
    o.outline ? `fill="none" stroke="${o.outline}" stroke-width="1.4" stroke-linejoin="round"` : '',
    o.opacity !== undefined ? `opacity="${o.opacity}"` : '',
  ].join(' ')

  return `<svg x="${side === 'left' ? '0' : '100%'}" y="100%" width="1" height="1" overflow="visible"><g ${attrs}>${parts.join('')}</g></svg>`
}

/** right: all seven bottom-right (clear of the sidebar) / both: three bottom-left, four bottom-right */
const people = (layout: Layout, height: number, o: GroupOptions = {}) => {
  if (layout === 'right') {
    return group(RESIDENTS, 'right', height, o)
  }

  return group(RESIDENTS.slice(0, 3), 'left', height, o) + group(RESIDENTS.slice(3), 'right', height, o)
}

/** The ground at the bottom of the screen, as tall as the residents need */
const ground = (color: string, height: number) => {
  const h = LIFT + height * 0.06

  return `<svg x="0" y="100%" width="100%" height="1" overflow="visible"><rect x="0" y="${(-h).toFixed(1)}" width="100%" height="${h.toFixed(1)}" fill="${color}"/></svg>`
}

/**
 * For every scene: on a narrow window (a phone, a thin split view) the residents shrink toward their corner so
 * all of them stay on screen, and with "reduce motion" asked for, nothing moves
 */
const COMMON_CSS = [
  '.cast{transform-origin:0 0}',
  '@media (max-width:720px){.cast{transform:scale(.7)}}',
  '@media (max-width:480px){.cast{transform:scale(.5)}}',
  '@media (prefers-reduced-motion:reduce){*{animation:none!important}}',
].join('')

const svg = (inner: string, style = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><style>${style}${COMMON_CSS}</style>${inner}</svg>`

type Cast = { layout: Layout; height: number }

/** note: a cream grid notebook with the seven residents. A paper plane drifts across */
const note = (c: Cast) =>
  svg(
    [
      '<defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#d8cbb0" stroke-width="1"/></pattern></defs>',
      '<rect width="100%" height="100%" fill="#f3ead6"/>',
      '<rect width="100%" height="100%" fill="url(#grid)" opacity="0.8"/>',
      '<rect x="56" y="0" width="2" height="100%" fill="#e9a3a3" opacity="0.7"/>',
      '<g class="plane"><svg x="0" y="16%" width="1" height="1" overflow="visible"><g transform="rotate(-6)">',
      '<path d="M0 0L40 12L0 24L9 12Z" fill="#ffffff" stroke="#b5a990" stroke-width="1.2" stroke-linejoin="round"/>',
      '<path d="M9 12L40 12M9 12L4 19" fill="none" stroke="#b5a990" stroke-width="1"/>',
      '</g></svg></g>',
      people(c.layout, c.height),
    ].join(''),
    [
      // Starts part-way through, so the plane is on screen as soon as the theme is applied
      '.plane{animation:fly 50s linear -14s infinite}',
      '@keyframes fly{0%{transform:translate(-60px,50px)}50%{transform:translate(55vw,-12px)}100%{transform:translate(110vw,36px)}}',
    ].join(''),
  )

/** A flock of crows in a V, leader on the right. Each bird is a 24-wide line scaled 1.7x (about 40px) */
const FLOCK_AT = [[0, 0], [-46, -20], [-46, 20], [-92, -38], [-92, 38]] as const
const flock = (yPct: number, cls: string, n: number) =>
  `<g class="${cls}"><svg x="0" y="${yPct}%" width="1" height="1" overflow="visible">${FLOCK_AT.slice(0, n)
    .map(
      ([dx, dy], i) =>
        `<g transform="translate(${dx},${dy}) scale(1.7)"><g class="flap f${i % 3}"><path d="M0 0q6-6 12 0q6-6 12 0" fill="none" stroke="#2a1a30" stroke-width="1.6" stroke-linecap="round"/></g></g>`,
    )
    .join('')}</svg></g>`

/** sunset: an after-school sky and the residents in silhouette. Clouds drift, the sun glows, crows fly by */
const EVENING_STARS = [
  [12, 6], [28, 11], [47, 4], [66, 9], [84, 5], [93, 14],
]
const yuyake = (c: Cast) =>
  svg(
    [
      '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">',
      '<stop offset="0" stop-color="#2d2a5a"/><stop offset="0.35" stop-color="#7b3f7a"/><stop offset="0.62" stop-color="#e0607a"/><stop offset="0.82" stop-color="#f6a35c"/><stop offset="1" stop-color="#fbd38d"/>',
      '</linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff1c4" stop-opacity="0.9"/><stop offset="1" stop-color="#fff1c4" stop-opacity="0"/></radialGradient></defs>',
      '<rect width="100%" height="100%" fill="url(#sky)"/>',
      ...EVENING_STARS.map(([x, y], i) => `<circle class="tw t${i % 3}" cx="${x}%" cy="${y}%" r="1.6" fill="#fff6e0" opacity="0.7"/>`),
      '<circle class="sun" cx="62%" cy="80%" r="170" fill="url(#glow)"/>',
      '<circle cx="62%" cy="80%" r="70" fill="#ffd27a"/>',
      '<g class="cloud">',
      '<path d="M80 230c10-40 70-50 95-20c20-35 85-30 95 10c35-5 55 30 30 50H90c-35 0-40-30-10-40Z" fill="#f7b7a0" opacity="0.55"/>',
      '<path d="M560 150c8-30 55-38 75-15c16-26 66-22 74 8c27-4 42 22 23 38H568c-27 0-31-22-8-31Z" fill="#f2a6a6" opacity="0.45"/>',
      '</g>',
      // Two flocks at different heights and speeds, large enough to read through the panels' frosted glass
      flock(22, 'flock1', 5),
      flock(34, 'flock2', 3),
      ground('#3a2440', c.height),
      people(c.layout, c.height, { silhouette: '#3a2440' }),
    ].join(''),
    [
      '.tw{animation:tw 6s ease-in-out infinite}',
      '.t1{animation-duration:8s;animation-delay:-3s}',
      '.t2{animation-duration:7s;animation-delay:-5s}',
      '@keyframes tw{0%,100%{opacity:.25}50%{opacity:.85}}',
      '.sun{animation:sun 10s ease-in-out infinite}',
      '@keyframes sun{0%,100%{opacity:.75}50%{opacity:1}}',
      '.cloud{animation:drift 60s ease-in-out infinite alternate}',
      '@keyframes drift{from{transform:translateX(0)}to{transform:translateX(80px)}}',
      '.flock1{animation:fly 30s linear -9s infinite}',
      '.flock2{animation:fly 44s linear -31s infinite}',
      '@keyframes fly{from{transform:translateX(-160px)}to{transform:translateX(110vw)}}',
      '.flap{transform-box:fill-box;transform-origin:center;animation:flap 1.4s ease-in-out infinite}',
      '.f1{animation-duration:1.6s}',
      '.f2{animation-duration:1.3s;animation-delay:-.5s}',
      '@keyframes flap{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.35)}}',
    ].join(''),
  )

/** One shooting star, from x%/y% toward the bottom-left. A 180px tail and a small glow at the head */
const meteor = (xPct: number, yPct: number, cls: string) =>
  `<svg x="${xPct}%" y="${yPct}%" width="1" height="1" overflow="visible"><g class="${cls}"><circle r="9" fill="url(#mglow)"/><path d="M0 0L170 -64" stroke="url(#mtail)" stroke-width="2.8" stroke-linecap="round"/><circle r="2.4" fill="#fffbe8"/></g></svg>`

/** night: a twinkling sky, a crescent moon and the seven residents */
const STARS = [
  [4, 5], [9, 18], [14, 9], [19, 27], [23, 4], [27, 15], [31, 34], [35, 8], [39, 22], [43, 12],
  [47, 30], [51, 5], [55, 19], [58, 36], [62, 10], [66, 25], [70, 4], [73, 16], [77, 31], [81, 9],
  [85, 21], [88, 38], [92, 6], [95, 17], [7, 40], [17, 45], [33, 48], [64, 46], [83, 50], [97, 33],
]
const yoru = (c: Cast) =>
  svg(
    [
      '<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1">',
      '<stop offset="0" stop-color="#0b1028"/><stop offset="0.6" stop-color="#1c2552"/><stop offset="1" stop-color="#34407a"/>',
      '</linearGradient><radialGradient id="moonglow"><stop offset="0" stop-color="#fff4c8" stop-opacity="0.35"/><stop offset="1" stop-color="#fff4c8" stop-opacity="0"/></radialGradient>',
      '<linearGradient id="mtail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></linearGradient>',
      '<radialGradient id="mglow"><stop offset="0" stop-color="#fffbe8" stop-opacity="0.8"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient></defs>',
      '<rect width="100%" height="100%" fill="url(#night)"/>',
      ...STARS.map(([x, y], i) => `<circle class="tw t${i % 4}" cx="${x}%" cy="${y}%" r="${i % 5 === 0 ? 1.8 : 1.1}" fill="#fdf6d8" opacity="0.8"/>`),
      // Two shooting stars in different places, once every 11 and 19 seconds
      meteor(72, 8, 'meteor mt1'),
      meteor(44, 16, 'meteor mt2'),
      '<svg x="100%" y="0" width="1" height="1" overflow="visible">',
      '<circle cx="-140" cy="120" r="110" fill="url(#moonglow)"/>',
      '<circle cx="-140" cy="120" r="42" fill="#fff4c8"/>',
      '<circle cx="-118" cy="107" r="38" fill="#0b1028"/>',
      '</svg>',
      ground('#141a3a', c.height),
      people(c.layout, c.height, { opacity: 0.9 }),
    ].join(''),
    [
      '.tw{animation:tw 5s ease-in-out infinite}',
      '.t1{animation-duration:7s;animation-delay:-2s}',
      '.t2{animation-duration:6s;animation-delay:-4s}',
      '.t3{animation-duration:9s;animation-delay:-1s}',
      '@keyframes tw{0%,100%{opacity:.3}50%{opacity:1}}',
      '.meteor{opacity:0}',
      '.mt1{animation:meteor 11s linear -4s infinite}',
      '.mt2{animation:meteor 19s linear -13s infinite}',
      '@keyframes meteor{0%,82%{opacity:0;transform:translate(0,0)}84%{opacity:1}95%,100%{opacity:0;transform:translate(-520px,196px)}}',
    ].join(''),
  )

/** blackboard: a deep green board with the residents drawn in chalk. A chalk tray below, chalk dust drifting */
const kokuban = (c: Cast) => {
  const h = LIFT + c.height * 0.06

  return svg(
    [
      '<defs><radialGradient id="board" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#26483b"/><stop offset="1" stop-color="#132a20"/></radialGradient></defs>',
      '<rect width="100%" height="100%" fill="url(#board)"/>',
      '<ellipse cx="24%" cy="28%" rx="260" ry="70" fill="#ffffff" opacity="0.035"/>',
      '<ellipse cx="62%" cy="18%" rx="200" ry="50" fill="#ffffff" opacity="0.03"/>',
      '<ellipse cx="78%" cy="46%" rx="240" ry="60" fill="#ffffff" opacity="0.025"/>',
      `<svg x="0" y="100%" width="100%" height="1" overflow="visible"><rect x="0" y="${(-h).toFixed(1)}" width="100%" height="${h.toFixed(1)}" fill="#6b4a2e"/><rect x="0" y="${(-h).toFixed(1)}" width="100%" height="2" fill="#8d6542"/></svg>`,
      `<svg x="12%" y="100%" width="1" height="1" overflow="visible"><g transform="translate(0,${(-h - 5).toFixed(1)})">`,
      '<rect x="0" y="0" width="34" height="6" rx="3" fill="#f3f1e8"/><rect x="42" y="0" width="26" height="6" rx="3" fill="#f2d16b"/><rect x="76" y="0" width="30" height="6" rx="3" fill="#f0a3b4"/>',
      '<rect x="120" y="-8" width="56" height="14" rx="2" fill="#3b4a6b"/><rect x="120" y="2" width="56" height="4" fill="#d9d4c7"/>',
      '</g></svg>',
      ...Array.from({ length: 16 }, (_, i) => `<circle class="dust u${i % 3}" cx="${(i * 41 + 9) % 96}%" cy="${(i * 29 + 13) % 70}%" r="${i % 4 ? 1.1 : 1.7}" fill="#eef2e6" opacity="0.25"/>`),
      people(c.layout, c.height, { outline: '#eef2e6', opacity: 0.85 }),
    ].join(''),
    [
      '.chalk path{vector-effect:non-scaling-stroke}',
      '.dust{animation:dust 11s ease-in-out infinite}',
      '.u1{animation-duration:14s;animation-delay:-5s}',
      '.u2{animation-duration:9s;animation-delay:-3s}',
      '@keyframes dust{0%,100%{transform:translate(0,0);opacity:.08}50%{transform:translate(14px,-28px);opacity:.5}}',
    ].join(''),
  )
}

/** lamp: a dark grid notebook lit by a desk lamp. The light breathes and small motes float in it */
const lamp = (c: Cast) =>
  svg(
    [
      '<defs><pattern id="grid2" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#3b3229" stroke-width="1"/></pattern>',
      '<radialGradient id="lampglow" cx="12%" cy="0%" r="90%"><stop offset="0" stop-color="#ffd59a" stop-opacity="0.22"/><stop offset="1" stop-color="#ffd59a" stop-opacity="0"/></radialGradient></defs>',
      '<rect width="100%" height="100%" fill="#1f1a15"/>',
      '<rect width="100%" height="100%" fill="url(#grid2)" opacity="0.8"/>',
      '<rect x="56" y="0" width="2" height="100%" fill="#8a4a4a" opacity="0.55"/>',
      '<rect class="glowb" width="100%" height="100%" fill="url(#lampglow)"/>',
      ...Array.from({ length: 18 }, (_, i) => `<circle class="mote m${i % 3}" cx="${4 + ((i * 23) % 38)}%" cy="${5 + ((i * 31) % 42)}%" r="${i % 3 ? 1.1 : 1.7}" fill="#ffe1a8" opacity="0.35"/>`),
      people(c.layout, c.height, { opacity: 0.85 }),
    ].join(''),
    [
      '.glowb{animation:breathe 9s ease-in-out infinite}',
      '@keyframes breathe{0%,100%{opacity:.8}50%{opacity:1}}',
      '.mote{animation:mote 12s ease-in-out infinite}',
      '.m1{animation-duration:15s;animation-delay:-6s}',
      '.m2{animation-duration:10s;animation-delay:-3s}',
      '@keyframes mote{0%,100%{transform:translate(0,0);opacity:.12}50%{transform:translate(10px,-30px);opacity:.65}}',
    ].join(''),
  )

const BUILDERS = { note, yuyake, yoru, kokuban, lamp } as const
type SceneLook = keyof typeof BUILDERS
const ALTS: Record<SceneLook, string> = {
  note: 'The residents of Houkago-sou standing in the corner of a cream grid notebook',
  yuyake: 'The residents of Houkago-sou in silhouette under a sunset sky',
  yoru: 'The residents of Houkago-sou under a starry sky and a crescent moon',
  kokuban: 'The residents of Houkago-sou drawn in chalk on a green blackboard',
  lamp: 'The residents of Houkago-sou in the corner of a dark notebook lit by a desk lamp',
}

const LAYOUT_CODE: Record<Layout, string> = { right: 'r', both: 'b' }

/** A backdrop's name (e.g. "note-m-r": look, size, layout). Letters, digits, - and _ only, 64 characters at most */
export const sceneId = (look: SceneLook, size: Size, layout: Layout = 'right') => [look, size.toLowerCase(), LAYOUT_CODE[layout]].join('-')

const cache = new Map<string, { svg: string; alt: string }>()

/** Builds the backdrop a name stands for (and remembers it). An unknown name is undefined */
export const sceneOf = (id: string) => {
  const hit = cache.get(id)
  if (hit) {
    return hit
  }
  // Only names sceneId writes: look, then s | m | l, then r | b (so "constructor-m-r" or "note-M" find nothing)
  const parts = id.split('-')
  const [look = '', size = '', layoutCode = ''] = parts
  const own = (table: object, key: string) => Object.prototype.hasOwnProperty.call(table, key)
  const build = parts.length === 3 && own(BUILDERS, look) ? BUILDERS[look as SceneLook] : undefined
  const height = /^[sml]$/.test(size) ? HEIGHTS[size.toUpperCase() as Size] : undefined
  const layout = (Object.keys(LAYOUT_CODE) as Layout[]).find(k => LAYOUT_CODE[k] === layoutCode)
  if (!build || !height || !layout) {
    return undefined
  }
  const scene = { svg: build({ layout, height }), alt: ALTS[look as SceneLook] }
  cache.set(id, scene)

  return scene
}
