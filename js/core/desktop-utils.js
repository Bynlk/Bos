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

  function encodeBase64Utf8(value) {
    var bytes = new TextEncoder().encode(String(value == null ? '' : value));
    var binary = '';
    for (var index = 0; index < bytes.length; index++) binary += String.fromCharCode(bytes[index]);
    return btoa(binary);
  }

  function decodeBase64Utf8(value) {
    var binary = atob(String(value == null ? '' : value).trim());
    var bytes = new Uint8Array(binary.length);
    for (var index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }

  function randomInteger(minValue, maxValue, randomValue) {
    if (minValue === '' || maxValue === '') return null;
    var min = Number(minValue);
    var max = Number(maxValue);
    if (!Number.isFinite(min) || !Number.isFinite(max)) return null;
    min = Math.ceil(min);
    max = Math.floor(max);
    if (min > max) return null;
    var sample = randomValue === undefined ? Math.random() : Number(randomValue);
    if (!Number.isFinite(sample) || sample < 0 || sample >= 1) return null;
    return Math.floor(sample * (max - min + 1)) + min;
  }

  function normalizeTimerDuration(minutesValue, secondsValue) {
    if (minutesValue === '' || secondsValue === '') return null;
    var minutes = Number(minutesValue);
    var seconds = Number(secondsValue);
    if (!Number.isInteger(minutes) || !Number.isInteger(seconds)) return null;
    if (minutes < 0 || minutes > 99 || seconds < 0 || seconds > 59) return null;
    var total = minutes * 60 + seconds;
    return total > 0 ? total : null;
  }

  function escapeMarkup(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function renderSafeMarkdown(value) {
    var text = escapeMarkup(value);
    text = text.replace(/^# (.+)$/gm, '<h1>$1</h1>');
    text = text.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
    text = text.replace(/^- (.+)$/gm, '<li>$1</li>');
    return text.replace(/\n/g, '<br>');
  }

  function getFileSystemDirectory(fileSystem, pathParts) {
    if (!fileSystem || typeof fileSystem !== 'object' || !Array.isArray(pathParts) || pathParts[0] !== 'root') return null;
    var directory = fileSystem.root;
    if (!directory || typeof directory !== 'object' || Array.isArray(directory)) return null;
    for (var index = 1; index < pathParts.length; index++) {
      var node = directory[pathParts[index]];
      if (!node || node.type !== 'folder' || !node.children || typeof node.children !== 'object' || Array.isArray(node.children)) return null;
      directory = node.children;
    }
    return directory;
  }

  function isValidEntryName(value) {
    var name = String(value == null ? '' : value).trim();
    return Boolean(name) && name !== '.' && name !== '..' && !/[\\/\0]/.test(name);
  }

  function createFileSystemEntry(directory, name, entry) {
    if (!directory || typeof directory !== 'object' || !isValidEntryName(name)) return false;
    var normalized = String(name).trim();
    if (Object.prototype.hasOwnProperty.call(directory, normalized)) return false;
    directory[normalized] = entry;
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
    setNestedFileContent: setNestedFileContent,
    encodeBase64Utf8: encodeBase64Utf8,
    decodeBase64Utf8: decodeBase64Utf8,
    randomInteger: randomInteger,
    normalizeTimerDuration: normalizeTimerDuration,
    renderSafeMarkdown: renderSafeMarkdown,
    getFileSystemDirectory: getFileSystemDirectory,
    isValidEntryName: isValidEntryName,
    createFileSystemEntry: createFileSystemEntry
  };
});
