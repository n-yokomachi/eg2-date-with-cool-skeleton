# eg2-date-with-cool-skeleton

A joke app for **Even Realities G2** glasses — a parody of UNDERTALE's "date with
Papyrus" screen. Put the glasses on and a dating‑sim‑style HUD appears, framing
whoever you happen to be looking at as your date. Zero practical use; runs fully
on‑device.

- **App name:** `Date with P`
- **In‑app title:** `Date with a Cool Skeleton 🦴`

## What it does

On the glasses, an animated "date screen" HUD is drawn around the edges. There is
**no character sprite** — the center is intentionally left clear for the real
person in front of you.

- **REEL IT IN!** — a framed progress bar that smoothly fills up and down.
- **Day of week + sun / moon** — the weather icon rotates counter‑clockwise
  (a rayed sun by day, a crescent moon by night, chosen from the current time).
- **POPULATION** — an angular (non‑curved) line graph inside a square frame, scrolling.
- **EGG** — a small egg.
- **CRIME** — a heatmap of four diamond blobs that gently pulse in size
  (labelled `はんざい / りつ` in Japanese, wrapped vertically).
- **Radar** — a counter‑clockwise sweep with a fading trail. The Annoying Dog
  pops up at the spot the sweep just passed, then fades out, over and over.
- **Startup sequence** — `DATING START!` (`DATE START!` in Japanese) appears
  centered in the lower text box, then the UI slides in: the top group drops from
  above, and the left / right groups slide in from the sides at the same time.

A small **phone‑side app** (English) lets you switch the glasses HUD language
between English and Japanese.

**Controls:** double‑tap to exit.

No backend, network, or microphone — a display‑only app built on the Even Hub SDK.
(The `network` permission is declared only to load a web font on the phone‑side
settings screen.)

## Development

```bash
npm install
npm run dev          # http://localhost:5173 (use --host to expose on LAN)
npm run simulate     # Even Hub simulator
npm run build        # type-check + build (dist/)
npm run pack         # build a .ehpk for upload to Even Hub
```

Glasses assets (the bar, radar, graph, heatmap, sun/moon, etc.) are pre‑generated
PNGs produced by `scripts/gen_assets.py` (Python + Pillow) and committed under
`public/assets/`.

## Install on real glasses (beta)

1. `npm run build` then `npm run pack` to produce the `.ehpk`.
2. Upload it at [hub.evenrealities.com](https://hub.evenrealities.com/).
3. Set the release channel to **beta** and add yourself as a test user.
4. Install from the invite email and launch from the glasses menu.

## Technical notes

- Display is 576×288, 4‑bit grayscale, with a single fixed LVGL font (no color),
  so everything is rendered monochrome.
- Most elements are images sent via the SDK's image API and animated frame by
  frame; only the short labels use the device font.
- The day of week is always shown in English (e.g. `FRI`) to match the original.

## Disclaimer

UNDERTALE is a work by Toby Fox. This is an **unofficial, fan‑made parody** and is
not affiliated with, sponsored by, or endorsed by Toby Fox or UNDERTALE. Some of
the pixel art is derived from the original game. Please enjoy it as fan content.

---

Part of the Even G2 app collection → [eveng2](https://github.com/n-yokomachi/eveng2)
