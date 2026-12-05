/** The seven residents of Houkago-sou (ほうかご荘) */
export type Resident = 'hina' | 'yuzu' | 'rei' | 'mio' | 'saki' | 'luna' | 'chika'

/** Which look (/kisekae note | sunset | night | blackboard | lamp | off) */
export type Look = 'note' | 'yuyake' | 'yoru' | 'kokuban' | 'lamp' | 'off'

/** Font family (/kisekae font …). auto keeps the look's own */
export type Font = 'auto' | 'sans' | 'serif' | 'cursive' | 'mono'

/** Height of the residents in the backdrop (/kisekae size large | medium | small) */
export type Size = 'S' | 'M' | 'L'

/** Where the residents stand (/kisekae layout right | both). right keeps them clear of the sidebar */
export type Layout = 'right' | 'both'

declare module 'claude-code' {
  interface PluginState {
    'houkago-theme': {
      look: Shaped<Look>
      font: Shaped<Font>
      size: Shaped<Size>
      layout: Shaped<Layout>
    }
  }
}
