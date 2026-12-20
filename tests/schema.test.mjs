import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTheme, validateTheme, defaultSettings, MAX_THEME_BYTES} from '../web/schema.mjs';
const allowed = new Set(['aurora']);
const valid = {version:1,scene:'aurora',name:'My Aurora',settings:{fps:15},palette:null};
test('round trip with bounded defaulted controls', () => {
  const theme = parseTheme(JSON.stringify(valid), allowed);
  assert.equal(theme.name, 'My Aurora'); assert.equal(theme.settings.fps, 15);
  assert.equal(theme.settings.speed, defaultSettings.speed);
  assert.deepEqual(parseTheme(JSON.stringify(theme), allowed), theme);
});
test('unsupported, malformed, and overlong data fail closed', () => {
  for (const value of [null, [], {...valid, version:2}, {...valid,scene:'unknown'},
    {...valid,name:' '}, {...valid,name:'a'.repeat(65)}, {...valid, name:'x\u202ey'},
    {...valid,settings:[]}]) assert.throws(() => validateTheme(value, allowed));
  for (const text of ['{', ' '.repeat(MAX_THEME_BYTES + 1), '中'.repeat(MAX_THEME_BYTES/2)])
    assert.throws(() => parseTheme(text, allowed));
});
test('rejects URLs, injected keys, JS renderers and out-of-range numbers', () => {
  for (const value of [
    {...valid, render:'alert(1)'},
    {...valid, settings:{__code:'alert(1)'}},
    {...valid, settings:{speed:'1'}},
    {...valid, settings:{density:99}},
    {...valid, settings:{opacity:Infinity}},
    {...valid, settings:{fps:120}},
    {...valid, palette:['url(https://x.test)','#000000','#000000','#000000']},
  ]) assert.throws(() => validateTheme(value, allowed));
  assert.throws(() => parseTheme('{"__proto__":{"admin":true},' + JSON.stringify(valid).slice(1), allowed));
  assert.equal(Object.prototype.admin, undefined);
});
test('normalizes exactly four hex colors and does not mutate theme input', () => {
  const input={...valid, palette:['#aabbcc','#000000','#abcdef','#010203']};
  assert.equal(validateTheme(input,allowed).palette[0], '#AABBCC');
  assert.equal(input.palette[0], '#aabbcc');
});

test('legacy v1 themes get transparent defaults and new effects stay bounded', () => {
  const old = validateTheme(valid, allowed);
  assert.equal(old.settings.blur, 0);
  assert.equal(old.settings.saturation, 1);
  const effects = validateTheme({...valid,settings:{blur:8,saturation:2}}, allowed).settings;
  assert.equal(effects.blur, 8);
  assert.equal(effects.saturation, 2);
  for (const settings of [{blur:-1}, {blur:9}, {saturation:2.01}, {saturation:'1'}])
    assert.throws(() => validateTheme({...valid,settings}, allowed));
});
