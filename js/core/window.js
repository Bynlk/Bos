/**
 * Bos Desktop OS - Window Management
 * 窗口创建、拖动、调整大小、最大化、最小化、关闭
 */

function showBosDialog(container, options) {
  if (!container) return null;
  var config = options || {};
  var existing = container.querySelector('.bos-app-dialog-backdrop');
  if (existing) existing.remove();

  var backdrop = document.createElement('div');
  backdrop.className = 'bos-app-dialog-backdrop';
  var dialog = document.createElement('form');
  dialog.className = 'bos-app-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', config.title || '确认操作');

  var title = document.createElement('h3');
  title.textContent = config.title || '确认操作';
  dialog.appendChild(title);
  if (config.message) {
    var message = document.createElement('p');
    message.textContent = config.message;
    dialog.appendChild(message);
  }

  var input = null;
  if (config.input) {
    input = document.createElement('input');
    input.className = 'bos-app-dialog-input';
    input.type = 'text';
    input.value = config.value || '';
    input.placeholder = config.placeholder || '';
    input.setAttribute('aria-label', config.inputLabel || config.title || '输入');
    dialog.appendChild(input);
  }

  var status = document.createElement('div');
  status.className = 'bos-app-dialog-status';
  status.setAttribute('role', 'status');
  dialog.appendChild(status);

  var actions = document.createElement('div');
  actions.className = 'bos-app-dialog-actions';
  var cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = config.cancelLabel || '取消';
  var confirm = document.createElement('button');
  confirm.type = 'submit';
  confirm.className = config.danger ? 'danger' : 'primary';
  confirm.textContent = config.confirmLabel || '确认';
  actions.appendChild(cancel);
  actions.appendChild(confirm);
  dialog.appendChild(actions);
  backdrop.appendChild(dialog);
  container.appendChild(backdrop);

  function close() { backdrop.remove(); }
  cancel.addEventListener('click', close);
  backdrop.addEventListener('mousedown', function(event) {
    if (event.target === backdrop) close();
  });
  dialog.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
  });
  dialog.addEventListener('submit', function(event) {
    event.preventDefault();
    var value = input ? input.value.trim() : true;
    var result = typeof config.onConfirm === 'function' ? config.onConfirm(value) : true;
    if (typeof result === 'string' && result) {
      status.textContent = result;
      if (input) input.focus();
      return;
    }
    if (result !== false) close();
  });
  setTimeout(function() { (input || confirm).focus(); }, 0);
  return backdrop;
}

function registerWindowCleanup(container, callback) {
  var win = container && container.closest ? container.closest('.window') : null;
  if (!win || typeof callback !== 'function') return;
  if (!Array.isArray(win._bosCleanupCallbacks)) win._bosCleanupCallbacks = [];
  win._bosCleanupCallbacks.push(callback);
}

function registerWindowBeforeClose(container, callback) {
  var win = container && container.closest ? container.closest('.window') : null;
  if (!win || typeof callback !== 'function') return;
  win._bosBeforeClose = callback;
}

function runWindowCleanup(win) {
  var callbacks = win && Array.isArray(win._bosCleanupCallbacks) ? win._bosCleanupCallbacks.splice(0) : [];
  callbacks.forEach(function(callback) {
    try { callback(); }
    catch (error) { console.warn('Window cleanup failed:', error); }
  });
}

