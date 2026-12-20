# Codex Aurora

![Codex Aurora banner](assets/banner.svg)

**Bring your coding workspace to life.** Codex Aurora is an independent MIT-licensed browser companion by OpenNovaryn AI Studio. It is not affiliated with or endorsed by OpenAI.

English · [Tiếng Việt](docs/README.vi.md) · [简体中文](docs/README.zh-CN.md) · [日本語](docs/README.ja.md) · [Español](docs/README.es.md)

## Try it

[Open the interactive gallery](https://opennovaryn.github.io/Codex-Aurora/) or [get the latest release](https://github.com/OpenNovaryn/Codex-Aurora/releases). For local use, extract the archive or clone the source, then run the following with Node.js 22+:

```sh
node scripts/serve.mjs --dry-run
node scripts/serve.mjs
```

Open `http://127.0.0.1:4173`. No package install, admin rights, account, secrets or backend are needed. Stop with Ctrl+C; remove the extracted folder and clear that site's browser storage to uninstall. For a separate per-user Windows installation, use the included PowerShell installer; see the [installer guide](docs/installer.md). Portable mode remains available. Don't open `index.html` via `file://`: browser modules require HTTP.

![Actual animation capture](assets/demo.gif)

[Desktop screenshot](assets/preview.png) · [Mobile screenshot](assets/mobile.png) · [Test and benchmark notes](docs/verification.md)

## What's in the preview

- Fifty original animated Canvas 2D scenes across five collections, with ASCII, Unicode, Braille, pixel and procedural effects. Light and dark scenes are available.
- Responsive two-column theme picker with live preview, search, filters, favorites, recent themes, random and shuffle. Apply changes only in Aurora.
- Theme Studio with speed, intensity, opacity, density, glow, blur, saturation, palette, and 0/15/30/60 FPS settings. Imported JSON describes a built-in scene, never executable code.
- Local persistence, static thumbnails, reduced-motion support, and no animation while the page is hidden. No telemetry.

## Codex compatibility

| Target | Integration | Status |
| --- | --- | --- |
| Browser companion | Live Canvas themes, manager and studio | Independent of Codex; modern browser |
| Codex Desktop | Copy colors; manually set Appearance | Static only, no native animated wallpaper, embedded picker, or import format promised |
| Codex CLI | Export .tmTheme; place manually in the themes directory | Static syntax colors only, not terminal UI or wallpaper |

See [compatibility and setup](docs/compatibility.md), [Windows installer guide](docs/installer.md), [50-theme catalog](docs/themes.md#theme-collection-050), [architecture](ARCHITECTURE.md), [changelog](CHANGELOG.md), [theme contribution guide](docs/themes.md), and [security policy](SECURITY.md).

```sh
npm run check
npm test
```
