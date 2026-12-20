# Compatibility and integration

## What was verified

- Installed Codex Desktop product version observed on the owner's PC: **159.0.8154.113**, OS build **10.0.19045** (Windows 10 22H2, not Windows 11). Reading the version did not edit any application file or settings.
- [Official Desktop Appearance](https://learn.chatgpt.com/docs/reference/settings#appearance) documents light/dark/system, base themes, colors and fonts. Copy Aurora's palette and enter colors manually. No supported API for Aurora wallpapers, picker injection, or an interchangeable Desktop serialization contract was verified. No Desktop importer is shipped.
- [Official plugins](https://learn.chatgpt.com/docs/plugins) package agent capabilities. We found no documented Desktop appearance extension API. Aurora does not patch preload, CSP, sandboxing, app signing, auth, or local profile data.
- [Official CLI styling](https://learn.chatgpt.com/docs/cli-customization?site_locale=en): in Aurora select **Export CLI .tmTheme**, then copy the downloaded plist to `$CODEX_HOME/themes/` (normally `~/.codex/themes/`). Start Codex CLI and use `/theme` to select it. On recent supported configurations, `tui.theme` can select the name in `config.toml`. This styles syntax, not terminal backgrounds or the Codex Desktop UI. Remove the theme file and choose a different theme to undo it. No CLI was found on the tested PC PATH; actual CLI import there was not verified.
- The companion uses Canvas 2D and standard ES modules. It does not require Codex to be installed. An optional Aurora-only PowerShell installer is available. It does not install into Codex and does not set an OS wallpaper; see [installer scope](installer.md). Windows 11/macOS hardware compatibility is not certified by automated runner results.

## Reference and attribution

[Antigravity ASCII Wallpapers](https://github.com/erlttt0/antigravity-ascii-wallpapers) served as visual and interaction inspiration. Its [MIT license](https://raw.githubusercontent.com/erlttt0/antigravity-ascii-wallpapers/main/LICENSE) was reviewed. Aurora ships no copied source, scenes, icons, artwork, or installer from it. The reference uses [Canvas 2D](https://github.com/erlttt0/antigravity-ascii-wallpapers/blob/main/ascii-wallpapers.js#L1485-L1515) and version-dependent Electron preload/main patching with its own backup/restore tools. Its documented FPS targets are not independent performance measurements; its patching model is intentionally out of scope for Aurora.