function createWindow(appId) {
  const app = Bos.apps[appId];
  if (!app) return null;
  const container = document.getElementById('windows-container');
  if (!container) return null;

  const win = document.createElement('div');
  win.className = 'window opening active';
  win.id = `window-${appId}`;
  win.setAttribute('data-app', appId);
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', app.name);

  const offsetX = (Math.random() - 0.5) * 60;
  const offsetY = (Math.random() - 0.5) * 60;
  const initialRect = BosDesktopUtils.clampWindowRect({
    left: container.clientWidth / 2 - app.width / 2 + offsetX,
    top: container.clientHeight / 2 - app.height / 2 + offsetY,
    width: app.width,
    height: app.height
  }, { width: container.clientWidth, height: container.clientHeight });

  win.style.width = app.width + 'px';
  win.style.height = app.height + 'px';
  win.style.left = initialRect.left + 'px';
  win.style.top = initialRect.top + 'px';
  win.style.zIndex = ++Bos.windowZIndex;

  win.innerHTML = `
    <div class="titlebar" data-window="${appId}" data-liquid="chrome">
      <div class="window-controls">
        <button class="dot close" type="button" data-action="close" title="${t('closeWindow')}" aria-label="${t('closeWindow')}">
          <svg viewBox="0 0 12 12"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
        </button>
        <button class="dot minimize" type="button" data-action="minimize" title="${t('minimizeWindow') || 'Minimize'}" aria-label="${t('minimizeWindow') || 'Minimize'}">
          <svg viewBox="0 0 12 12"><path d="M2.5 6h7" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
        </button>
        <button class="dot maximize" type="button" data-action="maximize" title="${t('maximizeWindow') || 'Maximize'}" aria-label="${t('maximizeWindow') || 'Maximize'}">
          <svg viewBox="0 0 12 12"><rect x="2.5" y="2.5" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.2" fill="none"/></svg>
        </button>
      </div>
      <div class="title">${app.name}</div>
      <div class="window-app-mark"><span class="mark-dot"></span><span>本地</span></div>
    </div>
    <div class="window-content" id="content-${appId}"></div>
    <div class="resize-handle" data-window="${appId}"></div>
  `;

  container.appendChild(win);
  if (typeof BosLiquidGlass !== 'undefined') BosLiquidGlass.enhance(win, window);
  setTimeout(() => win.classList.remove('opening'), 300);

  win.querySelector('.dot.close').addEventListener('click', (e) => { e.stopPropagation(); closeWindow(appId); });
  win.querySelector('.dot.minimize').addEventListener('click', (e) => { e.stopPropagation(); minimizeWindow(appId); });
  win.querySelector('.dot.maximize').addEventListener('click', (e) => { e.stopPropagation(); maximizeWindow(appId); });

  win.addEventListener('mousedown', () => focusWindow(appId));
  initWindowDrag(win);
  initWindowResize(win);

  Bos.windows[appId] = win;
  Bos.openApps.add(appId);
  Bos.activeWindowId = appId;
  try {
    if (typeof renderAppContent === 'function') renderAppContent(appId);
  } catch (error) {
    const content = win.querySelector('.window-content');
    if (content) content.innerHTML = '<div class="app-error-state"><strong>应用暂时无法打开</strong><span>本地数据已安全回退，请重试。</span></div>';
    console.error('Failed to render app:', appId, error);
  }
  updateTaskbar();
  return win;
}

function openApp(appId) {
  if (Bos.windows[appId]) {
    const win = Bos.windows[appId];
    if (win.style.display === 'none') {
      win.style.display = 'flex';
      win.classList.remove('minimizing');
      win.classList.add('opening');
      setTimeout(() => win.classList.remove('opening'), 300);
    }
    focusWindow(appId);
  } else {
    createWindow(appId);
  }
  if (typeof recordRecentApp === 'function') recordRecentApp(appId);
}

function closeWindow(appId, force) {
  const win = Bos.windows[appId];
  if (!win) return;
  if (!force && typeof win._bosBeforeClose === 'function' && win._bosBeforeClose() === false) return;
  win._bosBeforeClose = null;
  runWindowCleanup(win);
  win.classList.add('closing');
  setTimeout(() => {
    win.remove();
    delete Bos.windows[appId];
    Bos.openApps.delete(appId);
    if (Bos.activeWindowId === appId) {
      Bos.activeWindowId = null;
      const windowIds = Object.keys(Bos.windows).filter(id => Bos.windows[id].style.display !== 'none');
      if (windowIds.length > 0) focusWindow(windowIds[windowIds.length - 1]);
    }
    updateTaskbar();
  }, 200);
}

function minimizeWindow(appId) {
  const win = Bos.windows[appId];
  if (!win) return;
  win.classList.add('minimizing');
  setTimeout(() => {
    win.style.display = 'none';
    win.classList.remove('minimizing');
    if (Bos.activeWindowId === appId) {
      Bos.activeWindowId = null;
      const visibleWindows = Object.entries(Bos.windows).filter(([, w]) => w.style.display !== 'none');
      if (visibleWindows.length > 0) focusWindow(visibleWindows[visibleWindows.length - 1][0]);
    }
    updateTaskbar();
  }, 200);
}

