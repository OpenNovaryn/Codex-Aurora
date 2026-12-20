import { cliThemeXml } from './codex-adapter.mjs';
import { scenes, drawScene } from './engine.mjs';
import { parseTheme, defaultSettings, validateTheme } from './schema.mjs';

const $ = id => document.getElementById(id);
const catalog = new Map(scenes.map(scene => [scene.id, scene]));
const allowed = new Set(catalog.keys());
const canvas = $('main-canvas');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const STORAGE_KEY = 'codex-aurora-v1';
const MAX_FILE_BYTES = 16384;
const makeTheme = scene => ({
  version: 1, scene: scene.id, name: scene.name,
  settings: { ...defaultSettings }, palette: null,
});
const first = () => makeTheme(scenes[0]);
const starter = () => ({ active: first(), disabled: false, favorites: [], recent: [] });

function readState() {
  const state = starter();
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (!value) return state;
    if (value.active != null) state.active = validateTheme(value.active, allowed);
    state.disabled = value.disabled === true;
    const keys = values => Array.isArray(values) ? [...new Set(values.filter(x => allowed.has(x)))].slice(0, catalog.size) : [];
    state.favorites = keys(value.favorites);
    state.recent = keys(value.recent);
  } catch { /* Blocked storage or an obsolete record falls back safely. */ }
  return state;
}

let state = readState();
let preview = state.active;
let visible = !state.disabled;
let paused = false;
let view = 'all';
let raf = null;
let rotation = null;
let time = 0;
let lastFrame = null;
let width = 1;
let height = 1;
const GALLERY = $('gallery');
const THUMB_WIDTH = 160;
const THUMB_HEIGHT = 90;
let thumbnailObserver = null;
const looks = Object.freeze({
  original: { blur: 0, saturation: 1 },
  soft: { blur: 4, saturation: .75 },
  vivid: { blur: 0, saturation: 1.55 },
  mono: { blur: 0, saturation: 0 },
});

function showThumbnail(target) {
  if (target.firstChild) return;
  const thumb = document.createElement('canvas');
  thumb.width = THUMB_WIDTH;
  thumb.height = THUMB_HEIGHT;
  const targetCtx = thumb.getContext('2d');
  if (targetCtx) drawScene(targetCtx, target.dataset.thumbnail, THUMB_WIDTH, THUMB_HEIGHT, 3, { density: .65 });
  target.append(thumb);
}

function connectThumbnails() {
  const targets = GALLERY.querySelectorAll('[data-thumbnail]');
  if (!('IntersectionObserver' in window)) {
    for (const target of targets) showThumbnail(target);
    return;
  }
  thumbnailObserver?.disconnect();
  thumbnailObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.target.isConnected) continue;
      if (entry.isIntersecting) showThumbnail(entry.target);
      else if (entry.target.firstChild) {
        entry.target.firstChild.width = 0;
        entry.target.firstChild.height = 0;
        entry.target.replaceChildren();
      }
    }
  });
  for (const target of targets) thumbnailObserver.observe(target);
}

