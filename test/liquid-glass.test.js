const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const liquid = require('../js/core/liquid-glass.js');

test('smoothStep clamps and eases without overshooting', () => {
  assert.equal(liquid.smoothStep(0, 1, -1), 0);
  assert.equal(liquid.smoothStep(0, 1, 2), 1);
  assert.equal(liquid.smoothStep(0, 1, 0.5), 0.5);
});

test('rounded rectangle distance is negative inside and positive outside', () => {
  assert.ok(liquid.roundedRectSDF(0, 0, 0.5, 0.5, 0.2) < 0);
  assert.ok(liquid.roundedRectSDF(0.7, 0.7, 0.5, 0.5, 0.2) > 0);
});

test('displacement map keeps the center neutral and bends the rim', () => {
  const map = liquid.createDisplacementMap(81, 49, liquid.profiles.panel);
  const center = ((24 * 81) + 40) * 4;
  const rim = ((24 * 81) + 2) * 4;

  assert.equal(map.width, 81);
  assert.equal(map.height, 49);
  assert.ok(Math.abs(map.data[center] - 128) <= 2);
  assert.ok(Math.abs(map.data[center + 1] - 128) <= 2);
  assert.ok(Math.abs(map.data[rim] - 128) >= 24);
  assert.equal(map.data[rim + 3], 255);
  assert.ok(map.data.every((value) => value >= 0 && value <= 255));
});

test('profiles expose stronger capsule refraction than panel and chrome', () => {
  assert.deepEqual(Object.keys(liquid.profiles), ['capsule', 'panel', 'chrome']);
  assert.ok(liquid.profiles.capsule.scale > liquid.profiles.panel.scale);
  assert.ok(liquid.profiles.panel.scale > liquid.profiles.chrome.scale);
  assert.ok(liquid.profiles.capsule.aberration > 0);
});

test('SVG backdrop refraction is enabled only for compatible Chromium engines', () => {
  const css = { supports: () => true };
  assert.equal(liquid.supportsRefraction({ CSS: css, navigator: { userAgent: 'Mozilla/5.0 Chrome/126 Safari/537.36' } }), true);
  assert.equal(liquid.supportsRefraction({ CSS: css, navigator: { userAgent: 'Mozilla/5.0 Version/18.0 Safari/605.1.15' } }), false);
  assert.equal(liquid.supportsRefraction({ CSS: css, navigator: { userAgent: 'Mozilla/5.0 Firefox/127.0' } }), false);
});

test('reduced-motion and coarse pointers skip displacement-map setup', () => {
  function runtime(activeQuery) {
    return {
      CSS: { supports: () => true },
      navigator: { userAgent: 'Mozilla/5.0 Chrome/126 Safari/537.36' },
      matchMedia: (query) => ({ matches: query === activeQuery })
    };
  }
  assert.equal(liquid.shouldEnableRefraction(runtime('')), true);
  assert.equal(liquid.shouldEnableRefraction(runtime('(prefers-reduced-motion: reduce)')), false);
  assert.equal(liquid.shouldEnableRefraction(runtime('(pointer: coarse)')), false);
});

test('priority shell surfaces opt into explicit liquid profiles', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert.match(html, /id="menu-bar"[^>]*data-liquid="chrome"/);
  assert.match(html, /id="taskbar"[^>]*data-liquid="capsule"/);
  assert.match(html, /id="start-menu"[^>]*data-liquid="panel"/);
  assert.match(html, /class="spotlight-panel[^\"]*"[^>]*data-liquid="panel"/);
  assert.match(html, /id="notification-center"[^>]*data-liquid="panel"/);
  assert.match(html, /id="context-menu"[^>]*data-liquid="panel"/);
  assert.ok(html.indexOf('js/core/liquid-glass.js') < html.indexOf('js/core/ui.js'));
});
