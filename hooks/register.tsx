import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeMessageRule, ThemeSetArgs, ThemeStyle, Timer } from 'claude-code'

import type { Font, Layout, Look, Size } from '../types'
import { makeColors } from './make-colors.js'
import { sceneId, sceneOf } from './scenes'

// Houkago-sou (ほうかご荘) themes. Drawn by the Claude desktop and mobile apps (the terminal is unchanged);
// a theme covers the whole app window.
//   /kisekae note | sunset | night | blackboard | lamp | off   the look
//   /kisekae font sans | serif | cursive | mono | auto         the font family (families only: no font names)
//   /kisekae size large | medium | small                       the residents' height (same whatever the window's size)
//   /kisekae layout right | both                               right: all bottom-right / both: bottom-left and bottom-right
// English words first; the Japanese words work too.

const look = atom({ plugin: 'houkago-theme', key: 'look' } as const, 'note' as Look, { shape: 'look-1' })
const font = atom({ plugin: 'houkago-theme', key: 'font' } as const, 'auto' as Font, { shape: 'font-1' })
const size = atom({ plugin: 'houkago-theme', key: 'size' } as const, 'M' as Size, { shape: 'size-1' })
const layout = atom({ plugin: 'houkago-theme', key: 'layout' } as const, 'right' as Layout, { shape: 'layout-1' })

/** Looks a word up in a table's own keys (so "constructor" or "toString" finds nothing) */
const pick = <T,>(table: Record<string, T>, word: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(table, word) ? table[word] : undefined

const SIZE_WORDS: Record<string, Size> = {
  large: 'L', big: 'L', l: 'L', medium: 'M', middle: 'M', m: 'M', small: 'S', s: 'S',
  大: 'L', 中: 'M', 小: 'S',
}
const SIZE_NAMES: Record<Size, string> = { S: 'small（小）', M: 'medium（中）', L: 'large（大）' }
const LAYOUT_WORDS: Record<string, Layout> = {
  right: 'right', both: 'both', sides: 'both',
  右: 'right', 右下: 'right', 両端: 'both', 両方: 'both', 左右: 'both',
}
const LAYOUT_NAMES: Record<Layout, string> = { right: 'right（右下）', both: 'both（両端）' }
const USAGE = [
  'usage: /kisekae note | sunset | night | blackboard | lamp | off',
  '　/　font sans | serif | cursive | mono | auto　/　size large | medium | small　/　layout right | both',
].join('')

const LOOK_WORDS: Record<string, Look> = {
  note: 'note', sunset: 'yuyake', evening: 'yuyake', night: 'yoru', dark: 'yoru',
  blackboard: 'kokuban', chalk: 'kokuban', chalkboard: 'kokuban', lamp: 'lamp', nightnote: 'lamp',
  yuyake: 'yuyake', yoru: 'yoru', kokuban: 'kokuban',
  off: 'off', none: 'off',
  ノート: 'note', 夕焼け: 'yuyake', 夕やけ: 'yuyake', ゆうやけ: 'yuyake', 夕方: 'yuyake',
  夜: 'yoru', よる: 'yoru', 星空: 'yoru', 黒板: 'kokuban', 夜のノート: 'lamp',
  オフ: 'off', なし: 'off', ふつう: 'off', アプリのまま: 'off',
}
const LOOK_NAMES: Record<Look, string> = {
  note: 'note（ノート）', yuyake: 'sunset（夕焼け）', yoru: 'night（夜）', kokuban: 'blackboard（黒板）', lamp: 'lamp（夜のノート）',
  off: 'off（アプリのまま）',
}

type Drawn = Exclude<Look, 'off'>

const FONT_WORDS: Record<string, Font> = {
  sans: 'sans', gothic: 'sans', serif: 'serif', mincho: 'serif', cursive: 'cursive', hand: 'cursive',
  mono: 'mono', auto: 'auto', default: 'auto',
  ゴシック: 'sans', 明朝: 'serif', 手書き: 'cursive', 手書き風: 'cursive', 等幅: 'mono', ふつう: 'auto', テーマのまま: 'auto',
}
const FONT_NAMES: Record<Font, string> = { auto: 'auto（テーマのまま）', sans: 'sans（ゴシック）', serif: 'serif（明朝）', cursive: 'cursive（手書き風）', mono: 'mono（等幅）' }

// ---- Colors (makeColors spreads a few anchors into the app's ~100 named colors: never write those names by hand) ----

const NOTE_COLORS = makeColors({
  label: 'ほうかごノート',
  only: 'light',
  roles: { accent: '#2f6fb0', danger: '#b3392f', success: '#2f7d55', warning: '#a86f14', pro: '#7a5cb8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f3ead6',
        'surface-1': '#f8f1e1',
        'surface-2': '#fcf8ee',
        'surface-3': '#fcf8ee',
        'text-primary': '#2e261e',
        'text-secondary': '#54483a',
        'text-muted': '#665a4b',
      },
    },
  },
})

