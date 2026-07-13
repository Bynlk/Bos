const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const settingsSource = fs.readFileSync(path.join(__dirname, '../js/apps/settings.js'), 'utf8');

test('settings navigation and accent choices use semantic buttons', () => {
  assert.match(settingsSource, /<button type="button" class="nav-item active"/);
  assert.doesNotMatch(settingsSource, /<div class="nav-item/);
  assert.match(settingsSource, /<button type="button" class="accent-dot/);
  assert.match(settingsSource, /aria-label="/);
});
