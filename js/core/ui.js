/**
 * Bos Desktop OS - UI Module
 * 锁屏、桌面、任务栏、开始菜单、通知中心、右键菜单、桌面快捷方式
 */

// 桌面快捷方式管理
function loadDesktopShortcuts() {
  try {
    var saved = localStorage.getItem('bos-desktop-shortcuts');
    if (saved) Bos.desktopShortcuts = JSON.parse(saved);
  } catch (e) { console.warn('Failed to load desktop shortcuts:', e); }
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
  const lockTime = document.getElementById('lock-time');
  const lockDate = document.getElementById('lock-date');

  if (trayTime) trayTime.textContent = timeStr;
  if (lockTime) lockTime.textContent = fullTimeStr;
  if (lockDate) lockDate.textContent = dateStr;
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
  const desktop = document.getElementById('desktop');
  if (desktop) {
    desktop.style.background = Bos.settings.theme === 'dark' ? '#2d2d2d' : '#e8e4df';
  }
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
  '🎨 Claude 风格设计的核心是"少即是多"',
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
    setTimeout(function() {
      lockScreen.classList.add('unlocking');
      setTimeout(function() { lockScreen.style.display = 'none'; }, 600);
      scheduleEasterEgg();
    }, 1500);
    return;
  }
  
  lockScreen.addEventListener('click', () => {
    lockScreen.classList.add('unlocking');
    setTimeout(() => { lockScreen.style.display = 'none'; }, 600);
    // 解锁后设置随机彩蛋定时器
    scheduleEasterEgg();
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

function initDesktop() {
  const desktop = document.getElementById('desktop');
  if (!desktop) return;
  
  // 加载桌面快捷方式
  loadDesktopShortcuts();
  
  // 默认图标
  const defaultIcons = [
    { id: 'my-computer', name: t('myComputer'), icon: '💻' },
    { id: 'browser', name: t('browser'), icon: '🌐' },
    { id: 'settings', name: t('settings'), icon: '⚙️' }
  ];
  
  // 合并默认图标和快捷方式
  const allIcons = [...defaultIcons];
  Bos.desktopShortcuts.forEach(appId => {
    if (Bos.apps[appId] && !allIcons.find(i => i.id === appId)) {
      allIcons.push({ id: appId, name: Bos.apps[appId].name, icon: Bos.apps[appId].icon });
    }
  });
  
  allIcons.forEach(item => {
    const el = document.createElement('div');
    el.className = 'desktop-icon';
    el.setAttribute('data-app', item.id);
    el.innerHTML = `<div class="icon">${item.icon}</div><div class="label">${item.name}</div>`;
    el.addEventListener('dblclick', () => openApp(item.id));
    desktop.appendChild(el);
  });
}

// 刷新桌面图标
function refreshDesktopIcons() {
  const desktop = document.getElementById('desktop');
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
  Bos.openApps.forEach(appId => {
    const app = Bos.apps[appId];
    if (!app) return;
    const el = document.createElement('div');
    el.className = 'taskbar-app' + (Bos.activeWindowId === appId ? ' active' : '');
    el.setAttribute('data-app', appId);
    el.innerHTML = `<span class="app-icon">${app.icon}</span>`;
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
}

function initStartMenu() {
  const startBtn = document.getElementById('start-btn');
  const startMenu = document.getElementById('start-menu');
  const searchInput = document.getElementById('start-search');
  const appList = document.getElementById('app-list');
  if (!startBtn || !startMenu || !searchInput || !appList) return;

  function renderApps(filter = '') {
    appList.innerHTML = '';
    const filterLower = filter.toLowerCase();
    Object.entries(Bos.apps).forEach(([id, app]) => {
      if (filter && !app.name.toLowerCase().includes(filterLower)) return;
      const item = document.createElement('div');
      item.className = 'app-item';
      const hasShortcut = Bos.desktopShortcuts.includes(id);
      item.innerHTML = `<div class="app-icon">${app.icon}</div><div class="app-name">${app.name}</div>` +
        `<button class="app-shortcut-btn" data-app="${id}" title="${hasShortcut ? '从桌面移除' : '发送到桌面'}">${hasShortcut ? '✓' : '+'}</button>`;
      
      item.querySelector('.app-shortcut-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        if (hasShortcut) {
          removeShortcutFromDesktop(id);
        } else {
          addShortcutToDesktop(id);
        }
        renderApps(filter);
      });
      
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('app-shortcut-btn')) return;
        openApp(id);
        startMenu.classList.remove('visible');
        searchInput.value = '';
        renderApps();
      });
      appList.appendChild(item);
    });
  }

  renderApps();
  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isVisible = startMenu.classList.contains('visible');
    startMenu.classList.toggle('visible');
    document.getElementById('notification-center')?.classList.remove('visible');
    if (!isVisible) {
      searchInput.value = '';
      renderApps();
      setTimeout(() => searchInput.focus(), 100);
    }
  });

  searchInput.addEventListener('input', () => renderApps(searchInput.value));
  document.addEventListener('click', (e) => {
    if (!startMenu.contains(e.target) && !startBtn.contains(e.target)) {
      startMenu.classList.remove('visible');
    }
  });
}

function initNotificationCenter() {
  const trayTime = document.getElementById('tray-time');
  const trayWifi = document.getElementById('tray-wifi');
  const trayVolume = document.getElementById('tray-volume');
  const nc = document.getElementById('notification-center');
  const volumeSlider = document.getElementById('volume-slider');
  if (!trayTime || !nc) return;

  if (volumeSlider) {
    volumeSlider.value = Bos.settings.volume;
    volumeSlider.addEventListener('input', () => {
      Bos.settings.volume = parseInt(volumeSlider.value);
      saveSettings();
    });
  }

  trayTime.addEventListener('click', (e) => {
    e.stopPropagation();
    nc.classList.toggle('visible');
    document.getElementById('start-menu')?.classList.remove('visible');
  });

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

function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'S') { e.preventDefault(); openApp('screenshot'); }
    if (e.ctrlKey && e.shiftKey && e.key === 'C') { e.preventDefault(); openApp('calculator'); }
    if (e.ctrlKey && e.shiftKey && e.key === 'T') { e.preventDefault(); openApp('terminal'); }
    if (e.ctrlKey && e.shiftKey && e.key === 'N') { e.preventDefault(); openApp('notepad'); }
    if (e.key === 'Escape') {
      document.getElementById('start-menu')?.classList.remove('visible');
      document.getElementById('notification-center')?.classList.remove('visible');
      document.getElementById('context-menu')?.classList.remove('visible');
    }
    if (e.ctrlKey && e.key === 'w') {
      e.preventDefault();
      if (Bos.activeWindowId) closeWindow(Bos.activeWindowId);
    }
  });
}

function initUI() {
  loadSettings();
  applyTheme();
  applyFontSize();
  // 应用已保存的强调色
  if (Bos.settings.accentColor) {
    applyAccentColor(Bos.settings.accentColor);
  }
  updateTime();
  setInterval(updateTime, 1000);
  initLockScreen();
  initDesktop();
  initStartMenu();
  initNotificationCenter();
  initContextMenu();
  initKeyboardShortcuts();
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
