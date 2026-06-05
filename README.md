# eg2-date-with-cool-skeleton

Even Realities G2 用のジョークアプリ。**UNDERTALE のパピルス「デートモード」風の UI を表示するだけ**のネタアプリです（実用性ゼロ・完全ローカル動作）。

> "Date with a Cool Skeleton" — `cool skeleton` はあのクールな骸骨へのオマージュ。

## できること

- グラスにデートモード風 UI を表示
  - タイトル `* DATE WITH THE GREAT PAPYRUS *`
  - `TENSION` ゲージ（`━`/`─` のブロックバー）
  - セリフ枠（パピルス風のオリジナル文）
- **Tap**: セリフ送り（TENSION が上がっていく）
- **2Tap**: 終了

バックエンド・ネットワーク・マイクは不要。Even Hub SDK だけで動く表示専用アプリです。

## 開発

```bash
npm install
npm run dev          # http://localhost:5173 （--host で LAN 公開）
npm run simulate     # エミュレータ
npm run build        # 型チェック + ビルド (dist/)
npm run pack         # .ehpk を生成（Even Hub へアップロード用）
```

## 実機での使い方（beta 公開）

1. `npm run build` → `npm run pack` で `.ehpk` を生成
2. [hub.evenrealities.com](https://hub.evenrealities.com/) にアップロード
3. 公開モードを **beta** にし、自分をテストユーザーに追加
4. 招待メールからインストール → グラスのメニューから起動

## 技術メモ

- 画面は 576×288 / 4bit グレースケール / 固定 LVGL フォント。色は使えないのでモノクロで雰囲気を再現。
- ハート等は font 依存のため、ゲージは `━`/`─`（firmware フォントにある）で表現。
- 原作のテキスト/アセットはそのまま使わず、パピルス風のオリジナル文で構成（ファンネタの範囲）。

## ライセンス / 注意

UNDERTALE は Toby Fox の作品です。本リポジトリはファンによる非公式のジョークアプリであり、原作のアセット・テキストは含みません。公式ストア公開はせず beta / 個人利用の範囲で楽しむ想定です。

---

関連: Even G2 アプリ群のハブ → [eveng2](https://github.com/n-yokomachi/eveng2)
