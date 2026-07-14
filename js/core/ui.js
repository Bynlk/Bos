/**
 * Bos Desktop OS - UI Module
 * 锁屏、桌面、任务栏、开始菜单、通知中心、右键菜单、桌面快捷方式
 */

var ShellState = {
  recentApps: [],
  spotlightIndex: 0,
  spotlightResults: []
};

function getAppIconMarkup(appId) {
  return window.BosIcons ? BosIcons.appIconSvg(appId) : '<span aria-hidden="true">' + escapeHtml(appId.slice(0, 2)) + '</span>';
}

function applyMotionSettings() {
  document.body.classList.toggle('no-window-animations', Bos.settings.animations === false);
  document.body.classList.toggle('no-transitions', Bos.settings.transitions === false);
}

function updateVolumeControls() {
  document.querySelectorAll('[data-volume-control]').forEach(function(control) {
    control.value = Bos.settings.volume;
  });
  document.querySelectorAll('[data-volume-output]').forEach(function(output) {
    output.textContent = Bos.settings.volume + '%';
  });
}

function playFeedbackTone() {
  if (Bos.settings.soundEnabled === false || Bos.settings.volume <= 0) return;
  try {
    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    var context = new AudioContextClass();
    var oscillator = context.createOscillator();
    var gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.006, Bos.settings.volume / 2500), context.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.11);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.12);
    oscillator.addEventListener('ended', function() { context.close(); });
  } catch (error) {}
}

function loadRecentApps() {
  if (Bos.settings.saveHistory === false) {
    ShellState.recentApps = [];
    localStorage.removeItem('bos-recent-apps');
    return;
  }
  ShellState.recentApps = BosDesktopUtils.parseStoredArray(
    localStorage.getItem('bos-recent-apps'),
    [],
    function(id) { return typeof id === 'string' && Boolean(Bos.apps[id]); }
  ).slice(0, 8);
}

function recordRecentApp(appId) {
  if (!Bos.apps[appId] || Bos.settings.saveHistory === false) return;
  ShellState.recentApps = [appId].concat(ShellState.recentApps.filter(function(id) { return id !== appId; })).slice(0, 8);
  try { localStorage.setItem('bos-recent-apps', JSON.stringify(ShellState.recentApps)); } catch (e) {}
  renderDesktopWidgets();
}

function notifyBosDataChange(detail) {
  document.dispatchEvent(new CustomEvent('bos:datachange', { detail: detail || {} }));
}

// 桌面快捷方式管理
function loadDesktopShortcuts() {
  Bos.desktopShortcuts = BosDesktopUtils.parseStoredArray(
    localStorage.getItem('bos-desktop-shortcuts'),
    [],
    function(id) { return typeof id === 'string' && Boolean(Bos.apps[id]); }
  );
}

function saveDesktopShortcuts() {
  try { localStorage.setItem('bos-desktop-shortcuts', JSON.stringify(Bos.desktopShortcuts)); }
  catch (e) { console.warn('Failed to save desktop shortcuts:', e); }
}

function updateTime() {
  const now = new Date();
  const locale = Bos.settings.lang || 'zh-CN';
  const timeStr = now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  const fullTimeStr = now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });

  const trayTime = document.getElementById('tray-time-text');
  const menuTime = document.getElementById('menu-time-text');
  const lockTime = document.getElementById('lock-time');
  const lockDate = document.getElementById('lock-date');
  const widgetTime = document.getElementById('widget-time');
  const widgetDate = document.getElementById('widget-date');
  const ncDate = document.getElementById('nc-date');

  if (trayTime) trayTime.textContent = timeStr;
  if (menuTime) menuTime.textContent = now.toLocaleDateString(locale, { month: 'numeric', day: 'numeric', weekday: 'short' }) + ' ' + timeStr;
  if (lockTime) lockTime.textContent = fullTimeStr;
  if (lockDate) lockDate.textContent = dateStr;
  if (widgetTime) widgetTime.textContent = timeStr;
  if (widgetDate) widgetDate.textContent = now.toLocaleDateString(locale, { month: 'long', day: 'numeric', weekday: 'long' });
  if (ncDate) ncDate.textContent = now.toLocaleDateString(locale, { month: 'long', day: 'numeric' });
}