const YUYAKE_COLORS = makeColors({
  label: '夕焼け',
  only: 'light',
  roles: { accent: '#c2410c', danger: '#b42335', success: '#3f7d3a', warning: '#a86f14', pro: '#7b3f7a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f6e4d8',
        'surface-1': '#faeee5',
        'surface-2': '#fff7f1',
        'surface-3': '#fff7f1',
        'text-primary': '#2d1f2a',
        'text-secondary': '#57404f',
        'text-muted': '#6a5262',
      },
    },
  },
})

const YORU_COLORS = makeColors({
  label: '夜',
  only: 'dark',
  roles: { accent: '#b7a3e0', danger: '#f0738a', success: '#5fd3a8', warning: '#f2c46b', pro: '#9db4ff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#11162e',
        'surface-1': '#171d3b',
        'surface-2': '#1d2447',
        'surface-3': '#212950',
        'text-primary': '#eef0fa',
        'text-secondary': '#c9cde6',
        'text-muted': '#a3a9cc',
      },
    },
  },
})

type Anchors = { s0: string; s1: string; s2: string; s3: string; t1: string; t2: string; t3: string }
const darkColors = (label: string, accent: string, a: Anchors) =>
  makeColors({
    label,
    only: 'dark',
    roles: { accent, danger: '#f08a8a', success: '#8fd6a0', warning: '#f2c46b', pro: '#b9a6e8' },
    dark: { gray: { anchors: { 'surface-0': a.s0, 'surface-1': a.s1, 'surface-2': a.s2, 'surface-3': a.s3, 'text-primary': a.t1, 'text-secondary': a.t2, 'text-muted': a.t3 } } },
  })

const KOKUBAN_COLORS = darkColors('黒板', '#f2d16b', { s0: '#122820', s1: '#163026', s2: '#1a382c', s3: '#1e3e31', t1: '#eef2e6', t2: '#c9d4c4', t3: '#a8b6a4' })
const LAMP_COLORS = darkColors('夜のノート', '#e0a458', { s0: '#1f1a15', s1: '#28221b', s2: '#312a22', s3: '#3a3229', t1: '#f0e7d7', t2: '#cfc4b2', t3: '#aca08d' })

/** Color problems that would make the desktop app skip a theme (the tests keep this empty) */
export const UNPAINTED = [NOTE_COLORS, YUYAKE_COLORS, YORU_COLORS, KOKUBAN_COLORS, LAMP_COLORS].flatMap(c =>
  c.problems.filter(p => p.startsWith("Desktop won't paint")),
)

// ---- Message boxes ----

type Hex = `#${string}`

const tape = (paper: Hex, tapeColor: Hex) =>
  ({
    vector: {
      viewBox: 96,
      slice: 40,
      paths: [
        { d: 'M0 8H96V96H0Z', color: paper },
        { d: 'M10 2L40 0L41 15L11 17Z', color: tapeColor },
      ],
    },
  }) as const

/** Your messages are sticky notes held on with tape, in four colors in turn, each tilted a little. Every look has them */
type StickyColors = { papers: readonly [Hex, Hex, Hex, Hex]; text: Hex; tape: Hex; shadow: Hex }
const TILTS = [-1, 0.8, -0.6, 1] as const

const stickies = (c: StickyColors): ThemeMessageRule[] =>
  c.papers.map((paper, i) => ({
    color: c.text,
    backgroundColor: paper,
    fill: tape(paper, c.tape),
    paddingTop: 22,
    paddingX: 16,
    paddingBottom: 14,
    shadow: { x: 0, y: 3, blur: 8, color: c.shadow },
    rotate: TILTS[i] ?? 0,
  }))

/** note: pale sticky notes in the residents' colors. Replies are paper with a folded corner */
const noteStyle = (): ThemeStyle => ({
  UserMessage: stickies({ papers: ['#dcebfb', '#fbe1e9', '#d7f2e7', '#fde8cf'], text: '#2e261e', tape: '#f5d77ecc', shadow: '#00000022' }),
  AssistantMessage: {
    color: '#2e261e',
    backgroundColor: '#fffdf7',
    radius: 2,
    padding: 16,
    shadow: { x: 0, y: 2, blur: 6, color: '#0000001a' },
    fill: {
      vector: {
        viewBox: 96,
        slice: 40,
        paths: [
          { d: 'M0 0H96V84L84 96H0Z', color: '#fffdf7' },
          { d: 'M84 96V84H96Z', color: '#e6dcc4' },
        ],
      },
    },
  },
  ToolUse: { color: '#2e261e', backgroundColor: '#fffdf7f2', radius: 6, paddingX: 8 },
})

