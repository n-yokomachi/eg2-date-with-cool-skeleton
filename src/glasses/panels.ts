import { sendComposite } from './assets'
import { POPEGG_W, POPEGG_H, POP_OFF, EGG_OFF } from './layout'

type Bridge = Parameters<typeof sendComposite>[0]

// pop(じんこうグラフ) + egg を1枚に合成して popEgg コンテナ(id13)へ送る。
// egg は静止、pop はフレームで動くので popFrame を渡して再合成する。
export function renderPopEgg(bridge: Bridge, popFrame: number): Promise<void> {
  return sendComposite(bridge, 13, 'popegg', POPEGG_W, POPEGG_H, [
    { png: `pop_${popFrame}.png`, x: POP_OFF.x, y: POP_OFF.y },
    { png: 'egg.png', x: EGG_OFF.x, y: EGG_OFF.y },
  ])
}