function applyAccentColor(color) {
  // 计算浅色版本
  var r = parseInt(color.slice(1, 3), 16);
  var g = parseInt(color.slice(3, 5), 16);
  var b = parseInt(color.slice(5, 7), 16);
  var lightColor = 'rgba(' + r + ',' + g + ',' + b + ',0.15)';
  
  // 设置亮色模式变量
  document.documentElement.style.setProperty('--accent', color);
  document.documentElement.style.setProperty('--accent-light', lightColor);
  document.documentElement.style.setProperty('--accent-hover', color);
  
  // 设置暗色模式变量（通过.dark选择器）
  var darkStyle = document.getElementById('dark-accent-style');
  if (!darkStyle) {
    darkStyle = document.createElement('style');
    darkStyle.id = 'dark-accent-style';
    document.head.appendChild(darkStyle);
  }
  darkStyle.textContent = '.dark { --accent: ' + color + '; --accent-light: ' + lightColor + '; --accent-hover: ' + color + '; }';
}

function applyTheme() {
  document.body.classList.toggle('dark', Bos.settings.theme === 'dark');
  document.body.classList.toggle('dock-top', Bos.settings.taskbarPos === 'top');
  applyMotionSettings();
}

function applyFontSize() {
  const base = Bos.settings.fontSize;
  document.documentElement.style.setProperty('--font-size-base', base + 'px');
  document.documentElement.style.setProperty('--font-size-sm', (base - 2) + 'px');
  document.documentElement.style.setProperty('--font-size-lg', (base + 2) + 'px');
  document.documentElement.style.setProperty('--font-size-xl', (base + 7) + 'px');
  document.documentElement.style.setProperty('--font-size-2xl', (base + 13) + 'px');
}

// 彩蛋消息列表
var easterEggMessages = [
  '🌟 你知道吗？Bos 的名字来源于 Bynlk 的 OS',
  '◇ Liquid Glass 的层次来自光、材质与空间',
  '💡 试试在终端输入 neofetch 查看系统信息',
  '🖥️ Bos 支持 21 个内置应用',
  '⌨️ 按 Ctrl+Shift+T 快速打开终端',
  '🌙 暗色模式对眼睛更友好哦',
  '📝 便签内容会自动保存到本地',
  '🎯 双击标题栏可以快速最大化窗口',
  '🔍 开始菜单支持搜索应用',
  '🎲 试试打开随机数生成器玩玩',
  '⏰ 时间过得真快，记得休息一下',
  '🌟 你发现了一个彩蛋！恭喜！',
  '💻 每一行代码都值得被认真对待',
  '🎨 简约不简单，这就是 Bos 的设计哲学',
  '🚀 Bos 正在不断进化中...',
  '🌈 生活需要一点色彩',
  '📖 代码是最好的文档',
  '🎯 专注当下，做好每一件事',
  '💡 创新源于对细节的关注',
  '🌟 感谢你使用 Bos！'
];

function initLockScreen() {
  const lockScreen = document.getElementById('lock-screen');
  if (!lockScreen) return;

  function unlock() {
    if (lockScreen.classList.contains('unlocking')) return;
    lockScreen.classList.add('unlocking');
    setTimeout(function() { lockScreen.style.display = 'none'; }, 700);
    scheduleEasterEgg();
  }
  
  // 更新锁屏界面的头像和账户名
  updateLockScreenAccount();
  
  // 如果设置了不显示锁屏，直接隐藏
  if (Bos.settings.showLockScreen === false) {
    lockScreen.style.display = 'none';
    scheduleEasterEgg();
    return;
  }
  
  // 如果设置了自动解锁，延迟后自动解锁
  if (Bos.settings.autoUnlock) {
    setTimeout(unlock, 1500);
    return;
  }
  
  lockScreen.addEventListener('click', unlock);
  lockScreen.addEventListener('keydown', function(e) {
    if (e.key !== 'Tab') unlock();
  });
}

// 更新锁屏界面的账户信息
function updateLockScreenAccount() {
  const lockAvatar = document.getElementById('lock-avatar');
  const lockAccountName = document.getElementById('lock-account-name');
  if (lockAvatar) {
    lockAvatar.textContent = Bos.settings.avatar || '👤';
  }
  if (lockAccountName) {
    lockAccountName.textContent = Bos.settings.accountName || 'Bynlk';
  }
}

