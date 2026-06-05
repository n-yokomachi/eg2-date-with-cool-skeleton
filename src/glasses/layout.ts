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
// y は曜日(day)と縦中心を合わせる（day と同じ y）。
export const reelLabel = new TextContainerProperty({ xPosition: 22, yPosition: 7, width: 200, height: 30, borderWidth: 0, paddingLength: 0, containerID: 1, containerName: 'reel', isEventCapture: 0, content: '' })
// 進捗バー: 枠＋フィルを画像で描く（テキストの█だとフォントのベアリングで上下に隙間が出るため）。
// 原作準拠: 「つりあげろ」文字(x6)より少しインデントして開始・短く・低く。画像サイズは barfill PNG と一致。
export const barImg = new ImageContainerProperty({ xPosition: 32, yPosition: 36, width: 104, height: 20, containerID: 8, containerName: 'bar' })
// y=7: 天気アイコン(weather y4 h34, 中心≈20.5)と縦中心を合わせる（曜日が少し下がる）。
export const dayLabelC = new TextContainerProperty({ xPosition: 250, yPosition: 7, width: 120, height: 30, borderWidth: 0, paddingLength: 0, containerID: 2, containerName: 'day', isEventCapture: 0, content: '' })
export const popLabel = new TextContainerProperty({ xPosition: 6, yPosition: 68, width: 180, height: 30, borderWidth: 0, paddingLength: 0, containerID: 3, containerName: 'pop', isEventCapture: 0, content: '' })
export const eggLabel = new TextContainerProperty({ xPosition: 36, yPosition: 176, width: 120, height: 30, borderWidth: 0, paddingLength: 0, containerID: 4, containerName: 'egg', isEventCapture: 0, content: '' })
export const crimeLabel = new TextContainerProperty({ xPosition: 372, yPosition: 170, width: 110, height: 30, borderWidth: 0, paddingLength: 0, containerID: 5, containerName: 'crime', isEventCapture: 0, content: '' })
export const bubble = new TextContainerProperty({ xPosition: 360, yPosition: 70, width: 208, height: 92, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 2, containerID: 6, containerName: 'bubble', isEventCapture: 0, content: '' })
// 下部テキスト枠（導入/ナレーション）— イベントキャプチャはここだけ（退出用）
export const bottomBox = new TextContainerProperty({ xPosition: 6, yPosition: 232, width: 564, height: 52, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 6, containerID: 7, containerName: 'bottom', isEventCapture: 1, content: '' })

// 画像（id: 11..14）— 最大4枚
export const weatherImg = new ImageContainerProperty({ xPosition: 214, yPosition: 4, width: 34, height: 34, containerID: 11, containerName: 'weather' })
export const radarImg = new ImageContainerProperty({ xPosition: 500, yPosition: 4, width: 68, height: 68, containerID: 12, containerName: 'radar' })
export const popImg = new ImageContainerProperty({ xPosition: 10, yPosition: 100, width: 72, height: 58, containerID: 13, containerName: 'popimg' })
export const crimeImg = new ImageContainerProperty({ xPosition: 488, yPosition: 168, width: 80, height: 60, containerID: 14, containerName: 'crimeimg' })

export const MAIN_PAYLOAD = {
  containerTotalNum: 12,
  textObject: [reelLabel, dayLabelC, popLabel, eggLabel, crimeLabel, bubble, bottomBox],
  imageObject: [weatherImg, radarImg, popImg, crimeImg, barImg],
}
