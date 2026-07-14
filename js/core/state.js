/**
 * Bos Desktop OS - State Management
 * 全局状态管理
 */

const Bos = {
  windows: {},
  windowZIndex: 100,
  activeWindowId: null,
  openApps: new Set(),

  settings: {
    theme: 'light',
    fontSize: 15,
    accountName: 'Bynlk',
    volume: 70,
    lang: 'zh-CN',
    animations: true,
    transitions: true,
    taskbarPos: 'bottom',
    soundEnabled: true,
    saveHistory: true,
    autoSave: true,
    networkConnected: true,
    accentColor: '#4c72ff',
    avatar: 'B',
    showLockScreen: true,
    autoUnlock: false
  },

  stickyNotes: [''],

  // 桌面快捷方式（应用ID数组）
  desktopShortcuts: [],

  apps: {
    'my-computer': { name: '我的电脑', icon: 'my-computer', width: 720, height: 500, keywords: ['文件', 'files', 'finder', 'computer'] },
    'browser':     { name: '浏览器', icon: 'browser', width: 900, height: 600, keywords: ['browser', 'web', '网页', '搜索'] },
    'settings':    { name: '设置', icon: 'settings', width: 720, height: 500, keywords: ['settings', '偏好', '主题', '系统'] },
    'calculator':  { name: '计算器', icon: 'calculator', width: 320, height: 460, keywords: ['calculator', 'calc', '数学', '计算'] },
    'sticky':      { name: '便签', icon: 'sticky', width: 360, height: 440, keywords: ['notes', 'memo', '记录', '笔记'] },
    'terminal':    { name: '终端', icon: 'terminal', width: 660, height: 440, keywords: ['terminal', 'shell', '命令', '开发'] },
    'weather':     { name: '天气', icon: 'weather', width: 380, height: 420, keywords: ['weather', 'forecast', '温度', '城市'] },
    'clock':       { name: '时钟', icon: 'clock', width: 340, height: 400, keywords: ['clock', 'stopwatch', '秒表', '时间'] },
    'calendar':    { name: '日历', icon: 'calendar', width: 420, height: 460, keywords: ['calendar', 'date', '日期', '月份'] },
    'notepad':     { name: '记事本', icon: 'notepad', width: 640, height: 480, keywords: ['notepad', 'editor', '文本', '文档'] },
    'monitor':     { name: '系统监视', icon: 'monitor', width: 520, height: 420, keywords: ['monitor', 'cpu', 'memory', '性能'] },
    'screenshot':  { name: '截图', icon: 'screenshot', width: 420, height: 330, keywords: ['screenshot', 'capture', '屏幕'] },
    'todo':        { name: '待办事项', icon: 'todo', width: 420, height: 480, keywords: ['todo', 'tasks', '任务', '清单'] },
    'colorpicker': { name: '颜色选择', icon: 'colorpicker', width: 340, height: 330, keywords: ['color', 'picker', 'hex', 'rgb'] },
    'base64':      { name: 'Base64', icon: 'base64', width: 440, height: 390, keywords: ['encode', 'decode', '编码', '解码'] },
    'json':        { name: 'JSON', icon: 'json', width: 540, height: 440, keywords: ['formatter', '格式化', 'developer', '开发'] },
    'regex':       { name: '正则测试', icon: 'regex', width: 490, height: 430, keywords: ['regex', 'regexp', '表达式', '匹配'] },
    'markdown':    { name: 'Markdown', icon: 'markdown', width: 760, height: 490, keywords: ['md', 'preview', '预览', '编辑器'] },
    'timer':       { name: '倒计时', icon: 'timer', width: 350, height: 380, keywords: ['timer', 'countdown', '计时'] },
    'random':      { name: '随机数', icon: 'random', width: 340, height: 330, keywords: ['random', 'number', '生成'] },
    'flip':        { name: '硬币', icon: 'flip', width: 320, height: 330, keywords: ['coin', 'flip', '随机'] }
  },

  fileSystem: {
    'root': {
      '文档': { type: 'folder', children: {
        '项目文档': { type: 'folder', children: {
          '需求分析.pdf': { type: 'file' },
          '设计稿.fig': { type: 'file' },
          '开发计划.md': { type: 'file' }
        }},
        '会议记录.docx': { type: 'file' },
        'README.md': { type: 'file' }
      }},
      '下载': { type: 'folder', children: {
        'installer.exe': { type: 'file' },
        'photo.jpg': { type: 'file' },
        'archive.zip': { type: 'file' }
      }},
      '图片': { type: 'folder', children: {
        '度假照片': { type: 'folder', children: {
          'beach.jpg': { type: 'file' },
          'sunset.jpg': { type: 'file' }
        }},
        '截图': { type: 'folder', children: {} }
      }},
      '音乐': { type: 'folder', children: {} },
      'README.md': { type: 'file', content: '# Bos Liquid Desktop\n\n欢迎使用 Bos 液态玻璃桌面工作区。\n\n## 特性\n- 21 个可用应用\n- Refractive Liquid Glass 材质\n- Spotlight 与键盘导航\n- 安全的本地持久化\n- 桌面和移动端响应式布局\n\n## 快捷键\n- Ctrl+Shift+C: 计算器\n- Ctrl+Shift+T: 终端\n- Ctrl+Shift+N: 记事本\n- Ctrl+Shift+S: 截图\n- Ctrl+W: 关闭窗口\n- Esc: 关闭菜单\n\n开发者: Bynlk\n版本: 2.1.0' }
    }
  }
};