// 设置随机彩蛋定时器
function scheduleEasterEgg() {
  // 5-120分钟之间的随机时间（转换为毫秒）
  var minMinutes = 5;
  var maxMinutes = 120;
  var randomMinutes = Math.floor(Math.random() * (maxMinutes - minMinutes + 1)) + minMinutes;
  var delayMs = randomMinutes * 60 * 1000;
  
  console.log('彩蛋将在 ' + randomMinutes + ' 分钟后出现');
  
  setTimeout(function() {
    showEasterEgg();
    // 显示彩蛋后，再次设置下一个彩蛋
    scheduleEasterEgg();
  }, delayMs);
}

// 显示彩蛋
function showEasterEgg() {
  var nc = document.getElementById('notification-center');
  if (!nc) return;
  
  // 随机选择一条彩蛋消息
  var message = easterEggMessages[Math.floor(Math.random() * easterEggMessages.length)];
  
  // 更新通知中心内容
  var emptyNotice = nc.querySelector('.nc-empty');
  if (emptyNotice) {
    emptyNotice.textContent = message;
    emptyNotice.style.color = 'var(--accent)';
    emptyNotice.style.fontWeight = '500';
    
    // 5秒后恢复
    setTimeout(function() {
      emptyNotice.textContent = t('noNotifications');
      emptyNotice.style.color = '';
      emptyNotice.style.fontWeight = '';
    }, 10000);
  }
  
  // 自动打开通知中心
  nc.classList.add('visible');
  document.getElementById('start-menu')?.classList.remove('visible');
  
  // 5秒后自动关闭
  setTimeout(function() {
    nc.classList.remove('visible');
  }, 8000);
}

function renderDesktopWidgets() {
  var city = localStorage.getItem('bos-weather-city') || '上海市';
  var cityLabel = city.replace(/市$/, '');
  var weatherMap = {
    '北京市': '24° 晴朗', '上海市': '22° 多云', '广州市': '28° 炎热', '深圳市': '27° 晴间多云',
    '杭州市': '21° 阴天', '成都市': '19° 小雨', '重庆市': '25° 多云', '武汉市': '23° 多云',
    '西安市': '18° 晴朗', '南京市': '20° 阴转晴', '苏州市': '23° 多云', '天津市': '22° 晴'
  };
  var locationEl = document.getElementById('widget-location');
  var weatherEl = document.getElementById('widget-weather');
  if (locationEl) locationEl.textContent = '今天 · ' + cityLabel;
  if (weatherEl) weatherEl.textContent = weatherMap[city] || '24° 多云';

  var tasksEl = document.getElementById('widget-tasks');
  if (!tasksEl) return;
  var todos = [];
  try {
    todos = BosDesktopUtils.parseStoredArray(localStorage.getItem('bos-todos'), [], BosDesktopUtils.isTodoRecord).slice(0, 3);
  } catch (e) {}
  if (!todos.length) {
    tasksEl.innerHTML = '<div class="widget-empty">还没有任务，给今天一个清晰的开始。</div>';
    return;
  }
  tasksEl.innerHTML = todos.map(function(todo) {
    return '<div class="widget-task' + (todo.done ? ' done' : '') + '"><span class="widget-task-dot"></span><span>' + escapeHtml(todo.text) + '</span></div>';
  }).join('');
}

function initDesktop() {
  const desktop = document.getElementById('desktop-icons');
  if (!desktop) return;
  desktop.innerHTML = '';
  
  // 加载桌面快捷方式
  loadDesktopShortcuts();
  
  // 默认图标
  const defaultIcons = [
    { id: 'my-computer', name: t('myComputer') },
    { id: 'browser', name: t('browser') },
    { id: 'settings', name: t('settings') }
  ];
  
  // 合并默认图标和快捷方式
  const allIcons = [...defaultIcons];
  Bos.desktopShortcuts.forEach(appId => {
    if (Bos.apps[appId] && !allIcons.find(i => i.id === appId)) {
      allIcons.push({ id: appId, name: Bos.apps[appId].name });
    }
  });
  
  allIcons.forEach(item => {
    const el = document.createElement('div');
    el.className = 'desktop-icon';
    el.setAttribute('data-app', item.id);
    el.innerHTML = `<div class="icon app-tone-${item.id}">${getAppIconMarkup(item.id)}</div><div class="label">${item.name}</div>`;
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', '打开' + item.name);
    el.addEventListener('dblclick', () => openApp(item.id));
    el.addEventListener('click', function() {
      if (BosDesktopUtils.shouldOpenDesktopIconOnClick(window.innerWidth)) openApp(item.id);
    });
    el.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openApp(item.id); }
    });
    desktop.appendChild(el);
  });
}

