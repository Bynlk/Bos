/**
 * Bos refractive material engine.
 * SVG displacement approach informed by Shu Ding's MIT-licensed liquid-glass
 * reference (https://github.com/shuding/liquid-glass). Bos' profiles,
 * interaction model, filters and styling are original to this project.
 */
(function(root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BosLiquidGlass = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';

  var profiles = {
    capsule: { scale: 44, aberration: 3.2, edgeBand: 0.24, warp: 0.94, radius: 0.46, mapWidth: 180, mapHeight: 72 },
    panel: { scale: 30, aberration: 2.2, edgeBand: 0.16, warp: 0.82, radius: 0.22, mapWidth: 160, mapHeight: 112 },
    chrome: { scale: 15, aberration: 1.2, edgeBand: 0.11, warp: 0.68, radius: 0.12, mapWidth: 180, mapHeight: 54 }
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function smoothStep(edge0, edge1, value) {
    if (edge0 === edge1) return value < edge0 ? 0 : 1;
    var amount = clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return amount * amount * (3 - 2 * amount);
  }

  function roundedRectSDF(x, y, halfWidth, halfHeight, radius) {
    var qx = Math.abs(x) - halfWidth + radius;
    var qy = Math.abs(y) - halfHeight + radius;
    return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - radius;
  }

  function createDisplacementMap(width, height, profile) {
    var selected = profile || profiles.panel;
    var w = Math.max(3, Math.round(width));
    var h = Math.max(3, Math.round(height));
    var data = new Uint8ClampedArray(w * h * 4);
    var halfWidth = 0.5;
    var halfHeight = 0.5;
    var radius = Math.min(selected.radius, 0.49);

    for (var y = 0; y < h; y += 1) {
      for (var x = 0; x < w; x += 1) {
        var nx = x / (w - 1) - 0.5;
        var ny = y / (h - 1) - 0.5;
        var distance = roundedRectSDF(nx, ny, halfWidth, halfHeight, radius);
        var insideDistance = Math.max(0, -distance);
        var edge = distance <= 0.002 ? 1 - smoothStep(0, selected.edgeBand, insideDistance) : 0;
        var length = Math.hypot(nx, ny) || 1;
        var directionX = nx / length;
        var directionY = ny / length;
        var ripple = Math.sin((nx * 2.7 + ny * 3.9) * Math.PI) * edge * 0.055;
        var displacementX = clamp(0.5 + (directionX * selected.warp + ripple) * edge * 0.5, 0, 1);
        var displacementY = clamp(0.5 + (directionY * selected.warp - ripple) * edge * 0.5, 0, 1);
        var index = (y * w + x) * 4;
        data[index] = Math.round(displacementX * 255);
        data[index + 1] = Math.round(displacementY * 255);
        data[index + 2] = Math.round(edge * 255);
        data[index + 3] = 255;
      }
    }

    return { width: w, height: h, data: data };
  }

  function mapToDataUrl(map, doc) {
    var canvas = doc.createElement('canvas');
    canvas.width = map.width;
    canvas.height = map.height;
    var context = canvas.getContext('2d');
    if (!context) return '';
    var pixels = context.createImageData(map.width, map.height);
    pixels.data.set(map.data);
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL('image/png');
  }

  function colorMatrix(channel) {
    if (channel === 'red') return '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0';
    if (channel === 'green') return '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0';
    return '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0';
  }

  function createSvgNode(doc, name, attributes) {
    var node = doc.createElementNS('http://www.w3.org/2000/svg', name);
    Object.keys(attributes || {}).forEach(function(key) { node.setAttribute(key, String(attributes[key])); });
    return node;
  }

  function createFilter(doc, defs, name, profile) {
    var filter = createSvgNode(doc, 'filter', {
      id: 'bos-liquid-' + name,
      x: '-8%', y: '-8%', width: '116%', height: '116%',
      'color-interpolation-filters': 'sRGB'
    });
    var image = createSvgNode(doc, 'feImage', {
      x: '0', y: '0', width: '100%', height: '100%',
      preserveAspectRatio: 'none', result: 'LIQUID_MAP'
    });
    var map = createDisplacementMap(profile.mapWidth, profile.mapHeight, profile);
    image.setAttribute('href', mapToDataUrl(map, doc));
    filter.appendChild(image);

    [
      { name: 'RED', scale: profile.scale + profile.aberration, channel: 'red' },
      { name: 'GREEN', scale: profile.scale, channel: 'green' },
      { name: 'BLUE', scale: profile.scale - profile.aberration, channel: 'blue' }
    ].forEach(function(layer) {
      filter.appendChild(createSvgNode(doc, 'feDisplacementMap', {
        in: 'SourceGraphic', in2: 'LIQUID_MAP', scale: layer.scale,
        xChannelSelector: 'R', yChannelSelector: 'G', result: layer.name + '_WARP'
      }));
      filter.appendChild(createSvgNode(doc, 'feColorMatrix', {
        in: layer.name + '_WARP', type: 'matrix', values: colorMatrix(layer.channel), result: layer.name
      }));
    });

    filter.appendChild(createSvgNode(doc, 'feBlend', { in: 'GREEN', in2: 'BLUE', mode: 'screen', result: 'GB' }));
    filter.appendChild(createSvgNode(doc, 'feBlend', { in: 'RED', in2: 'GB', mode: 'screen', result: 'RGB' }));
    filter.appendChild(createSvgNode(doc, 'feGaussianBlur', { in: 'RGB', stdDeviation: name === 'chrome' ? '0.08' : '0.16' }));
    defs.appendChild(filter);
  }

  function installFilters(doc) {
    if (!doc || doc.getElementById('bos-liquid-filter-defs')) return;
    var svg = createSvgNode(doc, 'svg', { id: 'bos-liquid-filter-defs', width: '0', height: '0', 'aria-hidden': 'true' });
    svg.style.cssText = 'position:fixed;inline-size:0;block-size:0;overflow:hidden;pointer-events:none';
    var defs = createSvgNode(doc, 'defs');
    Object.keys(profiles).forEach(function(name) { createFilter(doc, defs, name, profiles[name]); });
    svg.appendChild(defs);
    doc.body.appendChild(svg);
  }

  function supportsRefraction(win) {
    if (!win || !win.CSS || typeof win.CSS.supports !== 'function') return false;
    var ua = win.navigator && win.navigator.userAgent ? win.navigator.userAgent : '';
    if (!/(?:Chrome|Chromium|CriOS|Edg|OPR)\//i.test(ua) || /Firefox\//i.test(ua)) return false;
    return win.CSS.supports('backdrop-filter', 'url("#bos-liquid-panel")') ||
      win.CSS.supports('-webkit-backdrop-filter', 'url("#bos-liquid-panel")');
  }

  function shouldEnableRefraction(win) {
    if (!supportsRefraction(win)) return false;
    if (!win.matchMedia) return true;
    return !win.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !win.matchMedia('(pointer: coarse)').matches;
  }

  var enhanced = typeof WeakSet === 'function' ? new WeakSet() : null;

  function enhanceSurface(surface, win) {
    if (!surface || (enhanced && enhanced.has(surface))) return;
    if (enhanced) enhanced.add(surface);
    surface.classList.add('liquid-glass');
    surface.style.setProperty('--glass-x', '50%');
    surface.style.setProperty('--glass-y', '18%');

    var reduceMotion = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarsePointer = win.matchMedia && win.matchMedia('(pointer: coarse)').matches;
    var frame = 0;
    var pointer = { x: 0, y: 0 };

    function renderPointer() {
      frame = 0;
      var rect = surface.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var localX = clamp((pointer.x - rect.left) / rect.width, 0, 1);
      var localY = clamp((pointer.y - rect.top) / rect.height, 0, 1);
      surface.style.setProperty('--glass-x', (localX * 100).toFixed(1) + '%');
      surface.style.setProperty('--glass-y', (localY * 100).toFixed(1) + '%');
      surface.style.setProperty('--glass-shift-x', ((localX - 0.5) * 7).toFixed(2) + 'px');
      surface.style.setProperty('--glass-shift-y', ((localY - 0.5) * 5).toFixed(2) + 'px');
    }

    if (!reduceMotion && !coarsePointer) {
      surface.addEventListener('pointermove', function(event) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        if (!frame) frame = win.requestAnimationFrame(renderPointer);
      }, { passive: true });
    }

    surface.addEventListener('pointerdown', function() { surface.classList.add('is-glass-pressed'); }, { passive: true });
  }

  function enhance(root, win) {
    var scope = root || (win && win.document);
    if (!scope || !win) return;
    var surfaces = [];
    if (scope.matches && scope.matches('[data-liquid]')) surfaces.push(scope);
    if (scope.querySelectorAll) surfaces = surfaces.concat(Array.from(scope.querySelectorAll('[data-liquid]')));
    surfaces.forEach(function(surface) { enhanceSurface(surface, win); });
  }

  var initialized = false;
  function init(win) {
    var target = win || (typeof window !== 'undefined' ? window : null);
    if (!target || !target.document) return false;
    if (!initialized) {
      var refractionEnabled = shouldEnableRefraction(target);
      if (refractionEnabled) installFilters(target.document);
      target.document.documentElement.classList.toggle('liquid-refraction-supported', refractionEnabled);
      target.document.documentElement.classList.toggle('liquid-refraction-fallback', !refractionEnabled);
      target.document.addEventListener('pointerup', function() {
        target.document.querySelectorAll('.is-glass-pressed').forEach(function(surface) {
          surface.classList.remove('is-glass-pressed');
        });
      }, { passive: true });
      target.document.addEventListener('pointercancel', function() {
        target.document.querySelectorAll('.is-glass-pressed').forEach(function(surface) {
          surface.classList.remove('is-glass-pressed');
        });
      }, { passive: true });
      initialized = true;
    }
    enhance(target.document, target);
    return true;
  }

  return {
    profiles: profiles,
    smoothStep: smoothStep,
    roundedRectSDF: roundedRectSDF,
    createDisplacementMap: createDisplacementMap,
    supportsRefraction: supportsRefraction,
    shouldEnableRefraction: shouldEnableRefraction,
    enhance: enhance,
    init: init
  };
});