/** sunset: sticky notes in evening colors. Replies are a rounded board */
const yuyakeStyle = (): ThemeStyle => ({
  UserMessage: stickies({ papers: ['#ffe0cc', '#fbd5de', '#e6dcf5', '#fdeec2'], text: '#2d1f2a', tape: '#f2a6a6cc', shadow: '#00000030' }),
  AssistantMessage: { color: '#2d1f2a', backgroundColor: '#fff8f2f5', radius: 14, padding: 16, shadow: { x: 0, y: 2, blur: 8, color: '#00000020' } },
  ToolUse: { color: '#2d1f2a', backgroundColor: '#fff8f2f2', radius: 8, paddingX: 8 },
})

/** night: moonlit sticky notes, toned down so they don't glare. Replies float on the night sky. Serif text */
const yoruStyle = (): ThemeStyle => ({
  Text: { fontFamily: ['serif'] },
  Heading: { fontFamily: ['serif'] },
  UserMessage: stickies({ papers: ['#c9d8ee', '#d6cdee', '#ecd0da', '#eee3c4'], text: '#1b2142', tape: '#fff4c8b3', shadow: '#00000066' }),
  AssistantMessage: { color: '#eef0fa', backgroundColor: '#141a36f5', radius: 12, padding: 16, borderColor: '#2c3570', borderWidth: 1 },
  ToolUse: { color: '#eef0fa', backgroundColor: '#141a36f2', radius: 8, paddingX: 8 },
})

/** A reply board (colors only). With a border on dark looks, a soft shadow on light ones */
const board = (bg: Hex, text: Hex, border?: Hex): ThemeStyle['AssistantMessage'] => ({
  color: text,
  backgroundColor: bg,
  radius: 12,
  padding: 16,
  ...(border ? { borderColor: border, borderWidth: 1 } : { shadow: { x: 0, y: 2, blur: 8, color: '#0000001f' } }),
})
const toolRow = (bg: Hex, text: Hex): ThemeStyle['ToolUse'] => ({ color: text, backgroundColor: bg, radius: 8, paddingX: 8 })

/** blackboard: pastel sticky notes on the board */
const kokubanStyle = (): ThemeStyle => ({
  UserMessage: stickies({ papers: ['#f4ecc2', '#cfe6d3', '#f2d2d6', '#d3dcef'], text: '#1d2a22', tape: '#e8dcc0cc', shadow: '#00000066' }),
  AssistantMessage: board('#1a362cf2', '#eef2e6', '#3c5c4e'),
  ToolUse: toolRow('#1a362cf2', '#eef2e6'),
})

/** lamp: muted sticky notes in the lamplight. Replies are dark paper */
const lampStyle = (): ThemeStyle => ({
  UserMessage: stickies({ papers: ['#e6d3b3', '#dcc7cc', '#cdd5c3', '#d9cda8'], text: '#2a2118', tape: '#c9a76acc', shadow: '#00000066' }),
  AssistantMessage: board('#2a231cf5', '#f0e7d7', '#4a3f33'),
  ToolUse: toolRow('#2a231cf2', '#f0e7d7'),
})

const withFont = (style: ThemeStyle, f: Font): ThemeStyle =>
  f === 'auto' ? style : { ...style, Text: { ...(style.Text ?? {}), fontFamily: [f] }, Heading: { ...(style.Heading ?? {}), fontFamily: [f] } }

type Cast = { size: Size; layout: Layout }