// 刷新桌面图标
function refreshDesktopIcons() {
  const desktop = document.getElementById('desktop-icons');
  if (!desktop) return;
  desktop.innerHTML = '';
  initDesktop();
}

// 添加快捷方式到桌面
function addShortcutToDesktop(appId) {
  if (!Bos.apps[appId]) return;
  if (Bos.desktopShortcuts.includes(appId)) return;
  Bos.desktopShortcuts.push(appId);
  saveDesktopShortcuts();
  refreshDesktopIcons();
}

// 从桌面移除快捷方式
function removeShortcutFromDesktop(appId) {
  const index = Bos.desktopShortcuts.indexOf(appId);
  if (index > -1) {
    Bos.desktopShortcuts.splice(index, 1);
    saveDesktopShortcuts();
    refreshDesktopIcons();
  }
}

function updateTaskbar() {
  const container = document.getElementById('taskbar-apps');
  if (!container) return;
  container.innerHTML = '';
  var pinnedIds = ['my-computer', 'browser', 'sticky', 'todo'];
  document.querySelectorAll('.dock-pinned [data-open-app]').forEach(function(button) {
    var appId = button.dataset.openApp;
    var running = Bos.openApps.has(appId);
    button.classList.toggle('running', running);
    button.classList.toggle('active', running && Bos.activeWindowId === appId);
    button.setAttribute('aria-label', Bos.apps[appId].name + (running ? '，正在运行' : ''));
  });
  Bos.openApps.forEach(appId => {
    if (pinnedIds.includes(appId)) return;
    const app = Bos.apps[appId];
    if (!app) return;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'taskbar-app dock-app running' + (Bos.activeWindowId === appId ? ' active' : '');
    el.setAttribute('data-app', appId);
    el.setAttribute('aria-label', app.name + (Bos.activeWindowId === appId ? '，当前窗口' : '，正在运行'));
    el.title = app.name;
    el.innerHTML = `<span class="dock-icon app-tone-${appId}">${getAppIconMarkup(appId)}</span>`;
    el.addEventListener('click', () => {
      const win = Bos.windows[appId];
      if (win && win.style.display !== 'none' && Bos.activeWindowId === appId) {
        minimizeWindow(appId);
      } else {
        openApp(appId);
      }
    });
    container.appendChild(el);
  });

  var activeName = document.getElementById('active-app-name');
  if (activeName) activeName.textContent = Bos.activeWindowId && Bos.apps[Bos.activeWindowId] ? Bos.apps[Bos.activeWindowId].name : '桌面';
  var visibleWindows = Object.values(Bos.windows).map(function(win) { return { display: win.style.display || 'flex' }; });
  document.body.classList.toggle('has-visible-window', BosDesktopUtils.hasVisibleWindows(visibleWindows));
}

