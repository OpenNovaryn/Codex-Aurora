# Architecture

- `web/engine.mjs`: a deterministic catalog of trusted renderers and bounded Canvas 2D drawing.
- `web/schema.mjs`: 16 KiB schema-v1 JSON boundary, known renderers, finite capped settings, and hex-only palettes. A new schema version requires an explicit migration; unknown versions fail closed.
- `web/app.mjs`: accessible controls, cached static thumbnails, a single frame loop, browser visibility and reduced-motion gates, and origin-local preferences.
- `web/codex-adapter.mjs`: static tmTheme plist export only. It never reads or writes Codex files.
- `scripts/serve.mjs`: zero-dependency portable preview; loopback bind, host validation, allowlisted static resources and restrictive CSP.
- GitHub Pages serves the same `web/` application without a backend. The companion does not call external services.

Canvas 2D covers the required MVP scenes without shipping Electron binaries or GPU shaders. Browser-local files/typing remain separate from the animation surface. No application patches are part of the design.
