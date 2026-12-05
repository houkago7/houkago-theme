import { expect, mock, test } from 'claude-code/testing'

import { UNPAINTED } from '../hooks/register'
import { sceneId, sceneOf } from '../hooks/scenes'

const LOOKS = ['note', 'yuyake', 'yoru', 'kokuban', 'lamp'] as const
const SIZES = ['S', 'M', 'L'] as const

const THEME = { command: 'kisekae', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 100 } } as const

test('no color problem makes the desktop app skip a theme', () => {
  expect(UNPAINTED).toEqual([])
})

test('every backdrop is shapes only and short enough for the desktop app', () => {
  for (const look of LOOKS) {
    for (const size of SIZES) {
      for (const layout of ['right', 'both'] as const) {
        const name = sceneId(look, size, layout)
        const scene = sceneOf(name)
        expect({ name, ok: scene !== undefined && scene.svg.length < 105000 }).toEqual({ name, ok: true })
        // No embedded images, links, scripts, event handlers or outside references (case-insensitive)
        expect({ name, bad: /<image|<script|<foreignobject|href|data:|url\((?!#)|\son[a-z]+=|<!\[CDATA|\\/i.exec(scene?.svg ?? '')?.[0] }).toEqual({ name, bad: undefined })
        // Every scene stills its motion under "reduce motion" and shrinks the residents on a narrow window
        expect(scene?.svg.includes('prefers-reduced-motion:reduce')).toBe(true)
        expect(scene?.svg.includes('class="cast')).toBe(true)
      }
    }
  }
  expect(sceneOf('note-x')).toBeUndefined()
  expect(sceneOf('constructor-m-r')).toBeUndefined()
  expect(sceneOf('note-constructor-r')).toBeUndefined()
  // Only the exact names sceneId writes
  for (const loose of ['note-m', 'note-M-r', 'note-m-r-x', 'note-m-x', '-m-r']) {
    expect({ loose, scene: sceneOf(loose) }).toEqual({ loose, scene: undefined })
  }
})

test('an open session follows a choice made in another session within a few seconds', async ($, on) => {
  const clock = mock.clock(on)
  type Sent = { backdrop?: { scene?: string } }
  const sets: Sent[] = []
  let clears = 0
  let saved: Record<string, unknown> = { look: 'note', font: 'auto', size: 'M', layout: 'right' }
  on('store.get', () => ({ value: saved }))
  on('store.set', () => ({ value: undefined }))
  on('theme.set', (_, e) => {
    sets.push(e as Sent)

    return { value: { isDrawn: true, requestId: 'r' } } as const
  })
  on('theme.clear', () => {
    clears += 1

    return { value: { isDrawn: false, requestId: 'r', reason: 'cleared' } } as never
  })
  on('command.register', () => ({ value: { command: 'kisekae' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.at(-1)?.backdrop?.scene).toBe('note-m-r')

  // Another session switches to night
  saved = { look: 'yoru', font: 'auto', size: 'M', layout: 'right' }
  await clock.advance(3000)
  expect(sets.at(-1)?.backdrop?.scene).toBe('yoru-m-r')

  // Nothing changed: nothing is set again
  const count = sets.length
  await clock.advance(9000)
  expect(sets.length).toBe(count)

  // Another session takes the theme off: this one takes it off too, once
  saved = { look: 'off', font: 'auto', size: 'M', layout: 'right' }
  await clock.advance(6000)
  expect(clears).toBe(1)
  expect(sets.length).toBe(count)
})

test('a new session starts with the settings chosen in another session ($.store)', async ($, on) => {
  const sets: { backdrop?: { scene?: string } }[] = []
  const stored: unknown[] = []
  on('store.get', () => ({ value: { look: 'yoru', font: 'serif', size: 'L', layout: 'both' } }))
  on('store.set', (_, e) => {
    stored.push(e)

    return { value: undefined }
  })
  on('theme.set', (_, e) => {
    sets.push(e as { backdrop?: { scene?: string } })

    return { value: { isDrawn: true, requestId: 'r' } } as const
  })
  on('command.register', () => ({ value: { command: 'kisekae' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(sets.at(-1)?.backdrop?.scene).toBe('yoru-l-b')
  // Starting a session writes nothing (a passing read failure can't overwrite the choice)
  expect(stored.length).toBe(0)
})

test('a session whose saved look is off leaves the theme alone (no clear at session start)', async ($, on) => {
  const calls: string[] = []
  on('store.get', () => ({ value: { look: 'off', font: 'auto', size: 'M', layout: 'right' } }))
  on('store.set', () => {
    calls.push('store.set')

    return { value: undefined }
  })
  on('theme.set', () => {
    calls.push('theme.set')

    return { value: { isDrawn: true, requestId: 'r' } } as const
  })
  on('theme.clear', () => {
    calls.push('theme.clear')

    return { value: { isDrawn: false, requestId: 'r', reason: 'cleared' } } as never
  })
  on('command.register', () => ({ value: { command: 'kisekae' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(calls).toEqual([])
})

test('no look plays a sound', async ($, on) => {
  type Sent = { sound?: unknown }
  const sent: Sent[] = []
  on('theme.set', (_, e) => {
    sent.push(e as Sent)

    return { value: { isDrawn: true, requestId: 'r' } } as const
  })
  on('command.run', () => ({ text: '' }))
  for (const word of ['note', 'sunset', 'night', 'blackboard', 'lamp']) {
    await $.command.run({ ...THEME, args: word })
  }

  expect(sent.length).toBe(5)
  expect(sent.every(s => s.sound === undefined)).toBe(true)
})

test('where the app refuses the message styles, the look is set again without them', async ($, on) => {
  type Sent = { style?: unknown; backdrop?: { scene?: string } }
  const tried: Sent[] = []
  on('theme.set', (_, e) => {
    tried.push(e as Sent)
    if ((e as Sent).style) {
      throw new Error('style is not supported')
    }

    return { value: { isDrawn: true, requestId: 'r' } } as const
  })
  on('command.run', () => ({ text: '' }))
  const said = (await $.command.run({ ...THEME, args: 'night' })).text

  expect(tried.length).toBe(2)
  expect(tried[1]?.style).toBeUndefined()
  expect(tried[1]?.backdrop?.scene).toBe('yoru-m-r')
  expect(said).toContain('message styles were not accepted')
})

test('where the app refuses every form of the look, /kisekae still answers', async ($, on) => {
  on('theme.set', () => {
    throw new Error('no themes here')
  })
  on('command.run', () => ({ text: '' }))

  expect((await $.command.run({ ...THEME, args: 'sunset' })).text).toContain('did not accept')
})

test('a change in this session keeps the look another session chose since (no writing back an old one)', async ($, on) => {
  type Sent = { backdrop?: { scene?: string } }
  const sets: Sent[] = []
  let saved: Record<string, unknown> = { look: 'note', font: 'auto', size: 'M', layout: 'right' }
  on('store.get', () => ({ value: saved }))
  on('store.set', (_, e) => {
    saved = (e as { value: Record<string, unknown> }).value

    return { value: undefined }
  })
  on('theme.set', (_, e) => {
    sets.push(e as Sent)

    return { value: { isDrawn: true, requestId: 'r' } } as const
  })
  on('command.run', () => ({ text: '' }))
  // Another session switches to night
  saved = { look: 'yoru', font: 'auto', size: 'M', layout: 'right' }
  await $.command.run({ ...THEME, args: 'size small' })

  expect(sets.at(-1)?.backdrop?.scene).toBe('yoru-s-r')
  expect(saved.look).toBe('yoru')
})

test('a stored value from another version is ignored', async ($, on) => {
  const sets: { backdrop?: { scene?: string } }[] = []
  on('store.get', () => ({ value: { look: 'winter', font: 'fancy', size: 'XL', layout: 'up' } }))
  on('store.set', () => ({ value: undefined }))
  on('theme.set', (_, e) => {
    sets.push(e as { backdrop?: { scene?: string } })

    return { value: { isDrawn: true, requestId: 'r' } } as const
  })
  on('command.register', () => ({ value: { command: 'kisekae' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(sets.at(-1)?.backdrop?.scene).toBe('note-m-r')
})

test('/kisekae switches the look and the backdrop is drawn', async ($, on) => {
  type Sent = { backdrop?: { scene?: string }; style?: { UserMessage?: readonly { fill?: unknown; rotate?: number }[] } }
  const sets: Sent[] = []
  on('theme.set', (_, e) => {
    sets.push(e as Sent)

    return { value: { isDrawn: true, requestId: 'r' } } as const
  })
  on('theme.clear', () => ({ value: { isDrawn: true, requestId: 'r' } }) as const)
  on('command.run', () => ({ text: '' }))
  const run = (args: string) => $.command.run({ ...THEME, args })

  // English first; Japanese works too
  expect((await run('night')).text).toContain('night')
  // Your messages are sticky notes on every look (4 colors, a tape drawing, a slight tilt)
  const isSticky = (s: Sent | undefined) =>
    s?.style?.UserMessage?.length === 4 && s.style.UserMessage.every(r => r.fill !== undefined && r.rotate !== undefined)
  expect(isSticky(sets.at(-1))).toBe(true)
  expect((await run('Sunset')).text).toContain('sunset')
  expect(isSticky(sets.at(-1))).toBe(true)
  expect((await run('font serif')).text).toContain('serif')
  expect((await run('size small')).text).toContain('small')
  expect(sets.at(-1)?.backdrop?.scene).toBe('yuyake-s-r')
  expect((await run('layout both')).text).toContain('both')
  expect(sets.at(-1)?.backdrop?.scene).toBe('yuyake-s-b')
  expect((await run('夜')).text).toContain('night')
  for (const [word, scene] of [['blackboard', 'kokuban'], ['lamp', 'lamp'], ['note', 'note']] as const) {
    await run(word)
    expect(sets.at(-1)?.backdrop?.scene).toBe(`${scene}-s-b`)
    expect(isSticky(sets.at(-1))).toBe(true)
  }
  expect((await run('off')).text).toContain('removed')
  expect((await run('something')).text).toContain('usage')
  // Words that are names on every object find nothing
  expect((await run('constructor')).text).toContain('usage')
  expect((await run('font toString')).text).toContain('usage')
  // Extra words are refused rather than quietly dropped
  expect((await run('night note')).text).toContain('usage')
  expect((await run('font serif typo')).text).toContain('usage')
  expect(sets.length).toBe(9)

  // Full-width letters from a Japanese input method, and the words the README shows
  expect((await run('ｎｉｇｈｔ')).text).toContain('night')
  expect((await run('星空')).text).toContain('night')
  expect((await run('フォント 手書き風')).text).toContain('cursive')
  expect((await run('文字 テーマのまま')).text).toContain('auto')
  // night sets headings in serif too
  const nightStyle = (sets.at(-1) as { style?: { Heading?: { fontFamily?: string[] } } } | undefined)?.style
  expect(nightStyle?.Heading?.fontFamily).toEqual(['serif'])

  const ui = await $.ui.mount({ plugin: 'houkago-theme', component: 'Backdrop', props: { scene: sceneId('yoru', 'S'), plugin: 'houkago-theme', glass: false }, surface: 'desktop' } as never)
  expect(await ui.find({ type: 'Svg' })).toBeDefined()
  await ui.unmount()

  // Another plugin's backdrop with a name like ours is left to that plugin
  const theirs = await $.ui.mount({ plugin: 'houkago-theme', component: 'Backdrop', props: { scene: sceneId('yoru', 'S'), plugin: 'someone-else', glass: false }, surface: 'desktop' } as never)
  expect(await theirs.find({ type: 'Svg' })).toBeUndefined()
  await theirs.unmount()
})