function initStartMenu() {
  const startBtn = document.getElementById('start-btn');
  const startMenu = document.getElementById('start-menu');
  const searchInput = document.getElementById('start-search');
  const appList = document.getElementById('app-list');
  const recentApps = document.getElementById('recent-apps');
  const resultCount = document.getElementById('launcher-result-count');
  const closeBtn = startMenu?.querySelector('.launcher-close');
  const menuBrand = document.getElementById('menu-brand');
  if (!startBtn || !startMenu || !searchInput || !appList) return;

  function openAndClose(appId) {
    openApp(appId);
    startMenu.classList.remove('visible');
    searchInput.value = '';
    renderApps('');
  }

  function renderRecent() {
    if (!recentApps) return;
    var preferred = ShellState.recentApps.concat(['todo', 'sticky', 'terminal', 'my-computer']);
    var ids = Array.from(new Set(preferred)).filter(function(id) { return Bos.apps[id]; }).slice(0, 4);
    recentApps.innerHTML = '';
    ids.forEach(function(id) {
      var app = Bos.apps[id];
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'recent-app';
      button.setAttribute('aria-label', '打开' + app.name);
      button.innerHTML = '<span class="app-plate app-tone-' + id + '">' + getAppIconMarkup(id) + '</span><span class="recent-app-name">' + app.name + '</span>';
      button.addEventListener('click', function() { openAndClose(id); });
      recentApps.appendChild(button);
    });
  }

  function renderApps(filter) {
    appList.innerHTML = '';
    var ranked = BosDesktopUtils.rankApps(Bos.apps, filter || '', ShellState.recentApps);
    if (resultCount) resultCount.textContent = ranked.length + ' 个';
    if (!ranked.length) {
      appList.innerHTML = '<div class="launcher-empty">没有找到匹配的应用<br>试试“计算器”或“Markdown”</div>';
      return;
    }
    ranked.forEach(function(result) {
      var id = result.id;
      var app = Bos.apps[id];
      const item = document.createElement('div');
      item.className = 'app-item';
      const hasShortcut = Bos.desktopShortcuts.includes(id);
      item.innerHTML = `<button class="app-open-btn" type="button" aria-label="打开${app.name}"><span class="app-icon app-tone-${id}">${getAppIconMarkup(id)}</span><span class="app-name">${app.name}</span></button>` +
        `<button class="app-shortcut-btn" data-app="${id}" title="${hasShortcut ? '从桌面移除' : '发送到桌面'}">${hasShortcut ? '✓' : '+'}</button>`;
      
      item.querySelector('.app-shortcut-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        if (hasShortcut) {
          removeShortcutFromDesktop(id);
        } else {
          addShortcutToDesktop(id);
        }
        renderApps(searchInput.value);
      });
      
      item.querySelector('.app-open-btn').addEventListener('click', function() { openAndClose(id); });
      appList.appendChild(item);
    });
  }

  function toggleLauncher(e) {
    e.stopPropagation();
    const isVisible = startMenu.classList.contains('visible');
    startMenu.classList.toggle('visible', !isVisible);
    document.getElementById('notification-center')?.classList.remove('visible');
    if (!isVisible) {
      searchInput.value = '';
      renderRecent();
      renderApps('');
      setTimeout(() => searchInput.focus(), 100);
    }
  }

  renderRecent();
  renderApps('');
  startBtn.addEventListener('click', toggleLauncher);
  if (menuBrand) menuBrand.addEventListener('click', toggleLauncher);
  if (closeBtn) closeBtn.addEventListener('click', function() { startMenu.classList.remove('visible'); });

  searchInput.addEventListener('input', () => renderApps(searchInput.value));
  searchInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      var first = BosDesktopUtils.rankApps(Bos.apps, searchInput.value, ShellState.recentApps)[0];
      if (first) { e.preventDefault(); openAndClose(first.id); }
    } else if (e.key === 'ArrowDown') {
      var firstButton = appList.querySelector('.app-open-btn');
      if (firstButton) { e.preventDefault(); firstButton.focus(); }
    }
  });
  appList.addEventListener('keydown', function(e) {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    var buttons = Array.from(appList.querySelectorAll('.app-open-btn'));
    var index = buttons.indexOf(document.activeElement);
    if (index < 0) return;
    var columns = window.innerWidth <= 767 ? 2 : 4;
    var delta = e.key === 'ArrowDown' ? columns : e.key === 'ArrowUp' ? -columns : e.key === 'ArrowRight' ? 1 : -1;
    var next = Math.min(buttons.length - 1, Math.max(0, index + delta));
    if (next !== index) { e.preventDefault(); buttons[next].focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!startMenu.contains(e.target) && !startBtn.contains(e.target)) {
      startMenu.classList.remove('visible');
    }
  });
}