const looksOf = (f: Font, c: Cast): Record<Drawn, ThemeSetArgs> => ({
  note: {
    colors: NOTE_COLORS.theme,
    backdrop: { scene: sceneId('note', c.size, c.layout), glass: { blur: 2, tint: '#fbf6ea', opacity: 0.35 } },
    style: withFont(noteStyle(), f),
  },
  yuyake: {
    colors: YUYAKE_COLORS.theme,
    // Light frosted glass, so the crows stay visible behind the panels
    backdrop: { scene: sceneId('yuyake', c.size, c.layout), glass: { blur: 3, tint: '#fff3ea', opacity: 0.3 } },
    style: withFont(yuyakeStyle(), f),
  },
  yoru: {
    colors: YORU_COLORS.theme,
    backdrop: { scene: sceneId('yoru', c.size, c.layout), glass: { blur: 3, tint: '#11162e', opacity: 0.35 } },
    style: withFont(yoruStyle(), f),
  },
  kokuban: {
    colors: KOKUBAN_COLORS.theme,
    backdrop: { scene: sceneId('kokuban', c.size, c.layout), glass: { blur: 6, tint: '#122820', opacity: 0.35 } },
    style: withFont(kokubanStyle(), f),
  },
  lamp: {
    colors: LAMP_COLORS.theme,
    backdrop: { scene: sceneId('lamp', c.size, c.layout), glass: { blur: 4, tint: '#1f1a15', opacity: 0.35 } },
    style: withFont(lampStyle(), f),
  },
})

// ---- Settings are shared by every session ($.store) ----
// $.state is per session. A theme covers the whole app window, so a new session that applied the default
// would switch every open session back to it: the choice is kept in $.store too and read at session start.

const LOOKS: readonly Look[] = ['note', 'yuyake', 'yoru', 'kokuban', 'lamp', 'off']
const FONTS: readonly Font[] = ['auto', 'sans', 'serif', 'cursive', 'mono']
const SIZES: readonly Size[] = ['S', 'M', 'L']
const LAYOUTS: readonly Layout[] = ['right', 'both']

const oneOf = <T extends string,>(list: readonly T[], v: unknown): T | undefined => list.find(x => x === v)

/** Takes the shared settings for this session (a missing or broken value keeps this session's) */
const loadShared = async ($: EngineInterface) => {
  try {
    const saved = await $.store.get('settings')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
      return
    }
    const s = saved as Record<string, unknown>
    const l = oneOf(LOOKS, s.look)
    const f = oneOf(FONTS, s.font)
    const z = oneOf(SIZES, s.size)
    const p = oneOf(LAYOUTS, s.layout)
    if (l) await update($, look, () => l)
    if (f) await update($, font, () => f)
    if (z) await update($, size, () => z)
    if (p) await update($, layout, () => p)
  } catch {
    // Unreadable: keep this session's values
  }
}

/** Writes this session's values as the shared settings */
const saveShared = async ($: EngineInterface) => {
  try {
    await $.store.set('settings', { look: await read($, look), font: await read($, font), size: await read($, size), layout: await read($, layout) })
  } catch {
    // The theme is applied even when the settings can't be kept
  }
}

/**
 * Sets the chosen look. Where this build refuses the message styles, tries again without them.
 * Answers a note for the line to show ('' when all of it was set)
 */
const paint = async ($: EngineInterface, which: Drawn): Promise<string> => {
  const cast: Cast = { size: await read($, size), layout: await read($, layout) }
  const full = looksOf(await read($, font), cast)[which] as ThemeSetArgs | undefined
  if (!full) {
    return ' (unknown look)'
  }
  const { style: _style, ...plain } = full
  const tries: [ThemeSetArgs, string][] = [
    [full, ''],
    [plain, ' (message styles were not accepted, so they were left out)'],
  ]
  for (const [args, said] of tries) {
    try {
      const set = await $.theme.set(args)

      return set.isDrawn ? said : `${said} (not drawn here: ${set.reason})`
    } catch (error) {
      // To the debug log only: the transcript is the person's
      $.ui.log(`houkago-theme: ${String(error)}`, { to: 'debug' })
    }
  }

  return ' (the app did not accept this theme)'
}

// ---- Following a choice made in another session ----
// The backdrop covers the whole window, but colors and message styles are each session's own: a session
// whose person ran /kisekae elsewhere checks the shared settings every few seconds and sets the same look.
// A local read, no network and no model.

const FOLLOW_MS = 3000
/** The settings this session last set (module state: a reload starts over at session.start) */
let applied = ''
let follow: Timer | undefined

const settingsNow = async ($: EngineInterface) =>
  [await read($, look), await read($, font), await read($, size), await read($, layout)].join('|')

/** Sets this session to the shared settings when another session changed them */
const catchUp = async ($: EngineInterface) => {
  const before = applied
  await loadShared($)
  const now = await settingsNow($)
  if (now === before) {
    return
  }
  applied = now
  const which = await read($, look)
  if (which === 'off') {
    // The person took the theme off in another session: take ours off here too, where one of ours stood
    if (before && !before.startsWith('off|')) {
      try {
        await $.theme.clear()
      } catch (error) {
        $.ui.log(`houkago-theme: ${String(error)}`, { to: 'debug' })
      }
    }

    return
  }
  await paint($, which)
}