// 国际化翻译
const i18n = {
  'zh-CN': {
    // 锁屏
    lockSubtitle: 'By Bynlk',
    unlockHint: '点击任意位置解锁',
    // 任务栏
    startTitle: '开始',
    // 开始菜单
    searchPlaceholder: '搜索应用...',
    // 右键菜单
    refreshDesktop: '刷新桌面',
    showSettings: '显示设置',
    aboutBos: '关于 Bos',
    // 设置
    settingsTheme: '主题',
    settingsDisplay: '显示',
    settingsSound: '声音',
    settingsAccount: '账户',
    settingsPrivacy: '隐私',
    settingsSystem: '系统',
    settingsShortcuts: '快捷键',
    settingsAbout: '关于',
    // 主题
    themeTitle: '主题',
    appearanceMode: '外观模式',
    selectTheme: '选择主题',
    lightMode: '亮色',
    darkMode: '暗色',
    accentColor: '强调色',
    selectAccent: '选择强调色',
    // 显示
    displayTitle: '显示',
    font: '字体',
    fontSize: '字体大小',
    animation: '动画',
    windowAnimation: '窗口动画',
    transitionEffect: '过渡效果',
    taskbar: '任务栏',
    taskbarPosition: '任务栏位置',
    bottom: '底部',
    top: '顶部',
    // 声音
    soundTitle: '声音',
    volume: '音量',
    systemVolume: '系统音量',
    notificationSound: '提示音',
    // 账户
    accountTitle: '账户',
    personalInfo: '个人信息',
    accountName: '账户名称',
    avatar: '头像',
    // 隐私
    privacyTitle: '隐私',
    data: '数据',
    saveHistory: '保存最近使用记录',
    autoSaveNotes: '自动保存便签',
    clearAllData: '清除所有本地数据',
    clearAllDataConfirm: '确定要清除所有本地数据吗？此操作不可恢复。',
    clear: '清除',
    // 系统
    systemTitle: '系统',
    startup: '启动',
    showLockScreen: '显示锁屏',
    autoUnlock: '自动解锁(点击解锁)',
    language: '语言',
    systemLanguage: '系统语言',
    chinese: '简体中文',
    english: 'English',
    storage: '存储',
    usedStorage: '已使用存储',
    // 快捷键
    shortcutsTitle: '快捷键',
    systemShortcuts: '系统快捷键',
    openCalculator: '打开计算器',
    openTerminal: '打开终端',
    openNotepad: '打开记事本',
    screenshot: '截图',
    closeWindow: '关闭窗口',
    closeMenu: '关闭菜单',
    minimizeWindow: '最小化',
    maximizeWindow: '最大化',
    // 关于
    aboutTitle: '关于',
    version: '版本 2.1.0',
    aboutDesc1: 'Bos 是由 Bynlk 开发的桌面操作系统模拟',
    aboutDesc2: '极简设计 · 流畅交互 · 纯前端实现',
    developer: '开发者：Bynlk',
    techStack: '技术栈：HTML / CSS / JavaScript',
    designStyle: '设计风格：Liquid Glass',
    // 通知中心
    notificationCenter: '通知中心',
    noNotifications: '无新通知',
    // 桌面图标
    myComputer: '我的电脑',
    browser: '浏览器',
    settings: '设置',
    // 通用
    calculating: '计算中...'
  },
  'en-US': {
    // Lock screen
    lockSubtitle: 'By Bynlk',
    unlockHint: 'Click anywhere to unlock',
    // Taskbar
    startTitle: 'Start',
    // Start menu
    searchPlaceholder: 'Search apps...',
    // Context menu
    refreshDesktop: 'Refresh desktop',
    showSettings: 'Show settings',
    aboutBos: 'About Bos',
    // Settings
    settingsTheme: 'Theme',
    settingsDisplay: 'Display',
    settingsSound: 'Sound',
    settingsAccount: 'Account',
    settingsPrivacy: 'Privacy',
    settingsSystem: 'System',
    settingsShortcuts: 'Shortcuts',
    settingsAbout: 'About',
    // Theme
    themeTitle: 'Theme',
    appearanceMode: 'Appearance Mode',
    selectTheme: 'Select Theme',
    lightMode: 'Light',
    darkMode: 'Dark',
    accentColor: 'Accent Color',
    selectAccent: 'Select Accent Color',
    // Display
    displayTitle: 'Display',
    font: 'Font',
    fontSize: 'Font Size',
    animation: 'Animation',
    windowAnimation: 'Window Animation',
    transitionEffect: 'Transition Effect',
    taskbar: 'Taskbar',
    taskbarPosition: 'Taskbar Position',
    bottom: 'Bottom',
    top: 'Top',
    // Sound
    soundTitle: 'Sound',
    volume: 'Volume',
    systemVolume: 'System Volume',
    notificationSound: 'Notification Sound',
    // Account
    accountTitle: 'Account',
    personalInfo: 'Personal Info',
    accountName: 'Account Name',
    avatar: 'Avatar',
    // Privacy
    privacyTitle: 'Privacy',
    data: 'Data',
    saveHistory: 'Save Recent Apps',
    autoSaveNotes: 'Auto Save Notes',
    clearAllData: 'Clear All Local Data',
    clearAllDataConfirm: 'Are you sure you want to clear all local data? This action cannot be undone.',
    clear: 'Clear',
    // System
    systemTitle: 'System',
    startup: 'Startup',
    showLockScreen: 'Show Lock Screen',
    autoUnlock: 'Auto Unlock (Click to unlock)',
    language: 'Language',
    systemLanguage: 'System Language',
    chinese: '简体中文',
    english: 'English',
    storage: 'Storage',
    usedStorage: 'Used Storage',
    // Shortcuts
    shortcutsTitle: 'Shortcuts',
    systemShortcuts: 'System Shortcuts',
    openCalculator: 'Open Calculator',
    openTerminal: 'Open Terminal',
    openNotepad: 'Open Notepad',
    screenshot: 'Screenshot',
    closeWindow: 'Close Window',
    closeMenu: 'Close Menu',
    minimizeWindow: 'Minimize',
    maximizeWindow: 'Maximize',
    // About
    aboutTitle: 'About',
    version: 'Version 2.1.0',
    aboutDesc1: 'Bos is a desktop OS simulation developed by Bynlk',
    aboutDesc2: 'Minimalist Design · Smooth Interaction · Pure Frontend',
    developer: 'Developer: Bynlk',
    techStack: 'Tech Stack: HTML / CSS / JavaScript',
    designStyle: 'Design Style: Claude Style',
    // Notification Center
    notificationCenter: 'Notification Center',
    noNotifications: 'No new notifications',
    // Desktop icons
    myComputer: 'My Computer',
    browser: 'Browser',
    settings: 'Settings',
    // Common
    calculating: 'Calculating...'
  }
};