function initNotificationCenter() {
  const trayTime = document.getElementById('tray-time');
  const menuTime = document.getElementById('menu-time');
  const menuControlCenter = document.getElementById('menu-control-center');
  const trayWifi = document.getElementById('tray-wifi');
  const trayVolume = document.getElementById('tray-volume');
  const nc = document.getElementById('notification-center');
  const volumeSlider = document.getElementById('control-center-volume');
  const volumeOutput = document.getElementById('control-center-volume-output');
  const networkControl = nc?.querySelector('[data-control="network"]');
  const focusControl = nc?.querySelector('[data-control="focus"]');
  if (!trayTime || !nc) return;

  var focusEnabled = localStorage.getItem('bos-focus-mode') === 'true';
  document.body.classList.toggle('focus-mode', focusEnabled);
  if (focusControl) {
    focusControl.classList.toggle('active', focusEnabled);
    focusControl.querySelector('small').textContent = focusEnabled ? '已开启' : '未开启';
    focusControl.addEventListener('click', function() {
      focusEnabled = !focusEnabled;
      localStorage.setItem('bos-focus-mode', String(focusEnabled));
      document.body.classList.toggle('focus-mode', focusEnabled);
      focusControl.classList.toggle('active', focusEnabled);
      focusControl.querySelector('small').textContent = focusEnabled ? '已开启' : '未开启';
      playFeedbackTone();
    });
  }

  if (networkControl) {
    var initialConnected = Bos.settings.networkConnected !== false;
    networkControl.classList.toggle('active', initialConnected);
    networkControl.querySelector('small').textContent = initialConnected ? '已连接' : '已断开';
    var initialStatus = document.querySelector('.menu-status');
    if (initialStatus) {
      initialStatus.lastChild.textContent = initialConnected ? '在线' : '离线';
      initialStatus.classList.toggle('offline', !initialConnected);
    }
    networkControl.addEventListener('click', function() {
      var connected = !networkControl.classList.contains('active');
      Bos.settings.networkConnected = connected;
      saveSettings();
      networkControl.classList.toggle('active', connected);
      networkControl.querySelector('small').textContent = connected ? '已连接' : '已断开';
      var status = document.querySelector('.menu-status');
      if (status) {
        status.lastChild.textContent = connected ? '在线' : '离线';
        status.classList.toggle('offline', !connected);
      }
      playFeedbackTone();
    });
  }

  if (volumeSlider) {
    volumeSlider.value = Bos.settings.volume;
    volumeSlider.addEventListener('input', () => {
      Bos.settings.volume = parseInt(volumeSlider.value);
      if (volumeOutput) volumeOutput.textContent = Bos.settings.volume + '%';
      saveSettings();
      updateVolumeControls();
      notifyBosDataChange({ type: 'settings', key: 'volume' });
    });
    if (volumeOutput) volumeOutput.textContent = Bos.settings.volume + '%';
  }

  function toggleNotification(e) {
    e.stopPropagation();
    nc.classList.toggle('visible');
    document.getElementById('start-menu')?.classList.remove('visible');
  }

  trayTime.addEventListener('click', toggleNotification);
  if (menuTime) menuTime.addEventListener('click', toggleNotification);
  if (menuControlCenter) menuControlCenter.addEventListener('click', toggleNotification);

  if (trayVolume) {
    trayVolume.addEventListener('click', (e) => {
      e.stopPropagation();
      nc.classList.add('visible');
      document.getElementById('start-menu')?.classList.remove('visible');
      if (volumeSlider) setTimeout(() => volumeSlider.focus(), 100);
    });
  }

  if (trayWifi) {
    trayWifi.addEventListener('click', (e) => {
      e.stopPropagation();
      nc.classList.add('visible');
      document.getElementById('start-menu')?.classList.remove('visible');
    });
  }

  document.addEventListener('click', (e) => {
    if (!nc.contains(e.target) && !trayTime.contains(e.target) &&
        !(menuTime && menuTime.contains(e.target)) &&
        !(menuControlCenter && menuControlCenter.contains(e.target)) &&
        !(trayVolume && trayVolume.contains(e.target)) &&
        !(trayWifi && trayWifi.contains(e.target))) {
      nc.classList.remove('visible');
    }
  });
}

