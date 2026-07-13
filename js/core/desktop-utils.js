/**
 * Bos Desktop shell utilities.
 * Pure functions are exposed to both the browser and Node's test runner.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.BosDesktopUtils = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function normalizeQuery(value) {
    return String(value == null ? '' : value)
      .trim()
      .toLocaleLowerCase()
      .replace(/[\s_-]+/g, '');
  }

  function scoreField(field, query) {
    if (!field || !query) return 0;
    if (field === query) return 120;
    if (field.indexOf(query) === 0) return 90;
    if (field.indexOf(query) !== -1) return 60;
    return 0;
  }

  function rankApps(apps, query, preferredIds) {
    var normalized = normalizeQuery(query);
    var preferred = Array.isArray(preferredIds) ? preferredIds : [];
    var preferredOrder = new Map(preferred.map(function (id, index) {
      return [id, index];
    }));

    var entries = Object.keys(apps || {}).map(function (id, index) {
      var app = apps[id] || {};
      var fields = [id, app.name].concat(app.keywords || []).map(normalizeQuery);
      var score = normalized
        ? fields.reduce(function (best, field) {
            return Math.max(best, scoreField(field, normalized));
          }, 0)
        : 1;

      return Object.assign({ id: id, score: score, originalIndex: index }, app);
    });

    return entries
      .filter(function (entry) { return entry.score > 0; })
      .sort(function (a, b) {
        if (!normalized) {
          var aPreferred = preferredOrder.has(a.id) ? preferredOrder.get(a.id) : Infinity;
          var bPreferred = preferredOrder.has(b.id) ? preferredOrder.get(b.id) : Infinity;
          if (aPreferred !== bPreferred) return aPreferred - bPreferred;
        }
        return b.score - a.score || a.originalIndex - b.originalIndex;
      });
  }

  function resolveCommand(input, apps) {
    var query = String(input == null ? '' : input)
      .trim()
      .replace(/^(?:open|launch|打开|启动)\s*/i, '');
    var match = rankApps(apps, query)[0];
    if (!match) return { type: 'none', appId: null };
    return { type: 'app', appId: match.id };
  }

  function parseStoredArray(raw, fallback, predicate) {
    var safeFallback = Array.isArray(fallback) ? fallback.slice() : [];
    if (typeof raw !== 'string' || !raw) return safeFallback;
    try {
      var value = JSON.parse(raw);
      if (!Array.isArray(value)) return safeFallback;
      return typeof predicate === 'function' ? value.filter(predicate) : value;
    } catch (error) {
      return safeFallback;
    }
  }

  function parseStoredObject(raw, fallback) {
    var safeFallback = fallback && typeof fallback === 'object' && !Array.isArray(fallback)
      ? Object.assign({}, fallback)
      : {};
    if (typeof raw !== 'string' || !raw) return safeFallback;
    try {
      var value = JSON.parse(raw);
      return value && typeof value === 'object' && !Array.isArray(value) ? value : safeFallback;
    } catch (error) {
      return safeFallback;
    }
  }

  function clampWindowRect(rect, viewport) {
    var titlebarWidth = 120;
    var titlebarHeight = 48;
    var width = Math.max(0, Number(rect && rect.width) || 0);
    var height = Math.max(0, Number(rect && rect.height) || 0);
    var viewportWidth = Math.max(0, Number(viewport && viewport.width) || 0);
    var viewportHeight = Math.max(0, Number(viewport && viewport.height) || 0);
    var left = Number(rect && rect.left) || 0;
    var top = Number(rect && rect.top) || 0;

    left = Math.min(viewportWidth - titlebarWidth, Math.max(titlebarWidth - width, left));
    top = Math.min(viewportHeight - titlebarHeight, Math.max(0, top));
    return { left: left, top: top, width: width, height: height };
  }

  function hasVisibleWindows(windows) {
    return (windows || []).some(function (win) {
      return win && win.display !== 'none';
    });
  }

  function resolveAppSelection(results, selectedIndex, input, apps) {
    var selected = Array.isArray(results) ? results[selectedIndex] : null;
    if (selected && selected.id && apps && apps[selected.id]) return selected.id;
    var command = resolveCommand(input, apps);
    return command.type === 'app' ? command.appId : null;
  }

  function shouldOpenDesktopIconOnClick(viewportWidth) {
    return Number(viewportWidth) <= 767;
  }

  function isTodoRecord(value) {
    return Boolean(value) && typeof value === 'object' && typeof value.text === 'string' &&
      (value.done === undefined || typeof value.done === 'boolean');
  }

  function setNestedFileContent(fileSystem, pathParts, content) {
    if (!fileSystem || typeof fileSystem !== 'object' || !Array.isArray(pathParts) || !pathParts.length) return false;
    var current = fileSystem;
    for (var index = 0; index < pathParts.length; index++) {
      var key = pathParts[index];
      if (current && Object.prototype.hasOwnProperty.call(current, key)) current = current[key];
      else if (current && current.children && Object.prototype.hasOwnProperty.call(current.children, key)) current = current.children[key];
      else return false;
    }
    if (!current || current.type !== 'file') return false;
    current.content = String(content == null ? '' : content);
    return true;
  }

  return {
    normalizeQuery: normalizeQuery,
    rankApps: rankApps,
    resolveCommand: resolveCommand,
    parseStoredArray: parseStoredArray,
    parseStoredObject: parseStoredObject,
    clampWindowRect: clampWindowRect,
    hasVisibleWindows: hasVisibleWindows,
    resolveAppSelection: resolveAppSelection,
    shouldOpenDesktopIconOnClick: shouldOpenDesktopIconOnClick,
    isTodoRecord: isTodoRecord,
    setNestedFileContent: setNestedFileContent
  };
});
