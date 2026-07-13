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

  return {
    normalizeQuery: normalizeQuery,
    rankApps: rankApps,
    resolveCommand: resolveCommand
  };
});
