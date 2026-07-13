const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeQuery,
  rankApps,
  resolveCommand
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
