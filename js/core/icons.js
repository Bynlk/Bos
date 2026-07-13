/** Unified, dependency-free SVG symbols for Bos shell surfaces. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.BosIcons = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var appPaths = {
    'my-computer': '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M10 16v4m4-4v4"/>',
    browser: '<circle cx="12" cy="12" r="9"/><path d="M3.5 10h17M8 4.2c2.1 2.3 2.1 13.3 0 15.6M16 4.2c-2.1 2.3-2.1 13.3 0 15.6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19 13.5v-3l-2-.6-.7-1.7 1-1.8-2.1-2.1-1.8 1-1.7-.7L11 2H8l-.6 2.1-1.7.7-1.8-1-2.1 2.1 1 1.8-.7 1.7L0 10v3l2.1.6.7 1.7-1 1.8 2.1 2.1 1.8-1 1.7.7L8 21h3l.6-2.1 1.7-.7 1.8 1 2.1-2.1-1-1.8.7-1.7z" transform="translate(1) scale(.92)"/>',
    calculator: '<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M7 6.5h10M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h4M16 19h.01"/>',
    sticky: '<path d="M5 3h14a2 2 0 0 1 2 2v10l-6 6H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M15 21v-4a2 2 0 0 1 2-2h4M7 8h10M7 12h7"/>',
    terminal: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="m7 9 3 3-3 3m5 0h5"/>',
    weather: '<path d="M8 17.5h9a4 4 0 0 0 .2-8 6 6 0 0 0-11.5 1.2A3.5 3.5 0 0 0 8 17.5z"/><path d="M5 5 3.5 3.5M9 3V1M3 9H1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M8 2h8"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M7 2v4M17 2v4M3 9h18M7 13h2m3 0h2m3 0h1M7 17h2m3 0h2"/>',
    notepad: '<path d="M6 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 8h8M8 12h8M8 16h5M4 6H2m2 5H2m2 5H2"/>',
    monitor: '<path d="M4 19V9m5 10V5m6 14v-7m5 7V3"/><path d="M2 21h20"/>',
    screenshot: '<path d="M5 7h3l1.5-2h5L16 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><circle cx="12" cy="13.5" r="3.5"/>',
    todo: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7 12 3 3 7-7"/>',
    colorpicker: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2.2-.8 2.2-1.8 0-.8-.4-1.3-.4-2 0-1 .8-1.8 1.8-1.8H18a3 3 0 0 0 3-3C21 7.2 17 3 12 3z"/><circle cx="7.5" cy="10" r="1"/><circle cx="10" cy="6.8" r="1"/><circle cx="14" cy="6.8" r="1"/><circle cx="17" cy="10" r="1"/>',
    base64: '<path d="M4 6h6M7 3v6M14 5h5l-5 7h5M5 15h4a2 2 0 0 1 0 4H5v-7h3a2 2 0 0 1 0 4H5M14 18h6M18 14v8"/>',
    json: '<path d="M9 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h2M15 3h2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-2"/>',
    regex: '<path d="M4 17 17 4M5 5h.01M19 19h.01M15 15l5 5m0-5-5 5"/>',
    markdown: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M6 15V9l3 3 3-3v6m3-3 2 2 2-2m-2 2V8"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 13V9m-3-7h6m-3 3V2m6 5 2-2"/>',
    random: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="8" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="8" cy="16" r="1"/><circle cx="16" cy="16" r="1"/>',
    flip: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="M9 9h6M12 9v6m-2 0h4"/>'
  };

  var systemPaths = {
    search: '<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/>',
    network: '<path d="M4 10a11 11 0 0 1 16 0M7 13a7 7 0 0 1 10 0m-7 3a3 3 0 0 1 4 0"/><circle cx="12" cy="19" r="1"/>',
    volume: '<path d="M4 10v4h4l5 4V6l-5 4H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>',
    focus: '<path d="M19 15.5A8 8 0 0 1 8.5 5 8 8 0 1 0 19 15.5z"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5M18.5 9A7 7 0 0 0 6 6.5L4 9m2 6a7 7 0 0 0 12-1l2-2"/>',
    fallback: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'
  };

  function svg(kind, path) {
    return '<svg class="' + kind + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
  }

  function appIconSvg(id) {
    return svg('app-symbol', appPaths[id] || systemPaths.fallback);
  }

  function systemIconSvg(name) {
    return svg('system-symbol', systemPaths[name] || systemPaths.fallback);
  }

  return {
    APP_ICON_IDS: Object.keys(appPaths),
    appIconSvg: appIconSvg,
    systemIconSvg: systemIconSvg
  };
});
