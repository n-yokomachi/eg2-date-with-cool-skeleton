import {
  TextContainerProperty,
  ImageContainerProperty,
} from '@evenrealities/even_hub_sdk'

// テキスト（id: 1..7）
export const reelLabel = new TextContainerProperty({ xPosition: 6, yPosition: 4, width: 220, height: 28, borderWidth: 0, paddingLength: 0, containerID: 1, containerName: 'reel', isEventCapture: 0, content: '' })
export const dayLabelC = new TextContainerProperty({ xPosition: 250, yPosition: 6, width: 120, height: 28, borderWidth: 0, paddingLength: 0, containerID: 2, containerName: 'day', isEventCapture: 0, content: '' })
export const popLabel = new TextContainerProperty({ xPosition: 6, yPosition: 60, width: 180, height: 28, borderWidth: 0, paddingLength: 0, containerID: 3, containerName: 'pop', isEventCapture: 0, content: '' })
export const eggLabel = new TextContainerProperty({ xPosition: 36, yPosition: 176, width: 90, height: 28, borderWidth: 0, paddingLength: 0, containerID: 4, containerName: 'egg', isEventCapture: 0, content: '' })
export const crimeLabel = new TextContainerProperty({ xPosition: 372, yPosition: 172, width: 110, height: 28, borderWidth: 0, paddingLength: 0, containerID: 5, containerName: 'crime', isEventCapture: 0, content: '' })
export const bubble = new TextContainerProperty({ xPosition: 360, yPosition: 70, width: 208, height: 92, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 6, containerID: 6, containerName: 'bubble', isEventCapture: 0, content: '' })
// 下部テキスト枠（導入/ナレーション）— イベントキャプチャはここだけ（退出用）
export const bottomBox = new TextContainerProperty({ xPosition: 6, yPosition: 232, width: 564, height: 52, borderWidth: 1, borderColor: 15, borderRadius: 0, paddingLength: 6, containerID: 7, containerName: 'bottom', isEventCapture: 1, content: '' })

// 画像（id: 11..16）
export const barImg = new ImageContainerProperty({ xPosition: 10, yPosition: 34, width: 160, height: 16, containerID: 11, containerName: 'bar' })
export const weatherImg = new ImageContainerProperty({ xPosition: 214, yPosition: 4, width: 34, height: 34, containerID: 12, containerName: 'weather' })
export const radarImg = new ImageContainerProperty({ xPosition: 500, yPosition: 4, width: 68, height: 68, containerID: 13, containerName: 'radar' })
export const popImg = new ImageContainerProperty({ xPosition: 10, yPosition: 90, width: 120, height: 70, containerID: 14, containerName: 'popimg' })
export const crimeImg = new ImageContainerProperty({ xPosition: 488, yPosition: 168, width: 80, height: 60, containerID: 15, containerName: 'crimeimg' })
export const eggImg = new ImageContainerProperty({ xPosition: 40, yPosition: 204, width: 20, height: 20, containerID: 16, containerName: 'eggimg' })

export const MAIN_PAYLOAD = {
  containerTotalNum: 13,
  textObject: [reelLabel, dayLabelC, popLabel, eggLabel, crimeLabel, bubble, bottomBox],
  imageObject: [barImg, weatherImg, radarImg, popImg, crimeImg, eggImg],
}