/** Applies what the person just chose and keeps it for every session. Answers the line to show */
const choose = async ($: EngineInterface): Promise<string> => {
  await saveShared($)
  applied = await settingsNow($)
  const which = await read($, look)
  if (which === 'off') {
    // Only on the person's ask: a clear wipes whatever theme stands, another plugin's too
    try {
      await $.theme.clear()
    } catch (error) {
      $.ui.log(`houkago-theme: ${String(error)}`, { to: 'debug' })

      return 'The app did not take the theme off.（テーマを外せませんでした）'
    }

    return "Theme removed: back to the app's own look.（テーマを外しました）"
  }

  return `Theme: ${LOOK_NAMES[which]}${await paint($, which)}.`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await $.command.register({
      name: 'kisekae',
      description: 'Houkago-sou themes（ほうかご荘のテーマ）: note | sunset | night | blackboard | lamp | off ／ font・size・layout',
    })
    if (UNPAINTED.length) {
      $.ui.log(`houkago-theme: ${UNPAINTED[0] ?? ''}`, { to: 'debug' })
    }
    // Read the shared choice and set it. Nothing is written here, and "off" sets nothing
    // (so a passing read failure can't overwrite the choice, and another plugin's theme is left alone)
    await loadShared($)
    const which = await read($, look)
    if (which !== 'off') {
      await paint($, which)
    }
    applied = await settingsNow($)
    follow?.cancel()
    follow = $.clock.every(FOLLOW_MS, () => {
      catchUp($).catch(error => $.ui.log(`houkago-theme: ${String(error)}`, { to: 'debug' }))
    })

    return result
  })

  on('command.run', { command: 'kisekae' }, async ($, e) => {
    // Catch up with a choice made in another session first, so this change doesn't write back an old one
    await loadShared($)
    // NFKC turns full-width letters typed with a Japanese input method (ｎｉｇｈｔ) into plain ones
    const words = String(e.args ?? '').normalize('NFKC').trim().split(/\s+/).filter(Boolean)
    const [rawFirst = '', second = '', extra] = words
    const first = rawFirst.toLowerCase()
    if (first === 'font' || first === '文字' || first === 'フォント') {
      const f = extra === undefined ? (pick(FONT_WORDS, second.toLowerCase()) ?? pick(FONT_WORDS, second)) : undefined
      if (!f) {
        return { text: 'usage: /kisekae font sans | serif | cursive | mono | auto' }
      }
      await update($, font, () => f)
      const said = await choose($)

      return { text: `Font: ${FONT_NAMES[f]}. ${said}` }
    }
    if (first === 'size' || first === '大きさ' || first === 'サイズ') {
      const z = extra === undefined ? (pick(SIZE_WORDS, second.toLowerCase()) ?? pick(SIZE_WORDS, second)) : undefined
      if (!z) {
        return { text: 'usage: /kisekae size large | medium | small' }
      }
      await update($, size, () => z)
      const said = await choose($)

      return { text: `Size: ${SIZE_NAMES[z]}. ${said}` }
    }
    if (first === 'layout' || first === '並び' || first === 'レイアウト') {
      const l = extra === undefined ? (pick(LAYOUT_WORDS, second.toLowerCase()) ?? pick(LAYOUT_WORDS, second)) : undefined
      if (!l) {
        return { text: 'usage: /kisekae layout right | both (right: all bottom-right / both: bottom-left and bottom-right)' }
      }
      await update($, layout, () => l)
      const said = await choose($)

      return { text: `Layout: ${LAYOUT_NAMES[l]}. ${said}` }
    }
    const l = words.length === 1 ? (pick(LOOK_WORDS, first) ?? pick(LOOK_WORDS, rawFirst)) : undefined
    if (!l) {
      const now = await read($, look)
      const f = await read($, font)
      const z = await read($, size)
      const p = await read($, layout)

      return {
        text: `Now: ${LOOK_NAMES[now]} / font ${FONT_NAMES[f]} / size ${SIZE_NAMES[z]} / layout ${LAYOUT_NAMES[p]}\n${USAGE}`,
      }
    }
    await update($, look, () => l)

    return { text: await choose($) }
  })

  // The backdrop: ours alone (every plugin's hook hears every backdrop)
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.props.plugin !== 'houkago-theme' || typeof e.props.scene !== 'string' || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const scene = sceneOf(e.props.scene)
    if (!scene) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene.svg} alt={scene.alt} isInteractive />
  })
}
