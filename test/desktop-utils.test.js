const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeQuery,
  rankApps,
  resolveCommand,
  parseStoredArray,
  parseStoredObject,
  clampWindowRect,
  hasVisibleWindows,
  resolveAppSelection,
  shouldOpenDesktopIconOnClick,
  isTodoRecord,
  setNestedFileContent
} = require('../js/core/desktop-utils.js');

const apps = {
  terminal: { name: '终端', keywords: ['terminal', 'shell', '命令'] },
  calculator: { name: '计算器', keywords: ['calculator', 'calc', '数学'] },
  weather: { name: '天气', keywords: ['weather', 'forecast', '上海'] },
  json: { name: 'JSON', keywords: ['formatter', '格式化', 'developer'] }
};

test('normalizeQuery trims, lowercases, and removes separators', () => {
  assert.equal(normalizeQuery('  JSON  工具_箱  '), 'json工具箱');
});

test('rankApps puts exact and prefix matches ahead of keyword matches', () => {
  assert.deepEqual(
    rankApps(apps, 'json').map((app) => app.id),
    ['json']
  );

  assert.deepEqual(
    rankApps(apps, 'cal').map((app) => app.id),
    ['calculator']
  );

  assert.deepEqual(
    rankApps(apps, '上海').map((app) => app.id),
    ['weather']
  );
});

test('rankApps returns preferred apps first for an empty query', () => {
  assert.deepEqual(
    rankApps(apps, '', ['weather', 'terminal']).map((app) => app.id),
    ['weather', 'terminal', 'calculator', 'json']
  );
});

test('resolveCommand understands Chinese and English open commands', () => {
  assert.equal(resolveCommand('打开 计算器', apps).appId, 'calculator');
  assert.equal(resolveCommand('open terminal', apps).appId, 'terminal');
  assert.equal(resolveCommand('天气', apps).appId, 'weather');
});

test('resolveCommand returns a no-match result without throwing', () => {
  assert.deepEqual(resolveCommand('不存在的应用', apps), {
    type: 'none',
    appId: null
  });
});

test('parseStoredArray rejects valid JSON with the wrong type', () => {
  assert.deepEqual(parseStoredArray('{"bad":true}', ['fallback']), ['fallback']);
  assert.deepEqual(parseStoredArray('["todo","missing"]', [], (id) => id === 'todo'), ['todo']);
});

test('parseStoredObject rejects arrays and primitives', () => {
  assert.deepEqual(parseStoredObject('[1,2]', { safe: true }), { safe: true });
  assert.deepEqual(parseStoredObject('null', { safe: true }), { safe: true });
  assert.deepEqual(parseStoredObject('{"theme":"dark"}', {}), { theme: 'dark' });
});

test('clampWindowRect always leaves a recoverable titlebar in the viewport', () => {
  assert.deepEqual(
    clampWindowRect({ left: 1949, top: 1179, width: 660, height: 440 }, { width: 1440, height: 862 }),
    { left: 1320, top: 814, width: 660, height: 440 }
  );
  assert.deepEqual(
    clampWindowRect({ left: -900, top: -200, width: 660, height: 440 }, { width: 1440, height: 862 }),
    { left: -540, top: 0, width: 660, height: 440 }
  );
});

test('hasVisibleWindows ignores minimized windows', () => {
  assert.equal(hasVisibleWindows([{ display: 'none' }, { display: 'none' }]), false);
  assert.equal(hasVisibleWindows([{ display: 'none' }, { display: 'flex' }]), true);
});

test('resolveAppSelection honors keyboard selection before command fallback', () => {
  const results = [{ id: 'terminal' }, { id: 'json' }];
  assert.equal(resolveAppSelection(results, 1, '开发', apps), 'json');
  assert.equal(resolveAppSelection([], 0, '打开 计算器', apps), 'calculator');
  assert.equal(resolveAppSelection([], 0, '不存在', apps), null);
});

test('mobile desktop icons open on a single click while desktop keeps double-click semantics', () => {
  assert.equal(shouldOpenDesktopIconOnClick(390), true);
  assert.equal(shouldOpenDesktopIconOnClick(767), true);
  assert.equal(shouldOpenDesktopIconOnClick(768), false);
  assert.equal(shouldOpenDesktopIconOnClick(1440), false);
});

test('isTodoRecord rejects corrupt todo elements', () => {
  assert.equal(isTodoRecord({ text: 'Ship it', done: false }), true);
  assert.equal(isTodoRecord({ text: 'Ship it' }), true);
  assert.equal(isTodoRecord(null), false);
  assert.equal(isTodoRecord(5), false);
  assert.equal(isTodoRecord({ text: 5, done: false }), false);
});

test('setNestedFileContent updates a file without breaking the tree', () => {
  const fs = { root: { docs: { type: 'folder', children: { 'a.md': { type: 'file', content: 'old' } } } } };
  assert.equal(setNestedFileContent(fs, ['root', 'docs', 'a.md'], 'new'), true);
  assert.equal(fs.root.docs.children['a.md'].content, 'new');
  assert.equal(setNestedFileContent(fs, ['root', 'missing.md'], 'x'), false);
});
