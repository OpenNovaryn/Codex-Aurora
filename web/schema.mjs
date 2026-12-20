// Theme data is declarative JSON; effect identifiers only select bundled renderers.
export const MAX_THEME_BYTES = 16 * 1024;
export const defaultSettings = Object.freeze({
  speed: 1, intensity: 1, opacity: 1, density: 1, glow: 1, blur: 0, saturation: 1, fps: 30,
});
const ranges = Object.freeze({
  speed: [0.25, 3], intensity: [0, 1.5], opacity: [0, 1], density: [0, 1.5], glow: [0, 1.5], blur: [0, 8], saturation: [0, 2],
});
function record(input, keys) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(input)) ||
      Object.keys(input).some(key => !keys.includes(key))) {
    throw new Error('Unexpected fields in theme data.');
  }
}
export function validateTheme(input, allowed) {
  record(input, ['version', 'scene', 'name', 'settings', 'palette']);
  if (input.version !== 1) throw new Error('Only theme version 1 is supported.');
  if (typeof input.scene !== 'string' || !allowed.has(input.scene)) {
    throw new Error('Select a built-in animation.');
  }
  if (typeof input.name !== 'string' || input.name.trim().length < 1 ||
      input.name.trim().length > 64 ||
      /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(input.name)) {
    throw new Error('Theme name must contain 1–64 visible characters.');
  }
  record(input.settings, Object.keys(defaultSettings));
  const settings = { ...defaultSettings };
  for (const [key, [min,max]] of Object.entries(ranges)) {
    if (!Object.hasOwn(input.settings, key)) continue;
    const value = input.settings[key];
    if (!Number.isFinite(value) || value < min || value > max) {
      throw new Error('Invalid animation control.');
    }
    settings[key] = value;
  }
  if (Object.hasOwn(input.settings, 'fps')) {
    if (![0, 15, 30, 60].includes(input.settings.fps)) throw new Error('Invalid FPS cap.');
    settings.fps = input.settings.fps;
  }
  let palette = null;
  if (input.palette !== null) {
    if (!Array.isArray(input.palette) || input.palette.length !== 4 ||
        !Array.from(input.palette).every(color => typeof color === 'string' && /^#[a-f0-9]{6}$/iu.test(color))) {
      throw new Error('Theme palette must be four CSS hex colors or null.');
    }
    palette = input.palette.map(color => color.toUpperCase());
  }
  return {version: 1, scene: input.scene, name: input.name.trim(), settings, palette};
}
export function parseTheme(text, allowed) {
  if (typeof text !== 'string' || text.length > MAX_THEME_BYTES ||
      new TextEncoder().encode(text).length > MAX_THEME_BYTES) {
    throw new Error('Theme JSON exceeds 16 KiB.');
  }
  let input;
  try { input = JSON.parse(text); } catch { throw new Error('Invalid theme JSON.'); }
  return validateTheme(input, allowed);
}
