import {
  TextContainerProperty,
  ImageContainerProperty,
} from '@evenrealities/even_hub_sdk'

// glasses-ui 制約: 1ページ最大12コンテナ。テキスト/画像の内訳は実機検証で 5text+6image=11 が描画可。
//   テキスト: reel/day/pop/crime/bottom（吹き出しは現状非表示）
//   画像: weather/radar/pop graph/crime/bar/egg

// テキスト
// 行高(27px)未満だとテキストが折り返し/溢れてスクロールバーが出るため、全テキストは height>=28 にする。
// y は曜日(day)と縦中心を合わせる（day と同じ y）。
export const reelLabel = new TextContainerProperty({ xPosition: 22, yPosition: 7, width: 200, height: 30, borderWidth: 0, paddingLength: 0, containerID: 1, containerName: 'reel', isEventCapture: 0, content: '' })
// 進捗バー: 枠＋フィルを画像で描く（テキストの█だとフォントのベアリングで上下に隙間が出るため）。
// 原作準拠: 「つりあげろ」文字(x6)より少しインデントして開始・短く・低く。画像サイズは barfill PNG と一致。
export const barImg = new ImageContainerProperty({ xPosition: 32, yPosition: 36, width: 104, height: 20, containerID: 8, containerName: 'bar' })
// y=7: 天気アイコン(weather y4 h34, 中心≈20.5)と縦中心を合わせる（曜日が少し下がる）。
export const dayLabelC = new TextContainerProperty({ xPosition: 286, yPosition: 7, width: 120, height: 30, borderWidth: 0, paddingLength: 0, containerID: 2, containerName: 'day', isEventCapture: 0, content: '' })
export const popLabel = new TextContainerProperty({ xPosition: 6, yPosition: 68, width: 180, height: 30, borderWidth: 0, paddingLength: 0, containerID: 3, containerName: 'pop', isEventCapture: 0, content: '' })
// 日本語は「はんざい／りつ」の2行。右寄せ(箱に寄せる)＆下寄せにするため、幅を文字幅程度にし下側に配置。
// 右寄せ: 文字列側に全角空白を入れて行を右に寄せる（コンテナは左/上揃えのため）。
// 幅は折り返し防止のため広め(100)に保ち、x で右寄せを調整（隙間は幅でなく x で決まる）。
// 左揃えで はんざい(約75px)/EN "        CRIME"(約78px) の右端が箱(x512)の手前 約10px に来る位置。
export const crimeLabel = new TextContainerProperty({ xPosition: 427, yPosition: 173, width: 100, height: 56, borderWidth: 0, paddingLength: 0, containerID: 5, containerName: 'crime', isEventCapture: 0, content: '' })
// 下部テキスト枠（導入/ナレーション）— イベントキャプチャはここだけ（退出用）。枠線太め。
export const bottomBox = new TextContainerProperty({ xPosition: 6, yPosition: 232, width: 564, height: 52, borderWidth: 3, borderColor: 15, borderRadius: 0, paddingLength: 6, containerID: 7, containerName: 'bottom', isEventCapture: 1, content: '' })

// 画像
// 月/太陽＋曜日のグループを画面中央寄せ（weather + FRI で中心 ≈ 288）。
export const weatherImg = new ImageContainerProperty({ xPosition: 246, yPosition: 4, width: 34, height: 34, containerID: 11, containerName: 'weather' })
// レーダー: 左寄り。円の上端が曜日(FRI)の上端(≈y13)あたりに来るよう y10。
export const radarImg = new ImageContainerProperty({ xPosition: 438, yPosition: 10, width: 68, height: 68, containerID: 12, containerName: 'radar' })
export const popImg = new ImageContainerProperty({ xPosition: 10, yPosition: 100, width: 72, height: 58, containerID: 13, containerName: 'popimg' })
// CRIME ヒートマップ: 正方形寄り(62x60)。画面右端寄りへ。
export const crimeImg = new ImageContainerProperty({ xPosition: 512, yPosition: 170, width: 62, height: 60, containerID: 14, containerName: 'crimeimg' })
// EGG: 原作抽出スプライト(egg.png 22x30, 約1/2サイズ)。右端をグラフ枠右端(x82)に→x=60。少し下げる。
export const eggImg = new ImageContainerProperty({ xPosition: 60, yPosition: 182, width: 22, height: 30, containerID: 4, containerName: 'egg' })

export const MAIN_PAYLOAD = {
  containerTotalNum: 11,
  textObject: [reelLabel, dayLabelC, popLabel, crimeLabel, bottomBox],
  imageObject: [weatherImg, radarImg, popImg, crimeImg, barImg, eggImg],
}