function initContextMenu() {
  const menu = document.getElementById('context-menu');
  const desktop = document.getElementById('desktop');
  if (!menu || !desktop) return;

  desktop.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const x = Math.min(e.clientX, window.innerWidth - 220);
    const y = Math.min(e.clientY, window.innerHeight - 200);
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
    menu.classList.add('visible');
  });

  document.addEventListener('click', () => menu.classList.remove('visible'));

  menu.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', () => {
      const action = item.dataset.action;
      menu.classList.remove('visible');
      switch (action) {
        case 'refresh': location.reload(); break;
        case 'settings': openApp('settings'); break;
        case 'about':
          openApp('settings');
          setTimeout(() => {
            const aboutNav = document.querySelector('[data-section="about"]');
            if (aboutNav) aboutNav.click();
          }, 300);
          break;
      }
    });
  });
}

function renderSpotlightResults(query) {
  var container = document.getElementById('spotlight-results');
  if (!container) return;
  var preferred = ShellState.recentApps.concat(['todo', 'my-computer', 'browser', 'settings']);
  ShellState.spotlightResults = BosDesktopUtils.rankApps(Bos.apps, query || '', preferred).slice(0, 7);
  if (ShellState.spotlightIndex >= ShellState.spotlightResults.length) ShellState.spotlightIndex = 0;
  if (!ShellState.spotlightResults.length) {
    container.innerHTML = '<div class="launcher-empty">没有匹配结果<br>可以输入“打开 终端”</div>';
    return;
  }
  container.innerHTML = '';
  ShellState.spotlightResults.forEach(function(result, index) {
    var app = Bos.apps[result.id];
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'spotlight-result' + (index === ShellState.spotlightIndex ? ' selected' : '');
    button.setAttribute('data-app', result.id);
    button.innerHTML = '<span class="app-plate app-tone-' + result.id + '">' + getAppIconMarkup(result.id) + '</span>' +
      '<span class="spotlight-result-copy"><strong>' + app.name + '</strong><span>' + (app.keywords || []).slice(0, 3).join(' · ') + '</span></span>' +
      '<span class="spotlight-result-key">↵</span>';
    button.addEventListener('mouseenter', function() {
      ShellState.spotlightIndex = index;
      container.querySelectorAll('.spotlight-result').forEach(function(item, itemIndex) {
        item.classList.toggle('selected', itemIndex === index);
      });
    });
    button.addEventListener('click', function() {
      openApp(result.id);
      closeSpotlight();
    });
    container.appendChild(button);
  });
}

function openSpotlight() {
  var overlay = document.getElementById('spotlight');
  var input = document.getElementById('spotlight-input');
  if (!overlay || !input) return;
  document.getElementById('start-menu')?.classList.remove('visible');
  document.getElementById('notification-center')?.classList.remove('visible');
  overlay.classList.add('visible');
  ShellState.spotlightIndex = 0;
  input.value = '';
  renderSpotlightResults('');
  setTimeout(function() { input.focus(); }, 60);
}

function closeSpotlight() {
  var overlay = document.getElementById('spotlight');
  if (overlay) overlay.classList.remove('visible');
}

function initSpotlight() {
  var trigger = document.getElementById('spotlight-trigger');
  var overlay = document.getElementById('spotlight');
  var input = document.getElementById('spotlight-input');
  if (!overlay || !input) return;
  if (trigger) trigger.addEventListener('click', openSpotlight);
  overlay.addEventListener('click', function(e) { if (e.target === overlay) closeSpotlight(); });
  input.addEventListener('input', function() {
    ShellState.spotlightIndex = 0;
    var commandText = input.value.replace(/^(?:open|launch|打开|启动)\s*/i, '');
    renderSpotlightResults(commandText);
  });
  input.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowDown' && ShellState.spotlightResults.length) {
      e.preventDefault();
      ShellState.spotlightIndex = (ShellState.spotlightIndex + 1) % ShellState.spotlightResults.length;
      renderSpotlightResults(input.value.replace(/^(?:open|launch|打开|启动)\s*/i, ''));
    } else if (e.key === 'ArrowUp' && ShellState.spotlightResults.length) {
      e.preventDefault();
      ShellState.spotlightIndex = (ShellState.spotlightIndex - 1 + ShellState.spotlightResults.length) % ShellState.spotlightResults.length;
      renderSpotlightResults(input.value.replace(/^(?:open|launch|打开|启动)\s*/i, ''));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      var appId = BosDesktopUtils.resolveAppSelection(
        ShellState.spotlightResults,
        ShellState.spotlightIndex,
        input.value,
        Bos.apps
      );
      if (appId) { openApp(appId); closeSpotlight(); }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeSpotlight();
    }
  });
}

