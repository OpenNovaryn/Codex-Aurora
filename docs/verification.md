# Verification

## 0.5.0 Theme Collection

- 61 automated checks passed on Node 22 (Windows) and Node 24 (Linux). All 50 renderers produced deterministic, changing frames at three simulated sizes. A second pass in real Chromium selected each of the 50 themes; tested filtering, sort, viewport-local thumbnails, canvas-only effects, JSON, static CLI export, keyboard focus, reduced motion, and hidden tab suspension.
- Edge 159.0.4402.72 on Windows 10: average draw time across individual scenes ranged from 0.347 to 11.485 ms at 960x540, 60 measured frames after 8 warm-up frames per scene. Headless Chromium 151 on Linux: 0.400 to 9.397 ms in the documented run. These are draw-time microbenchmarks with a readback, not measured display FPS, long-run memory, or GPU usage.
- Windows installer smoke ran in a fresh disposable TEMP folder: dry runs, file checksums, no-op reinstall, installed launcher dry run, refusal of changed files or unowned directory, uninstall and preservation of unrelated files. No system settings or Codex files touched.
- No claim of signed installer or Windows 11 hardware testing. The website and portable server continue to run independently of Codex.

## 0.1.0 alpha

- Node 24 on Linux and Node 22.13.1 on Windows: 20 core tests. All ten renderer scenes tested at 152x88, 800x450 and 3840x2160 in a bounded Canvas test double. Loopback server, schema, invalid JSON and plist export covered.
- Chromium smoke on Linux and Microsoft Edge on Windows 10: preview and persistence, all ten scenes, motion/pause, galleries and favorites, JSON round trip and unsafe data rejection, plist parsing, keyboard focus, 390px mobile layout and reduced motion. The real browser confirmed same-origin-only requests during the tested flows. Screenshots and GIF are captured from real running Aurora.
- Browser draw sample: 960x540, 8 warm-up frames and 60 measured per theme, one readback per scene, off-screen canvas. Two headless Linux runs: scene mean 1.21-2.76 ms per requested frame across the runs. Headless Edge 159.0.4402.72 on Windows 10: scene means 2.39-3.54 ms. This is renderer draw time, not displayed FPS, end-to-end latency, CPU/GPU utilization, or memory pressure.
- Run the optional test with Python and Playwright: start Aurora on port 4173, then use `python tests/browser-smoke.py`. Install Playwright's bundled browser first or set `AURORA_CHROMIUM` to an installed compatible browser executable.
- Not certified: Windows 11 hardware, real iOS/Safari, sustained heap/memory-leak tests, automated visual baselines, or an actual local Codex CLI import. No native install or uninstall is tested: portable use does not install into Codex.