function maximizeWindow(appId) {
  const win = Bos.windows[appId];
  if (!win) return;
  if (win.dataset.maximized === 'true') {
    const container = document.getElementById('windows-container');
    const restored = BosDesktopUtils.clampWindowRect({
      left: parseFloat(win.dataset.prevLeft),
      top: parseFloat(win.dataset.prevTop),
      width: parseFloat(win.dataset.prevWidth),
      height: parseFloat(win.dataset.prevHeight)
    }, { width: container.clientWidth, height: container.clientHeight });
    win.style.left = restored.left + 'px';
    win.style.top = restored.top + 'px';
    win.style.width = win.dataset.prevWidth;
    win.style.height = win.dataset.prevHeight;
    win.style.borderRadius = 'var(--radius-lg)';
    win.dataset.maximized = 'false';
  } else {
    win.dataset.prevLeft = win.style.left;
    win.dataset.prevTop = win.style.top;
    win.dataset.prevWidth = win.style.width;
    win.dataset.prevHeight = win.style.height;
    win.style.left = '0';
    win.style.top = '0';
    win.style.width = '100%';
    win.style.height = '100%';
    win.style.borderRadius = '0';
    win.dataset.maximized = 'true';
  }
}

function focusWindow(appId) {
  const win = Bos.windows[appId];
  if (!win) return;
  Object.values(Bos.windows).forEach(w => w.classList.remove('active'));
  win.classList.add('active');
  win.style.zIndex = ++Bos.windowZIndex;
  Bos.activeWindowId = appId;
  updateTaskbar();
}

function initWindowDrag(win) {
  const titlebar = win.querySelector('.titlebar');
  if (!titlebar) return;
  let isDragging = false;
  let startX, startY, startLeft, startTop;

  titlebar.addEventListener('mousedown', (e) => {
    if (e.target.closest('.window-controls')) return;
    if (win.dataset.maximized === 'true') return;
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    startLeft = parseInt(win.style.left) || 0;
    startTop = parseInt(win.style.top) || 0;
    e.preventDefault();
    document.addEventListener('mousemove', onDrag);
    document.addEventListener('mouseup', stopDrag);
  });

  titlebar.addEventListener('dblclick', (e) => {
    if (e.target.closest('.window-controls')) return;
    const appId = win.getAttribute('data-app');
    if (appId) maximizeWindow(appId);
  });

  function onDrag(e) {
    if (!isDragging) return;
    const container = document.getElementById('windows-container');
    const rect = BosDesktopUtils.clampWindowRect({
      left: startLeft + e.clientX - startX,
      top: startTop + e.clientY - startY,
      width: win.offsetWidth,
      height: win.offsetHeight
    }, { width: container.clientWidth, height: container.clientHeight });
    win.style.left = rect.left + 'px';
    win.style.top = rect.top + 'px';
  }

  function stopDrag() {
    isDragging = false;
    document.removeEventListener('mousemove', onDrag);
    document.removeEventListener('mouseup', stopDrag);
  }
}

function initWindowResize(win) {
  const handle = win.querySelector('.resize-handle');
  if (!handle) return;
  let isResizing = false;
  let startX, startY, startW, startH;

  handle.addEventListener('mousedown', (e) => {
    if (win.dataset.maximized === 'true') return;
    isResizing = true;
    startX = e.clientX;
    startY = e.clientY;
    startW = win.offsetWidth;
    startH = win.offsetHeight;
    e.preventDefault();
    e.stopPropagation();
    document.addEventListener('mousemove', onResize);
    document.addEventListener('mouseup', stopResize);
  });

  function onResize(e) {
    if (!isResizing) return;
    const container = document.getElementById('windows-container');
    const left = parseFloat(win.style.left) || 0;
    const top = parseFloat(win.style.top) || 0;
    const maxWidth = Math.max(320, container.clientWidth - Math.max(0, left));
    const maxHeight = Math.max(240, container.clientHeight - top);
    win.style.width = Math.min(maxWidth, Math.max(320, startW + (e.clientX - startX))) + 'px';
    win.style.height = Math.min(maxHeight, Math.max(240, startH + (e.clientY - startY))) + 'px';
  }

  function stopResize() {
    isResizing = false;
    document.removeEventListener('mousemove', onResize);
    document.removeEventListener('mouseup', stopResize);
  }
}

window.addEventListener('resize', function() {
  const container = document.getElementById('windows-container');
  if (!container) return;
  Object.values(Bos.windows).forEach(function(win) {
    if (win.dataset.maximized === 'true' || window.innerWidth <= 767) return;
    const rect = BosDesktopUtils.clampWindowRect({
      left: parseFloat(win.style.left),
      top: parseFloat(win.style.top),
      width: win.offsetWidth,
      height: win.offsetHeight
    }, { width: container.clientWidth, height: container.clientHeight });
    win.style.left = rect.left + 'px';
    win.style.top = rect.top + 'px';
  });
});
