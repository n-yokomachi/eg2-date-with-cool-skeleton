import {
  TextContainerProperty,
  ImageContainerProperty,
} from '@evenrealities/even_hub_sdk'

// glasses-ui 制約: 1ページ最大12コンテナ / テキスト≤8 / 画像≤4。
// → テキスト8 + 画像4 = 12（上限ちょうど）。
//   reel ラベル＋専用の枠付き進捗バー(barBox)。egg はテキストのドット。
//   画像は weather/radar/population/crime の4つ。

// テキスト（id: 1..8）
// 行高(27px)未満だとテキストが折り返し/溢れてスクロールバーが出るため、全テキストは height>=28 にする。
export const reelLabel = new TextContainerProperty({ xPosition: 6, yPosition: 0, width: 200, height: 30, borderWidth: 0, paddingLength: 0, containerID: 1, containerName: 'reel', isEventCapture: 0, content: '' })
// 進捗バー: 枠(border)の中を部分ブロックで塗る。曜日(x250)に被らない短い枠。
// 最大時に1行へ収めるため幅に余裕を持たせ、BAR_CELLS と整合させる。
export const barBox = new TextContainerProperty({ xPosition: 6, yPosition: 34, width: 146, height: 30, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 0, containerID: 8, containerName: 'bar', isEventCapture: 0, content: '' })
export const dayLabelC = new TextContainerProperty({ xPosition: 250, yPosition: 4, width: 120, height: 30, borderWidth: 0, paddingLength: 0, containerID: 2, containerName: 'day', isEventCapture: 0, content: '' })
export const popLabel = new TextContainerProperty({ xPosition: 6, yPosition: 68, width: 180, height: 30, borderWidth: 0, paddingLength: 0, containerID: 3, containerName: 'pop', isEventCapture: 0, content: '' })
export const eggLabel = new TextContainerProperty({ xPosition: 36, yPosition: 176, width: 120, height: 30, borderWidth: 0, paddingLength: 0, containerID: 4, containerName: 'egg', isEventCapture: 0, content: '' })
export const crimeLabel = new TextContainerProperty({ xPosition: 372, yPosition: 170, width: 110, height: 30, borderWidth: 0, paddingLength: 0, containerID: 5, containerName: 'crime', isEventCapture: 0, content: '' })
export const bubble = new TextContainerProperty({ xPosition: 360, yPosition: 70, width: 208, height: 92, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 2, containerID: 6, containerName: 'bubble', isEventCapture: 0, content: '' })
// 下部テキスト枠（導入/ナレーション）— イベントキャプチャはここだけ（退出用）
export const bottomBox = new TextContainerProperty({ xPosition: 6, yPosition: 232, width: 564, height: 52, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 6, containerID: 7, containerName: 'bottom', isEventCapture: 1, content: '' })

// 画像（id: 11..14）— 最大4枚
export const weatherImg = new ImageContainerProperty({ xPosition: 214, yPosition: 4, width: 34, height: 34, containerID: 11, containerName: 'weather' })
export const radarImg = new ImageContainerProperty({ xPosition: 500, yPosition: 4, width: 68, height: 68, containerID: 12, containerName: 'radar' })
export const popImg = new ImageContainerProperty({ xPosition: 10, yPosition: 100, width: 120, height: 56, containerID: 13, containerName: 'popimg' })
export const crimeImg = new ImageContainerProperty({ xPosition: 488, yPosition: 168, width: 80, height: 60, containerID: 14, containerName: 'crimeimg' })

export const MAIN_PAYLOAD = {
  containerTotalNum: 12,
  textObject: [reelLabel, barBox, dayLabelC, popLabel, eggLabel, crimeLabel, bubble, bottomBox],
  imageObject: [weatherImg, radarImg, popImg, crimeImg],
}
