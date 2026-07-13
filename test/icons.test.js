const test = require('node:test');
const assert = require('node:assert/strict');

const { APP_ICON_IDS, appIconSvg, systemIconSvg } = require('../js/core/icons.js');

const expectedAppIds = [
  'my-computer', 'browser', 'settings', 'calculator', 'sticky', 'terminal',
  'weather', 'clock', 'calendar', 'notepad', 'monitor', 'screenshot', 'todo',
  'colorpicker', 'base64', 'json', 'regex', 'markdown', 'timer', 'random', 'flip'
];

test('every application has a unified SVG icon', () => {
  assert.deepEqual(APP_ICON_IDS.slice().sort(), expectedAppIds.slice().sort());
  for (const id of expectedAppIds) {
    const icon = appIconSvg(id);
    assert.match(icon, /^<svg/);
    assert.match(icon, /viewBox="0 0 24 24"/);
    assert.match(icon, /class="app-symbol"/);
    assert.doesNotMatch(icon, /[\u{1F300}-\u{1FAFF}]/u);
  }
});

test('system icons use the same SVG contract and fall back safely', () => {
  ['search', 'network', 'volume', 'refresh', 'info'].forEach((name) => {
    assert.match(systemIconSvg(name), /class="system-symbol"/);
  });
  assert.match(systemIconSvg('unknown'), /class="system-symbol"/);
});
