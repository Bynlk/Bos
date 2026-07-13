const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const BosDesktopUtils = require('../js/core/desktop-utils.js');

function loadState(storage) {
  const source = fs.readFileSync(path.join(__dirname, '../js/core/state.js'), 'utf8');
  const context = {
    BosDesktopUtils,
    console,
    localStorage: { getItem: (key) => storage[key] ?? null, setItem() {} },
    document: { createElement: () => ({ textContent: '', innerHTML: '' }) }
  };
  vm.createContext(context);
  vm.runInContext(source + '\n;globalThis.__bos = Bos; globalThis.__loadSettings = loadSettings;', context);
  context.__loadSettings();
  return context.__bos;
}

test('settings recovery survives valid JSON with invalid schemas', () => {
  const bos = loadState({
    'bos-settings': '["not-an-object"]',
    'bos-sticky-notes': '{"not":"an-array"}'
  });
  assert.equal(bos.settings.theme, 'light');
  assert.equal(bos.settings.volume, 70);
  assert.deepEqual(Array.from(bos.stickyNotes), ['']);
});

test('settings recovery accepts known typed values and clamps ranges', () => {
  const bos = loadState({
    'bos-settings': JSON.stringify({ theme: 'dark', volume: 900, fontSize: 4, unexpected: true }),
    'bos-sticky-notes': JSON.stringify(['one', 2, 'two'])
  });
  assert.equal(bos.settings.theme, 'dark');
  assert.equal(bos.settings.volume, 100);
  assert.equal(bos.settings.fontSize, 12);
  assert.deepEqual(Array.from(bos.stickyNotes), ['one', 'two']);
});

test('all user-facing settings survive a reload', () => {
  const bos = loadState({
    'bos-settings': JSON.stringify({
      accentColor: '#8b5cf6', avatar: 'B', showLockScreen: false, autoUnlock: true
    })
  });
  assert.equal(bos.settings.accentColor, '#8b5cf6');
  assert.equal(bos.settings.avatar, 'B');
  assert.equal(bos.settings.showLockScreen, false);
  assert.equal(bos.settings.autoUnlock, true);
});
