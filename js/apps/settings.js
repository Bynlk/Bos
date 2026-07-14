/**
 * Bos Desktop OS - Settings Application
 * 设置应用 - 增强版
 */

function renderSettings(container) {
  function navAppIcon(id) { return '<span class="settings-nav-symbol">' + getAppIconMarkup(id) + '</span>'; }
  function navSystemIcon(id) { return '<span class="settings-nav-symbol">' + BosIcons.systemIconSvg(id) + '</span>'; }
  container.innerHTML = '<div class="settings-app">' +
    '<div class="settings-nav">' +
      '<button type="button" class="nav-item active" data-section="theme">' + navAppIcon('colorpicker') + t('settingsTheme') + '</button>' +
      '<button type="button" class="nav-item" data-section="display">' + navAppIcon('monitor') + t('settingsDisplay') + '</button>' +
      '<button type="button" class="nav-item" data-section="sound">' + navSystemIcon('volume') + t('settingsSound') + '</button>' +
      '<button type="button" class="nav-item" data-section="account">' + navAppIcon('my-computer') + t('settingsAccount') + '</button>' +
      '<button type="button" class="nav-item" data-section="privacy">' + navAppIcon('settings') + t('settingsPrivacy') + '</button>' +
      '<button type="button" class="nav-item" data-section="system">' + navAppIcon('settings') + t('settingsSystem') + '</button>' +
      '<button type="button" class="nav-item" data-section="shortcuts">' + navAppIcon('terminal') + t('settingsShortcuts') + '</button>' +
      '<button type="button" class="nav-item" data-section="about">' + navSystemIcon('info') + t('settingsAbout') + '</button>' +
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
                '<button type="button" class="accent-dot' + (Bos.settings.accentColor === '#d4a574' ? ' active' : '') + '" aria-label="暖金色" data-color="#d4a574" style="--dot-color:#d4a574"></button>' +
                '<button type="button" class="accent-dot' + (Bos.settings.accentColor === '#4c72ff' ? ' active' : '') + '" aria-label="蓝色" data-color="#4c72ff" style="--dot-color:#4c72ff"></button>' +
                '<button type="button" class="accent-dot' + (Bos.settings.accentColor === '#22c55e' ? ' active' : '') + '" aria-label="绿色" data-color="#22c55e" style="--dot-color:#22c55e"></button>' +
                '<button type="button" class="accent-dot' + (Bos.settings.accentColor === '#ef4444' ? ' active' : '') + '" aria-label="红色" data-color="#ef4444" style="--dot-color:#ef4444"></button>' +
                '<button type="button" class="accent-dot' + (Bos.settings.accentColor === '#8b5cf6' ? ' active' : '') + '" aria-label="紫色" data-color="#8b5cf6" style="--dot-color:#8b5cf6"></button>' +
                '<button type="button" class="accent-dot' + (Bos.settings.accentColor === '#ec4899' ? ' active' : '') + '" aria-label="粉色" data-color="#ec4899" style="--dot-color:#ec4899"></button>' +
              '</div>' +
            '</div></div>' +
          '</div>';
        contentArea.querySelectorAll('.theme-toggle button').forEach(function(btn) {
          btn.addEventListener('click', function() {
            Bos.settings.theme = btn.dataset.theme;
            applyTheme();
            saveSettings();
            notifyBosDataChange({ type: 'settings', key: 'theme' });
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
            notifyBosDataChange({ type: 'settings', key: 'accentColor' });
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
          notifyBosDataChange({ type: 'settings', key: 'fontSize' });
        });
        contentArea.querySelector('#anim-toggle').addEventListener('change', function(e) {
          Bos.settings.animations = e.target.checked;
          applyMotionSettings();
          saveSettings();
        });
        contentArea.querySelector('#transition-toggle').addEventListener('change', function(e) {
          Bos.settings.transitions = e.target.checked;
          applyMotionSettings();
          saveSettings();
        });
        contentArea.querySelector('#taskbar-pos').addEventListener('change', function(e) {
          Bos.settings.taskbarPos = e.target.value;
          document.body.classList.toggle('dock-top', e.target.value === 'top');
          saveSettings();
          notifyBosDataChange({ type: 'settings', key: 'taskbarPos' });
        });
        document.body.classList.toggle('dock-top', Bos.settings.taskbarPos === 'top');
        break;

      case 'sound':
        contentArea.innerHTML = '<h2>' + t('soundTitle') + '</h2>' +
          '<div class="settings-section">' +
            '<h3>' + t('volume') + '</h3>' +
            '<div class="settings-card">' +
              '<div class="setting-row">' +
                '<label>' + t('systemVolume') + '</label>' +
                '<div class="control">' +
                  '<input type="range" min="0" max="100" value="' + Bos.settings.volume + '" id="settings-volume-slider" data-volume-control>' +
                  '<span id="volume-value" data-volume-output style="min-width:40px;text-align:right;font-size:var(--font-size-sm);color:var(--text-secondary)">' + Bos.settings.volume + '%</span>' +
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
        var volSlider = contentArea.querySelector('#settings-volume-slider');
        var volValue = contentArea.querySelector('#volume-value');
        volSlider.addEventListener('input', function() {
          Bos.settings.volume = parseInt(volSlider.value);
          updateVolumeControls();
          saveSettings();
          notifyBosDataChange({ type: 'settings', key: 'volume' });
        });
        contentArea.querySelector('#sound-toggle').addEventListener('change', function(e) {
          Bos.settings.soundEnabled = e.target.checked;
          saveSettings();
          if (e.target.checked) playFeedbackTone();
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
                  '<input type="text" class="text-input" id="account-name-input" placeholder="输入名称">' +
                '</div>' +
              '</div>' +
              '<div class="setting-row">' +
                '<label>' + t('avatar') + '</label>' +
                '<div class="control">' +
                  '<div class="avatar-preview" id="avatar-preview"></div>' +
                  '<select class="text-input" id="avatar-select" style="width:100px">' +
                    '<option value="B">B</option>' +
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
        var accountNameInput = contentArea.querySelector('#account-name-input');
        var avatarSelect = contentArea.querySelector('#avatar-select');
        var avatarPreview = contentArea.querySelector('#avatar-preview');
        var allowedAvatars = ['B', '👤', '😊', '😎', '🤖', '🐱', '🦊'];
        accountNameInput.value = Bos.settings.accountName;
        avatarSelect.value = allowedAvatars.includes(Bos.settings.avatar) ? Bos.settings.avatar : 'B';
        avatarPreview.textContent = avatarSelect.value;
        accountNameInput.addEventListener('change', function(e) {
          Bos.settings.accountName = e.target.value.trim() || 'Bynlk';
          saveSettings();
          // 更新锁屏界面
          if (typeof updateLockScreenAccount === 'function') {
            updateLockScreenAccount();
          }
          notifyBosDataChange({ type: 'settings', key: 'accountName' });
        });
        avatarSelect.addEventListener('change', function(e) {
          Bos.settings.avatar = e.target.value;
          avatarPreview.textContent = e.target.value;
          saveSettings();
          // 更新锁屏界面
          if (typeof updateLockScreenAccount === 'function') {
            updateLockScreenAccount();
          }
          notifyBosDataChange({ type: 'settings', key: 'avatar' });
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
          if (!e.target.checked) {
            ShellState.recentApps = [];
            localStorage.removeItem('bos-recent-apps');
          }
          saveSettings();
        });
        contentArea.querySelector('#autosave-toggle').addEventListener('change', function(e) {
          Bos.settings.autoSave = e.target.checked;
          saveSettings();
        });
        contentArea.querySelector('#clear-data-btn').addEventListener('click', function() {
          showBosDialog(contentArea, {
            title: t('clearAllData'), message: t('clearAllDataConfirm'), confirmLabel: t('clear'), danger: true,
            onConfirm: function() { localStorage.clear(); location.reload(); return true; }
          });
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