function announce(message) {
  $('feedback').textContent = message;
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function saveStatus(success) {
  announce(persist() ? success : success + ' Local storage is unavailable.');
}

function frameMode() {
  if (reduced.matches) return 'Reduced motion';
  if (paused) return 'Paused';
  if (!visible) return 'Disabled';
  return preview.settings.fps ? preview.settings.fps + ' FPS cap' : 'Static';
}

function renderMain() {
  if (!ctx || document.hidden) return;
  ctx.save();
  try {
    ctx.clearRect(0, 0, width, height);
    if (visible) {
      const { intensity, density, glow } = preview.settings;
      drawScene(ctx, preview.scene, width, height, time, { intensity, density, glow, palette: preview.palette });
    }
  } finally { ctx.restore(); }
}

function animate(ms) {
  raf = null;
  const fps = preview.settings.fps;
  if (!fps || paused || reduced.matches || document.hidden || !visible || !ctx) return;
  if (lastFrame === null) lastFrame = ms;
  const elapsed = ms - lastFrame;
  if (elapsed >= 1000 / fps - 0.35) {
    lastFrame = ms;
    time += Math.min(elapsed, 100) / 1000 * preview.settings.speed;
    renderMain();
  }
  raf = requestAnimationFrame(animate);
}

function applyCanvasEffects() {
  const { blur = 0, saturation = 1, opacity } = preview.settings;
  canvas.style.opacity = String(opacity);
  canvas.style.filter = blur || saturation !== 1 ? 'blur(' + blur + 'px) saturate(' + saturation + ')' : '';
  $('effect-preset').value = Object.keys(looks).find(key =>
    looks[key].blur === blur && looks[key].saturation === saturation
  ) ?? 'custom';
}

function refresh() {
  $('motion-label').textContent = frameMode();
  applyCanvasEffects();
  if (raf !== null) cancelAnimationFrame(raf);
  raf = null;
  lastFrame = null;
  renderMain();
  if (preview.settings.fps && visible && !paused && !document.hidden && !reduced.matches && ctx) {
    raf = requestAnimationFrame(animate);
  }
}

function resize() {
  const box = $('stage').getBoundingClientRect();
  width = Math.max(1, Math.round(box.width));
  height = Math.max(1, Math.round(box.height));
  const ratio = Math.max(.5, Math.min(devicePixelRatio || 1, 1.5, 1800 / width, 1100 / height));
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx?.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  refresh();
}

function syncPreview() {
  const scene = catalog.get(preview.scene);
  $('scene-name').textContent = visible ? preview.name : 'Background disabled';
  $('scene-category').textContent = visible ? scene.category : 'AURORA';
  $('scene-description').textContent = visible ? scene.description : 'Select any theme to preview it again.';
  $('theme-name').value = preview.name;
  $('fps').value = String(preview.settings.fps);
  for (const [key, { control, value }] of controls) {
    value.textContent = control.value = String(preview.settings[key]);
  }
  colors.forEach((control, i) => { control.value = (preview.palette ?? scene.palette)[i]; });
  $('pause').setAttribute('aria-pressed', String(paused));
  $('pause').textContent = paused ? 'Resume' : 'Pause';
  $('pause').disabled = reduced.matches;
  $('apply').disabled = !visible;
  refresh();
}

function choose(theme, source = '') {
  preview = theme;
  visible = true;
  time = 0;
  syncPreview();
  updateSelection();
  if (source) announce(source);
}

function filteredScenes() {
  const query = $('search').value.trim().toLowerCase();
  const category = $('category').value;
  const appearance = $('appearance').value;
  const renderer = $('renderer').value;
  const sort = $('theme-sort').value;
  const source = view === 'recent' ? state.recent.map(id => catalog.get(id)) : scenes;
  const results = source.filter(scene =>
    (view !== 'favorites' || state.favorites.includes(scene.id)) &&
    (!category || scene.category === category) &&
    (!appearance || scene.mode === appearance) &&
    (!renderer || scene.renderer === renderer) &&
    (!query || [scene.name, scene.category, scene.description, scene.renderer, scene.mode].join(' ').toLowerCase().includes(query))
  );
  if (sort) results.sort((a, b) => (sort === 'az' ? 1 : -1) * a.name.localeCompare(b.name));
  return results;
}

function setFavorite(id, button) {
  const favorited = state.favorites.includes(id);
  state.favorites = favorited ? state.favorites.filter(key => key !== id) : [...state.favorites, id];
  button.setAttribute('aria-pressed', String(!favorited));
  button.textContent = favorited ? '♡' : '♥';
  saveStatus(favorited ? 'Removed from favorites.' : 'Added to favorites.');
  if (view === 'favorites') {
    drawGallery();
    $('gallery').querySelector('button')?.focus();
    if (!$('gallery').querySelector('button')) document.querySelector('[data-view=favorites]').focus();
  }
}

function updateSelection() {
  for (const button of $('gallery').querySelectorAll('[data-scene]')) {
    button.setAttribute('aria-pressed', String(visible && button.dataset.scene === preview.scene));
  }
}

function drawGallery() {
  const items = filteredScenes();
  const nodes = [];
  $('theme-count').textContent = items.length + ' THEMES';
  if (!items.length) {
    const blank = document.createElement('p');
    blank.className = 'empty';
    blank.textContent = 'No matching themes. Try a different filter.';
    nodes.push(blank);
  }
  for (const scene of items) {
    const tile = document.createElement('article');
    tile.className = 'card';
    const pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'pick';
    pick.dataset.scene = scene.id;
    pick.addEventListener('click', () => choose(makeTheme(scene), 'Previewing ' + scene.name + '. Select Apply in Aurora to keep it.'));
    const thumb = document.createElement('span');
    thumb.className = 'thumbnail';
    thumb.dataset.thumbnail = scene.id;
    thumb.style.backgroundColor = scene.palette[0];
    thumb.setAttribute('aria-hidden', 'true');
    const name = document.createElement('strong');
    const tag = document.createElement('small');
    name.textContent = scene.name;
    tag.textContent = scene.category + ' · ' + scene.renderer + ' · ' + scene.mode;
    pick.append(thumb, name, tag);
    const heart = document.createElement('button');
    heart.type = 'button';
    heart.className = 'heart';
    const favorited = state.favorites.includes(scene.id);
    heart.textContent = favorited ? '♥' : '♡';
    heart.setAttribute('aria-label', 'Favorite ' + scene.name);
    heart.setAttribute('aria-pressed', String(favorited));
    heart.addEventListener('click', () => setFavorite(scene.id, heart));
    tile.append(pick, heart);
    nodes.push(tile);
  }
  GALLERY.replaceChildren(...nodes);
  GALLERY.scrollTop = 0;
  connectThumbnails();
  updateSelection();
}

function randomTheme() {
  const set = filteredScenes();
  const alternatives = set.filter(scene => scene.id !== preview.scene);
  const candidates = alternatives.length ? alternatives : set;
  const scene = candidates[Math.floor(Math.random() * candidates.length)];
  if (scene) choose(makeTheme(scene), 'Previewing ' + scene.name + '.');
  else announce('No themes are available in the current filter.');
}

function scheduleRotation() {
  if (rotation !== null) clearTimeout(rotation);
  rotation = null;
  if (!document.hidden && !reduced.matches && !paused && $('shuffle').ariaPressed === 'true') {
    rotation = setTimeout(() => { randomTheme(); scheduleRotation(); }, 20000);
  }
}

const controls = new Map();
for (const [key, name, low, high, step = .05] of [
  ['speed', 'Animation speed', .25, 3], ['intensity', 'Intensity', 0, 1.5],
  ['opacity', 'Wallpaper opacity', 0, 1], ['density', 'Particle density', 0, 1.5],
  ['glow', 'Glow', 0, 1.5], ['blur', 'Blur (px)', 0, 8, .25],
  ['saturation', 'Saturation', 0, 2],
]) {
  const label = document.createElement('label');
  const title = document.createElement('span');
  title.textContent = name;
  const value = document.createElement('span'); value.className = 'slider-value';
  const control = document.createElement('input');
  control.type = 'range';
  control.min = low; control.max = high; control.step = step;
  control.setAttribute('aria-label', name);
  control.addEventListener('input', () => {
    preview = { ...preview, settings: { ...preview.settings, [key]: Number(control.value) } };
    value.textContent = control.value;
    if (['opacity', 'blur', 'saturation'].includes(key)) applyCanvasEffects();
    else if (!preview.settings.fps || paused || reduced.matches) refresh();
  });
  label.append(title, control, value); $('sliders').append(label);
  controls.set(key, { control, value });
}
const colors = Array.from({ length: 4 }, (_, i) => {
  const control = document.createElement('input');
  control.type = 'color';
  control.setAttribute('aria-label', 'Palette color ' + (i + 1));
  control.addEventListener('input', () => {
    preview = { ...preview, palette: colors.map(input => input.value) };
    if (!preview.settings.fps || paused || reduced.matches) refresh();
  });
  $('palette').append(control);
  return control;
});

for (const name of [...new Set(scenes.map(scene => scene.category))].sort()) {
  $('category').add(new Option(name, name));
}
for (const name of [...new Set(scenes.map(scene => scene.renderer))].filter(Boolean).sort()) {
  $('renderer').add(new Option(name, name));
}
$('search').addEventListener('input', drawGallery);
const filters = ['category', 'appearance', 'renderer', 'theme-sort'];
for (const id of filters) $(id).addEventListener('change', drawGallery);
$('clear-filters').addEventListener('click', () => {
  $('search').value = '';
  for (const id of filters) $(id).value = '';
  drawGallery();
  $('search').focus();
});
$('effect-preset').addEventListener('change', () => {
  const effects = looks[$('effect-preset').value];
  if (!effects) return;
  preview = { ...preview, settings: { ...preview.settings, ...effects } };
  for (const [key, value] of Object.entries(effects)) {
    const { control, value: output } = controls.get(key);
    output.textContent = control.value = String(value);
  }
  applyCanvasEffects();
});
for (const button of document.querySelectorAll('[data-view]')) {
  button.addEventListener('click', () => {
    view = button.dataset.view;
    for (const item of document.querySelectorAll('[data-view]')) item.setAttribute('aria-pressed', String(item === button));
    drawGallery();
  });
}
$('theme-name').addEventListener('input', () => {
  preview = { ...preview, name: $('theme-name').value.trim() || catalog.get(preview.scene).name };
  if (visible) $('scene-name').textContent = preview.name;
});
$('fps').addEventListener('change', () => {
  preview = { ...preview, settings: { ...preview.settings, fps: Number($('fps').value) } };
  refresh();
});
$('reset-palette').addEventListener('click', () => {
  preview = { ...preview, palette: null };
  syncPreview();
});
$('apply').addEventListener('click', () => {
  try {
    state.active = validateTheme(preview, allowed);
    state.disabled = false;
    state.recent = [preview.scene, ...state.recent.filter(id => id !== preview.scene)].slice(0, 10);
    saveStatus('Applied in Aurora: ' + state.active.name + '. Codex is unchanged.');
    if (view === 'recent') drawGallery();
  } catch { announce('This customization could not be applied. Check the name and settings.'); }
});
$('pause').addEventListener('click', () => {
  paused = !paused;
  syncPreview();
  scheduleRotation();
});
$('random').addEventListener('click', randomTheme);
$('shuffle').addEventListener('click', () => {
  const on = $('shuffle').ariaPressed !== 'true';
  $('shuffle').ariaPressed = String(on);
  announce(on ? 'Shuffle enabled: preview changes every 20 seconds during motion.' : 'Shuffle stopped.');
  scheduleRotation();
});
$('disable').addEventListener('click', () => {
  state.disabled = true;
  visible = false;
  $('shuffle').ariaPressed = 'false';
  scheduleRotation();
  syncPreview();
  updateSelection();
  saveStatus('Aurora’s background is disabled.');
});
$('restore').addEventListener('click', () => {
  state.active = first(); state.disabled = false;
  paused = false;
  $('shuffle').ariaPressed = 'false';
  scheduleRotation();
  choose(state.active);
  saveStatus('Default appearance restored. Favorites and history were kept.');
});
$('import').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async () => {
  const file = $('file').files?.[0];
  $('file').value = '';
  if (!file) return;
  try {
    if (file.size > MAX_FILE_BYTES) throw new Error('File size limit');
    const theme = parseTheme(await file.text(), allowed);
    choose(theme, 'Imported into preview. Apply in Aurora to keep it.');
  } catch { announce('Import rejected. Choose a valid Aurora v1 theme JSON under 16 KiB.'); }
});
$('export').addEventListener('click', () => {
  try {
    const theme = validateTheme(preview, allowed);
    const url = URL.createObjectURL(new Blob([JSON.stringify(theme, null, 2) + '\n'], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aurora-' + theme.scene + '.json';
    document.body.append(link);
    link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce('Exported the current Aurora preview as JSON.');
  } catch { announce('This theme could not be exported. Check the name and settings.'); }
});
$('export-cli').addEventListener('click', () => {
  try {
    const theme = validateTheme(preview, allowed);
    const content = cliThemeXml(theme.name, theme.palette ?? catalog.get(theme.scene).palette);
    const url = URL.createObjectURL(new Blob([content], { type: 'application/xml' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aurora-' + theme.scene + '.tmTheme';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce('Exported a static CLI syntax theme. It does not contain animation.');
  } catch { announce('The static CLI theme could not be exported.'); }
});
$('desktop-colors').addEventListener('click', async () => {
  const colors = (preview.palette ?? catalog.get(preview.scene).palette).join(' ');
  try {
    await navigator.clipboard.writeText(colors);
    announce('Copied four hex colors for manual use: ' + colors);
  } catch { announce('Palette: ' + colors + '. Select these values to copy them manually.'); }
});
document.addEventListener('visibilitychange', () => { refresh(); scheduleRotation(); });
reduced.addEventListener('change', () => { syncPreview(); scheduleRotation(); });
new ResizeObserver(resize).observe($('stage'));
drawGallery();
syncPreview();
if (!ctx) announce('This browser does not support Canvas 2D. Try a modern desktop or mobile browser.');
