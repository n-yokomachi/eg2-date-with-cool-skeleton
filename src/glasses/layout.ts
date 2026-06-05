import {
  TextContainerProperty,
  ImageContainerProperty,
} from '@evenrealities/even_hub_sdk'

// glasses-ui 制約（実機準拠）: 1ページ最大12 / テキスト≤8 / 画像≤4 / 画像は20..288 x 20..144。
// 画像は4枚に収める。ラベルと重なる位置に画像を置くとラベルが隠れる（画像が常に前面）ため、
// ラベルを跨がない pop+egg だけを合成し、他(weather/radar/crime)は個別、bar はテキストで描く。
//   テキスト(6): reel/bar/day/pop/crime/bottom
//   画像(4): weather / radar / pop+egg(合成) / crime

// ── テキスト ──
export const reelLabel = new TextContainerProperty({ xPosition: 22, yPosition: 7, width: 200, height: 30, borderWidth: 0, paddingLength: 0, containerID: 1, containerName: 'reel', isEventCapture: 0, content: '' })
// 進捗バー: 枠付きコンテナ内を部分ブロック(█等)で塗るテキストゲージ。
export const barBox = new TextContainerProperty({ xPosition: 32, yPosition: 34, width: 120, height: 30, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 0, containerID: 8, containerName: 'bar', isEventCapture: 0, content: '' })
export const dayLabelC = new TextContainerProperty({ xPosition: 286, yPosition: 7, width: 120, height: 30, borderWidth: 0, paddingLength: 0, containerID: 2, containerName: 'day', isEventCapture: 0, content: '' })
export const popLabel = new TextContainerProperty({ xPosition: 6, yPosition: 68, width: 180, height: 30, borderWidth: 0, paddingLength: 0, containerID: 3, containerName: 'pop', isEventCapture: 0, content: '' })
// 日本語は「はんざい／りつ」の2行。幅広め(折返し防止)・x で右寄せ（箱 x512 手前 約10px）。
export const crimeLabel = new TextContainerProperty({ xPosition: 427, yPosition: 173, width: 100, height: 56, borderWidth: 0, paddingLength: 0, containerID: 5, containerName: 'crime', isEventCapture: 0, content: '' })
// 下部テキスト枠（起動文）— イベントキャプチャはここだけ。枠線太め。
export const bottomBox = new TextContainerProperty({ xPosition: 6, yPosition: 232, width: 564, height: 52, borderWidth: 3, borderColor: 15, borderRadius: 0, paddingLength: 6, containerID: 7, containerName: 'bottom', isEventCapture: 1, content: '' })

// ── 画像（4枚） ──
export const weatherImg = new ImageContainerProperty({ xPosition: 246, yPosition: 4, width: 34, height: 34, containerID: 11, containerName: 'weather' })
export const radarImg = new ImageContainerProperty({ xPosition: 438, yPosition: 10, width: 68, height: 68, containerID: 12, containerName: 'radar' })
// pop+egg 合成パネル（間にラベルが無いので安全に1枚化）。bbox x10 y100, w72 h112。
export const popEggImg = new ImageContainerProperty({ xPosition: 10, yPosition: 100, width: 72, height: 112, containerID: 13, containerName: 'popegg' })
export const crimeImg = new ImageContainerProperty({ xPosition: 512, yPosition: 170, width: 62, height: 60, containerID: 14, containerName: 'crimeimg' })

// pop+egg 合成内の相対オフセット
export const POPEGG_W = 72, POPEGG_H = 112
export const POP_OFF = { x: 0, y: 0 }     // じんこうグラフ(72x58) abs(10,100)
export const EGG_OFF = { x: 50, y: 82 }   // egg(22x30) abs(60,182)

export const MAIN_PAYLOAD = {
  containerTotalNum: 10,
  textObject: [reelLabel, barBox, dayLabelC, popLabel, crimeLabel, bottomBox],
  imageObject: [weatherImg, radarImg, popEggImg, crimeImg],
}