function initShellActions() {
  document.querySelectorAll('[data-open-app]').forEach(function(button) {
    button.addEventListener('click', function() { openApp(button.dataset.openApp); });
  });
  document.getElementById('menu-files')?.addEventListener('click', function() { openApp('my-computer'); });
  document.getElementById('menu-view')?.addEventListener('click', function() { openApp('settings'); });
  document.addEventListener('bos:datachange', function(e) {
    renderDesktopWidgets();
    if (e.detail && e.detail.type === 'settings') {
      applyMotionSettings();
      updateVolumeControls();
    }
  });
}

function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSpotlight(); return; }
    if (e.ctrlKey && e.shiftKey && e.key === 'S') { e.preventDefault(); openApp('screenshot'); }
    if (e.ctrlKey && e.shiftKey && e.key === 'C') { e.preventDefault(); openApp('calculator'); }
    if (e.ctrlKey && e.shiftKey && e.key === 'T') { e.preventDefault(); openApp('terminal'); }
    if (e.ctrlKey && e.shiftKey && e.key === 'N') { e.preventDefault(); openApp('notepad'); }
    if (e.key === 'Escape') {
      closeSpotlight();
      document.getElementById('start-menu')?.classList.remove('visible');
      document.getElementById('notification-center')?.classList.remove('visible');
      document.getElementById('context-menu')?.classList.remove('visible');
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'w') {
      e.preventDefault();
      if (Bos.activeWindowId) closeWindow(Bos.activeWindowId);
    }
  });
}

function initUI() {
  loadSettings();
  loadRecentApps();
  applyTheme();
  applyMotionSettings();
  applyFontSize();
  // 应用已保存的强调色
  if (Bos.settings.accentColor) {
    applyAccentColor(Bos.settings.accentColor);
  }
  updateTime();
  setInterval(updateTime, 1000);
  initLockScreen();
  initDesktop();
  renderDesktopWidgets();
  initStartMenu();
  initSpotlight();
  initNotificationCenter();
  initContextMenu();
  initShellActions();
  initKeyboardShortcuts();
  updateTaskbar();
  if (typeof BosLiquidGlass !== 'undefined') BosLiquidGlass.init(window);
  // 应用语言（放在最后，避免影响事件绑定）
  applyLanguage();
}

// 应用语言设置
function applyLanguage() {
  try {
    // 更新锁屏界面
    var lockSubtitle = document.querySelector('#lock-screen .subtitle');
    var unlockHint = document.querySelector('#lock-screen .unlock-hint');
    if (lockSubtitle) lockSubtitle.textContent = t('lockSubtitle');
    if (unlockHint) unlockHint.textContent = t('unlockHint');
    
    // 更新任务栏
    var startBtn = document.getElementById('start-btn');
    if (startBtn) startBtn.title = t('startTitle');
    
    // 更新开始菜单
    var startSearch = document.getElementById('start-search');
    if (startSearch) startSearch.placeholder = t('searchPlaceholder');
    
    // 更新通知中心
    var ncHeader = document.querySelector('.nc-header');
    var ncEmpty = document.querySelector('.nc-empty');
    if (ncHeader) ncHeader.textContent = t('notificationCenter');
    if (ncEmpty) ncEmpty.textContent = t('noNotifications');
    
    // 更新右键菜单（只更新文本节点，不替换innerHTML以保留事件监听器）
    var menuItems = document.querySelectorAll('#context-menu .menu-item');
    menuItems.forEach(function(item) {
      var action = item.dataset.action;
      var icon = item.querySelector('.menu-icon');
      if (icon && icon.nextSibling) {
        if (action === 'refresh') {
          icon.nextSibling.textContent = ' ' + t('refreshDesktop');
        } else if (action === 'settings') {
          icon.nextSibling.textContent = ' ' + t('showSettings');
        } else if (action === 'about') {
          icon.nextSibling.textContent = ' ' + t('aboutBos');
        }
      }
    });
  } catch (e) {
    console.warn('applyLanguage error:', e);
  }
}
