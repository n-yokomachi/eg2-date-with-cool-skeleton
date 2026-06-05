import { defineConfig } from 'vite'

export default defineConfig({
  // 相対 base: パッケージ(.ehpk)がルート以外から配信されてもアセットを解決できるように。
  base: './',
  server: { host: true, port: 5173 },
  build: { target: 'esnext' },
})
