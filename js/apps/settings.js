/**
 * Bos Desktop OS - Settings Application
 * 设置应用 - 增强版
 */

function renderSettings(container) {
  container.innerHTML = '<div class="settings-app">' +
    '<div class="settings-nav">' +
      '<div class="nav-item active" data-section="theme"><span>🎨</span> ' + t('settingsTheme') + '</div>' +
      '<div class="nav-item" data-section="display"><span>🖥️</span> ' + t('settingsDisplay') + '</div>' +
      '<div class="nav-item" data-section="sound"><span>🔊</span> ' + t('settingsSound') + '</div>' +
      '<div class="nav-item" data-section="account"><span>👤</span> ' + t('settingsAccount') + '</div>' +
      '<div class="nav-item" data-section="privacy"><span>🔒</span> ' + t('settingsPrivacy') + '</div>' +
      '<div class="nav-item" data-section="system"><span>⚙️</span> ' + t('settingsSystem') + '</div>' +
      '<div class="nav-item" data-section="shortcuts"><span>⌨️</span> ' + t('settingsShortcuts') + '</div>' +
      '<div class="nav-item" data-section="about"><span>ℹ️</span> ' + t('settingsAbout') + '</div>' +
    '</div>' +
    '<div class="settings-content" id="settings-content"></div>' +
  '</div>';

  var navItems = container.querySelectorAll('.nav-item');
  var contentArea = container.querySelector('#settings-content');

  function showSection(section) {
    navItems.forEach(function(n) { n.classList.remove('active'); });
    var activeNav = container.querySelector('[data-section="' + section + '"]');
    if (activeNav) activeNav.classList.add('active');

    switch (section) {
      case 'theme':
        contentArea.innerHTML = '<h2>' + t('themeTitle') + '</h2>' +
          '<div class="settings-section">' +
            '<h3>' + t('appearanceMode') + '</h3>' +
            '<div class="settings-card"><div class="setting-row">' +
              '<label>' + t('selectTheme') + '</label>' +
              '<div class="theme-toggle">' +
                '<button class="' + (Bos.settings.theme === 'light' ? 'active' : '') + '" data-theme="light">' + t('lightMode') + '</button>' +
                '<button class="' + (Bos.settings.theme === 'dark' ? 'active' : '') + '" data-theme="dark">' + t('darkMode') + '</button>' +
              '</div>' +
            '</div></div>' +
          '</div>' +
          '<div class="settings-section">' +
            '<h3>' + t('accentColor') + '</h3>' +
            '<div class="settings-card"><div class="setting-row">' +
              '<label>' + t('selectAccent') + '</label>' +
              '<div class="accent-colors">' +
                '<span class="accent-dot active" data-color="#d4a574" style="background:#d4a574"></span>' +
                '<span class="accent-dot" data-color="#2563eb" style="background:#2563eb"></span>' +
                '<span class="accent-dot" data-color="#22c55e" style="background:#22c55e"></span>' +
                '<span class="accent-dot" data-color="#ef4444" style="background:#ef4444"></span>' +
                '<span class="accent-dot" data-color="#8b5cf6" style="background:#8b5cf6"></span>' +
                '<span class="accent-dot" data-color="#ec4899" style="background:#ec4899"></span>' +
              '</div>' +
            '</div></div>' +
          '</div>';
        contentArea.querySelectorAll('.theme-toggle button').forEach(function(btn) {
          btn.addEventListener('click', function() {
            Bos.settings.theme = btn.dataset.theme;
            applyTheme();
            saveSettings();
            contentArea.querySelectorAll('.theme-toggle button').forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
          });
        });
        contentArea.querySelectorAll('.accent-dot').forEach(function(dot) {
          dot.addEventListener('click', function() {
            var color = dot.dataset.color;
            applyAccentColor(color);
            Bos.settings.accentColor = color;
            saveSettings();
            contentArea.querySelectorAll('.accent-dot').forEach(function(d) { d.classList.remove('active'); });
            dot.classList.add('active');
          });
        });
        // 应用已保存的强调色
        if (Bos.settings.accentColor) {
          applyAccentColor(Bos.settings.accentColor);
        }
        break;

      case 'display':
        contentArea.innerHTML = '<h2>' + t('displayTitle') + '</h2>' +
          '<div class="settings-section">' +
            '<h3>' + t('font') + '</h3>' +
            '<div class="settings-card"><div class="setting-row">' +
              '<label>' + t('fontSize') + '</label>' +
              '<div class="control">' +
                '<input type="range" min="12" max="20" value="' + Bos.settings.fontSize + '" id="font-size-slider">' +
                '<span id="font-size-value" style="min-width:40px;text-align:right;font-size:var(--font-size-sm);color:var(--text-secondary)">' + Bos.settings.fontSize + 'px</span>' +
              '</div>' +
            '</div></div>' +
          '</div>' +
          '<div class="settings-section">' +
            '<h3>' + t('animation') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('windowAnimation') + '</label>' +
                '<div class="toggle-switch">' +
                  '<input type="checkbox" id="anim-toggle" ' + (Bos.settings.animations !== false ? 'checked' : '') + '>' +
                  '<label for="anim-toggle" class="toggle-label"></label>' +
                '</div>' +
              '</div>' +
              '<div class="setting-row">' +
                '<label>' + t('transitionEffect') + '</label>' +
                '<div class="toggle-switch">' +
                  '<input type="checkbox" id="transition-toggle" ' + (Bos.settings.transitions !== false ? 'checked' : '') + '>' +
                  '<label for="transition-toggle" class="toggle-label"></label>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="settings-section">' +
            '<h3>' + t('taskbar') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('taskbarPosition') + '</label>' +
                '<select class="text-input" id="taskbar-pos" style="width:120px">' +
                  '<option value="bottom"' + (Bos.settings.taskbarPos !== 'top' ? ' selected' : '') + '>' + t('bottom') + '</option>' +
                  '<option value="top"' + (Bos.settings.taskbarPos === 'top' ? ' selected' : '') + '>' + t('top') + '</option>' +
                '</select>' +
              '</div>' +
            '</div>' +
          '</div>';
        var slider = contentArea.querySelector('#font-size-slider');
        var valueEl = contentArea.querySelector('#font-size-value');
        slider.addEventListener('input', function() {
          Bos.settings.fontSize = parseInt(slider.value);
          valueEl.textContent = slider.value + 'px';
          applyFontSize();
          saveSettings();
        });
        contentArea.querySelector('#anim-toggle').addEventListener('change', function(e) {
          Bos.settings.animations = e.target.checked;
          saveSettings();
        });
        contentArea.querySelector('#transition-toggle').addEventListener('change', function(e) {
          Bos.settings.transitions = e.target.checked;
          saveSettings();
        });
        contentArea.querySelector('#taskbar-pos').addEventListener('change', function(e) {
          Bos.settings.taskbarPos = e.target.value;
          var taskbar = document.getElementById('taskbar');
          var desktop = document.getElementById('desktop');
          if (taskbar && desktop) {
            if (e.target.value === 'top') {
              taskbar.style.top = '0';
              taskbar.style.bottom = 'auto';
              desktop.style.top = '48px';
              desktop.style.bottom = '0';
            } else {
              taskbar.style.top = 'auto';
              taskbar.style.bottom = '0';
              desktop.style.top = '0';
              desktop.style.bottom = '48px';
            }
          }
          saveSettings();
        });
        // 应用已保存的任务栏设置
        var taskbar = document.getElementById('taskbar');
        var desktop = document.getElementById('desktop');
        if (taskbar && desktop) {
          if (Bos.settings.taskbarPos === 'top') {
            taskbar.style.top = '0';
            taskbar.style.bottom = 'auto';
            desktop.style.top = '48px';
            desktop.style.bottom = '0';
          }
        }
        break;

      case 'sound':
        contentArea.innerHTML = '<h2>' + t('soundTitle') + '</h2>' +
          '<div class="settings-section">' +
            '<h3>' + t('volume') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('systemVolume') + '</label>' +
                '<div class="control">' +
                  '<input type="range" min="0" max="100" value="' + Bos.settings.volume + '" id="volume-slider">' +
                  '<span id="volume-value" style="min-width:40px;text-align:right;font-size:var(--font-size-sm);color:var(--text-secondary)">' + Bos.settings.volume + '%</span>' +
                '</div>' +
              '</div>' +
              '<div class="setting-row">' +
                '<label>' + t('notificationSound') + '</label>' +
                '<div class="toggle-switch">' +
                  '<input type="checkbox" id="sound-toggle" ' + (Bos.settings.soundEnabled !== false ? 'checked' : '') + '>' +
                  '<label for="sound-toggle" class="toggle-label"></label>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
        var volSlider = contentArea.querySelector('#volume-slider');
        var volValue = contentArea.querySelector('#volume-value');
        volSlider.addEventListener('input', function() {
          Bos.settings.volume = parseInt(volSlider.value);
          volValue.textContent = volSlider.value + '%';
          saveSettings();
        });
        contentArea.querySelector('#sound-toggle').addEventListener('change', function(e) {
          Bos.settings.soundEnabled = e.target.checked;
          saveSettings();
        });
        break;

      case 'account':
        contentArea.innerHTML = '<h2>' + t('accountTitle') + '</h2>' +
          '<div class="settings-section">' +
            '<h3>' + t('personalInfo') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('accountName') + '</label>' +
                '<div class="control">' +
                  '<input type="text" class="text-input" value="' + escapeHtml(Bos.settings.accountName) + '" id="account-name-input" placeholder="输入名称">' +
                '</div>' +
              '</div>' +
              '<div class="setting-row">' +
                '<label>' + t('avatar') + '</label>' +
                '<div class="control">' +
                  '<div class="avatar-preview" id="avatar-preview">' + (Bos.settings.avatar || '👤') + '</div>' +
                  '<select class="text-input" id="avatar-select" style="width:100px">' +
                    '<option value="👤">👤</option>' +
                    '<option value="😊">😊</option>' +
                    '<option value="😎">😎</option>' +
                    '<option value="🤖">🤖</option>' +
                    '<option value="🐱">🐱</option>' +
                    '<option value="🦊">🦊</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
        contentArea.querySelector('#account-name-input').addEventListener('change', function(e) {
          Bos.settings.accountName = e.target.value.trim() || 'Bynlk';
          saveSettings();
          // 更新锁屏界面
          if (typeof updateLockScreenAccount === 'function') {
            updateLockScreenAccount();
          }
        });
        contentArea.querySelector('#avatar-select').addEventListener('change', function(e) {
          Bos.settings.avatar = e.target.value;
          document.getElementById('avatar-preview').textContent = e.target.value;
          saveSettings();
          // 更新锁屏界面
          if (typeof updateLockScreenAccount === 'function') {
            updateLockScreenAccount();
          }
        });
        break;

      case 'privacy':
        contentArea.innerHTML = '<h2>' + t('privacyTitle') + '</h2>' +
          '<div class="settings-section">' +
            '<h3>' + t('data') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('saveHistory') + '</label>' +
                '<div class="toggle-switch">' +
                  '<input type="checkbox" id="history-toggle" ' + (Bos.settings.saveHistory !== false ? 'checked' : '') + '>' +
                  '<label for="history-toggle" class="toggle-label"></label>' +
                '</div>' +
              '</div>' +
              '<div class="setting-row">' +
                '<label>' + t('autoSaveNotes') + '</label>' +
                '<div class="toggle-switch">' +
                  '<input type="checkbox" id="autosave-toggle" ' + (Bos.settings.autoSave !== false ? 'checked' : '') + '>' +
                  '<label for="autosave-toggle" class="toggle-label"></label>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="settings-section">' +
            '<h3>' + t('clearAllData') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('clearAllData') + '</label>' +
                '<button class="danger-btn" id="clear-data-btn">' + t('clear') + '</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        contentArea.querySelector('#history-toggle').addEventListener('change', function(e) {
          Bos.settings.saveHistory = e.target.checked;
          saveSettings();
        });
        contentArea.querySelector('#autosave-toggle').addEventListener('change', function(e) {
          Bos.settings.autoSave = e.target.checked;
          saveSettings();
        });
        contentArea.querySelector('#clear-data-btn').addEventListener('click', function() {
          if (confirm(t('clearAllDataConfirm'))) {
            localStorage.clear();
            location.reload();
          }
        });
        break;

      case 'system':
        contentArea.innerHTML = '<h2>' + t('systemTitle') + '</h2>' +
          '<div class="settings-section">' +
            '<h3>' + t('startup') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('showLockScreen') + '</label>' +
                '<div class="toggle-switch">' +
                  '<input type="checkbox" id="lockscreen-toggle" ' + (Bos.settings.showLockScreen !== false ? 'checked' : '') + '>' +
                  '<label for="lockscreen-toggle" class="toggle-label"></label>' +
                '</div>' +
              '</div>' +
              '<div class="setting-row">' +
                '<label>' + t('autoUnlock') + '</label>' +
                '<div class="toggle-switch">' +
                  '<input type="checkbox" id="autounlock-toggle" ' + (Bos.settings.autoUnlock ? 'checked' : '') + '>' +
                  '<label for="autounlock-toggle" class="toggle-label"></label>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="settings-section">' +
            '<h3>' + t('language') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('systemLanguage') + '</label>' +
                '<select class="text-input" id="lang-select" style="width:120px">' +
                  '<option value="zh-CN"' + (Bos.settings.lang !== 'en-US' ? ' selected' : '') + '>' + t('chinese') + '</option>' +
                  '<option value="en-US"' + (Bos.settings.lang === 'en-US' ? ' selected' : '') + '>' + t('english') + '</option>' +
                '</select>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="settings-section">' +
            '<h3>' + t('storage') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('usedStorage') + '</label>' +
                '<span style="font-size:var(--font-size-sm);color:var(--text-secondary)" id="storage-used">' + t('calculating') + '</span>' +
              '</div>' +
            '</div>' +
          '</div>';
        contentArea.querySelector('#lockscreen-toggle').addEventListener('change', function(e) {
          Bos.settings.showLockScreen = e.target.checked;
          saveSettings();
        });
        contentArea.querySelector('#autounlock-toggle').addEventListener('change', function(e) {
          Bos.settings.autoUnlock = e.target.checked;
          saveSettings();
        });
        contentArea.querySelector('#lang-select').addEventListener('change', function(e) {
          Bos.settings.lang = e.target.value;
          saveSettings();
          // 刷新页面以应用语言更改
          location.reload();
        });
        // 计算存储使用量
        var totalSize = 0;
        for (var key in localStorage) {
          if (localStorage.hasOwnProperty(key)) {
            totalSize += localStorage[key].length * 2; // UTF-16
          }
        }
        var sizeText = totalSize < 1024 ? totalSize + ' B' : (totalSize / 1024).toFixed(2) + ' KB';
        var storageEl = contentArea.querySelector('#storage-used');
        if (storageEl) storageEl.textContent = sizeText;
        break;

      case 'shortcuts':
        contentArea.innerHTML = '<h2>' + t('shortcutsTitle') + '</h2>' +
          '<div class="settings-section">' +
            '<h3>' + t('systemShortcuts') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row"><label>' + t('openCalculator') + '</label><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>C</kbd></div>' +
              '<div class="setting-row"><label>' + t('openTerminal') + '</label><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd></div>' +
              '<div class="setting-row"><label>' + t('openNotepad') + '</label><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>N</kbd></div>' +
              '<div class="setting-row"><label>' + t('screenshot') + '</label><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd></div>' +
              '<div class="setting-row"><label>' + t('closeWindow') + '</label><kbd>Ctrl</kbd> + <kbd>W</kbd></div>' +
              '<div class="setting-row"><label>' + t('closeMenu') + '</label><kbd>Esc</kbd></div>' +
            '</div>' +
          '</div>';
        break;

      case 'about':
        contentArea.innerHTML = '<div class="about-page">' +
          '<div class="about-logo">Bos</div>' +
          '<div class="about-version">' + t('version') + '</div>' +
          '<div class="about-info">' +
            '<p>' + t('aboutDesc1') + '</p>' +
            '<p>' + t('aboutDesc2') + '</p><br>' +
            '<p>' + t('developer') + '</p>' +
            '<p>' + t('techStack') + '</p>' +
            '<p>' + t('designStyle') + '</p><br>' +
            '<p style="color:var(--text-tertiary);font-size:var(--font-size-xs)">© 2024 Bynlk. All rights reserved.</p>' +
          '</div></div>';
        break;
    }
  }

  navItems.forEach(function(item) {
    item.addEventListener('click', function() { showSection(item.dataset.section); });
  });

  showSection('theme');
}