// 获取翻译文本
function t(key) {
  const lang = Bos.settings.lang || 'zh-CN';
  return (i18n[lang] && i18n[lang][key]) || (i18n['zh-CN'] && i18n['zh-CN'][key]) || key;
}

// 工具函数
function loadSettings() {
  const saved = BosDesktopUtils.parseStoredObject(localStorage.getItem('bos-settings'), {});
  Object.keys(Bos.settings).forEach(function(key) {
    if (Object.prototype.hasOwnProperty.call(saved, key) && typeof saved[key] === typeof Bos.settings[key]) {
      Bos.settings[key] = saved[key];
    }
  });
  Bos.settings.fontSize = Math.min(20, Math.max(12, Bos.settings.fontSize));
  Bos.settings.volume = Math.min(100, Math.max(0, Bos.settings.volume));
  Bos.settings.theme = Bos.settings.theme === 'dark' ? 'dark' : 'light';
  Bos.settings.taskbarPos = Bos.settings.taskbarPos === 'top' ? 'top' : 'bottom';
  Bos.settings.lang = Bos.settings.lang === 'en-US' ? 'en-US' : 'zh-CN';
  Bos.stickyNotes = BosDesktopUtils.parseStoredArray(
    localStorage.getItem('bos-sticky-notes'),
    [''],
    function(note) { return typeof note === 'string'; }
  );
  if (!Bos.stickyNotes.length) Bos.stickyNotes = [''];
}

function saveSettings() {
  try { localStorage.setItem('bos-settings', JSON.stringify(Bos.settings)); }
  catch (e) { console.warn('Failed to save settings:', e); }
}

function saveStickyNotes() {
  try { localStorage.setItem('bos-sticky-notes', JSON.stringify(Bos.stickyNotes)); }
  catch (e) { console.warn('Failed to save sticky notes:', e); }
}

function getFileIcon(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  const iconMap = {
    'md': '📝', 'pdf': '📕', 'docx': '📄', 'doc': '📄',
    'fig': '🎨', 'exe': '⚙️', 'zip': '📦',
    'jpg': '🖼️', 'jpeg': '🖼️', 'png': '🖼️', 'gif': '🖼️',
    'txt': '📄', 'js': '📜', 'html': '🌐', 'css': '🎨'
  };
  return iconMap[ext] || '📄';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
