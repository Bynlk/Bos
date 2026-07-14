const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const toolsSource = fs.readFileSync(path.join(__dirname, '../js/apps/tools.js'), 'utf8');
const settingsSource = fs.readFileSync(path.join(__dirname, '../js/apps/settings.js'), 'utf8');
const windowSource = fs.readFileSync(path.join(__dirname, '../js/core/window.js'), 'utf8');

test('applications use in-app feedback instead of blocking browser dialogs', () => {
  assert.doesNotMatch(toolsSource, /\b(?:prompt|confirm|alert)\s*\(/);
  assert.doesNotMatch(settingsSource, /\b(?:prompt|confirm|alert)\s*\(/);
});

test('interval-driven applications register cleanup and windows run it on close', () => {
  assert.match(toolsSource, /registerWindowCleanup\(container/);
  assert.match(windowSource, /runWindowCleanup\(win\)/);
});

test('terminal version strings stay aligned with Bos 2.1', () => {
  assert.doesNotMatch(toolsSource, /(?:Bos Terminal v1\.0|Bos v1\.0|OS: Bos 1\.0|Bos Terminal v2\.0|Bos v2\.0|OS: Bos 2\.0)/);
  assert.match(toolsSource, /Bos Terminal v2\.1/);
});

test('file opening protects unsaved notepad content', () => {
  assert.match(toolsSource, /dataset\.dirty/);
  assert.match(toolsSource, /未保存/);
  assert.match(windowSource, /registerWindowBeforeClose/);
  assert.match(toolsSource, /保存失败/);
});

test('terminal filesystem commands reflect real state and reuse app resolution', () => {
  assert.match(toolsSource, /Object\.keys\(Bos\.fileSystem\.root\)/);
  assert.match(toolsSource, /resolveCommand\(args, Bos\.apps\)/);
});

test('Markdown starter content has no leaked markup characters', () => {
  assert.doesNotMatch(toolsSource, /列表2">/);
});

test('account controls render the persisted name and avatar without attribute injection', () => {
  assert.match(settingsSource, /accountNameInput\.value = Bos\.settings\.accountName/);
  assert.match(settingsSource, /avatarSelect\.value =/);
  assert.doesNotMatch(settingsSource, /value="' \+ escapeHtml\(Bos\.settings\.accountName\)/);
});
