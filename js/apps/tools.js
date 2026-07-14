/**
 * Bos Desktop OS - Tools Applications
 * 所有工具类应用
 */

// 文件管理器 - 支持创建文件和文件夹
function renderFileManager(container) {
  var currentPath = ['root'];
  
  function getCurrentDir() {
    return BosDesktopUtils.getFileSystemDirectory(Bos.fileSystem, currentPath) || {};
  }
  
  function saveFileSystem() {
    try { localStorage.setItem('bos-filesystem', JSON.stringify(Bos.fileSystem)); }
    catch (e) { console.warn('Failed to save filesystem:', e); }
  }
  
  function loadFileSystem() {
    var fallback = Bos.fileSystem;
    var parsed = BosDesktopUtils.parseStoredObject(localStorage.getItem('bos-filesystem'), fallback);
    Bos.fileSystem = parsed.root && typeof parsed.root === 'object' && !Array.isArray(parsed.root) ? parsed : fallback;
  }
  
  // 加载保存的文件系统
  loadFileSystem();
  
  function render() {
    var dir = getCurrentDir();
    var pathNames = currentPath.map(function(p) { return p === 'root' ? '根目录' : p; });
    var entries = Object.entries(dir);
    var breadcrumbHtml = pathNames.map(function(name, i) {
      return '<span class="' + (i === pathNames.length - 1 ? 'current' : '') + '" data-index="' + i + '">' + escapeHtml(name) + '</span>' +
        (i < pathNames.length - 1 ? '<span style="color:var(--text-tertiary);margin:0 2px">/</span>' : '');
    }).join('');
    
    var contentHtml = entries.length === 0
      ? '<div style="color:var(--text-tertiary);padding:40px;text-align:center;grid-column:1/-1">此文件夹为空</div>'
      : entries.map(function(e) {
          return '<div class="fm-item" data-name="' + encodeURIComponent(e[0]) + '" data-type="' + e[1].type + '">' +
            '<div class="fm-icon">' + (e[1].type === 'folder' ? '📁' : getFileIcon(e[0])) + '</div>' +
            '<div class="fm-name">' + escapeHtml(e[0]) + '</div></div>';
        }).join('');
    
    container.innerHTML = '<div class="file-manager">' +
      '<div class="fm-sidebar">' +
        '<div class="sidebar-item ' + (currentPath.length === 1 ? 'active' : '') + '" data-path="root">📁 根目录</div>' +
        '<div class="sidebar-item" data-path="root/文档">📄 文档</div>' +
        '<div class="sidebar-item" data-path="root/下载">⬇️ 下载</div>' +
        '<div class="sidebar-item" data-path="root/图片">🖼️ 图片</div>' +
        '<div class="sidebar-item" data-path="root/音乐">🎵 音乐</div>' +
      '</div>' +
      '<div class="fm-main">' +
        '<div class="fm-toolbar">' +
          '<button id="fm-back" title="返回上级">←</button>' +
          '<div class="fm-breadcrumb">' + breadcrumbHtml + '</div>' +
          '<div class="fm-actions">' +
            '<button id="fm-new-folder" title="新建文件夹">📁+</button>' +
            '<button id="fm-new-file" title="新建文件">📄+</button>' +
          '</div>' +
        '</div>' +
        '<div class="fm-content">' + contentHtml + '</div>' +
      '</div></div>';
    
    // 返回上级
    container.querySelector('#fm-back').addEventListener('click', function() {
      if (currentPath.length > 1) {
        currentPath.pop();
        render();
      }
    });
    
    // 新建文件夹
    container.querySelector('#fm-new-folder').addEventListener('click', function() {
      showBosDialog(container, {
        title: '新建文件夹', input: true, inputLabel: '文件夹名称', placeholder: '输入名称', confirmLabel: '创建',
        onConfirm: function(name) {
          if (!BosDesktopUtils.isValidEntryName(name)) return '名称不能为空、“.”、“..”或包含路径分隔符';
          var dir = getCurrentDir();
          if (!BosDesktopUtils.createFileSystemEntry(dir, name, { type: 'folder', children: {} })) return '名称已存在';
          saveFileSystem();
          render();
          return true;
        }
      });
    });
    
    // 新建文件
    container.querySelector('#fm-new-file').addEventListener('click', function() {
      showBosDialog(container, {
        title: '新建文件', input: true, inputLabel: '文件名称', placeholder: '例如 notes.md', confirmLabel: '创建',
        onConfirm: function(name) {
          if (!BosDesktopUtils.isValidEntryName(name)) return '名称不能为空、“.”、“..”或包含路径分隔符';
          var dir = getCurrentDir();
          if (!BosDesktopUtils.createFileSystemEntry(dir, name, { type: 'file', content: '' })) return '名称已存在';
          saveFileSystem();
          render();
          return true;
        }
      });
    });
    
    // 侧边栏点击
    container.querySelectorAll('.sidebar-item').forEach(function(item) {
      item.addEventListener('click', function() { currentPath = item.dataset.path.split('/'); render(); });
    });
    
    // 面包屑点击
    container.querySelectorAll('.fm-breadcrumb span[data-index]').forEach(function(item) {
      item.addEventListener('click', function() { currentPath = currentPath.slice(0, parseInt(item.dataset.index) + 1); render(); });
    });
    
    // 文件/文件夹双击
    container.querySelectorAll('.fm-item').forEach(function(item) {
      item.addEventListener('dblclick', function() {
        var itemName = decodeURIComponent(item.dataset.name);
        if (item.dataset.type === 'folder') {
          currentPath.push(itemName);
          render();
        } else {
          var dir = getCurrentDir();
          var file = dir[itemName];
          if (file) {
            if (file.content === undefined) file.content = '';
            var filePath = currentPath.concat(itemName).join('/');
            var existingEditor = document.getElementById('notepad-content');
            function openFile() {
              openApp('notepad');
              setTimeout(function() {
                var textarea = document.getElementById('notepad-content');
                if (!textarea) return;
                textarea.value = file.content || '';
                textarea.setAttribute('data-file-path', filePath);
                textarea.dataset.dirty = 'false';
                var status = document.getElementById('notepad-status');
                if (status) status.textContent = '已打开 ' + itemName;
              }, 300);
            }
            if (existingEditor && existingEditor.dataset.dirty === 'true') {
              showBosDialog(container, {
                title: '未保存的更改', message: '记事本中的内容还没有保存。要放弃更改并打开“' + itemName + '”吗？',
                confirmLabel: '放弃并打开', danger: true,
                onConfirm: function() { openFile(); return true; }
              });
            } else openFile();
          }
        }
      });
      
      // 右键菜单删除
      item.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        var itemName = decodeURIComponent(item.dataset.name);
        showBosDialog(container, {
          title: '删除项目', message: '确定删除“' + itemName + '”吗？此操作无法撤销。', confirmLabel: '删除', danger: true,
          onConfirm: function() {
            var dir = getCurrentDir();
            delete dir[itemName];
            saveFileSystem();
            render();
            return true;
          }
        });
      });
    });
  }
  
  render();
}

// 便签
function renderSticky(container) {
  function render() {
    var notesHtml = Bos.stickyNotes.map(function(note, i) {
      return '<div class="sticky-note" data-index="' + i + '">' +
        '<button class="note-close" data-index="' + i + '" title="删除">✕</button>' +
        '<textarea placeholder="输入内容..." data-index="' + i + '">' + escapeHtml(note) + '</textarea></div>';
    }).join('');
    container.innerHTML = '<div class="sticky-app">' +
      '<div class="sticky-header"><span class="title">便签</span><div class="sticky-actions"><button id="save-notes">保存</button><button id="add-note">+ 新建</button></div></div>' +
      '<div class="sticky-list">' + notesHtml + '</div></div>';
    container.querySelector('#save-notes').addEventListener('click', function() {
      saveStickyNotes();
      if (typeof notifyBosDataChange === 'function') notifyBosDataChange({ type: 'notes' });
    });
    container.querySelector('#add-note').addEventListener('click', function() {
      Bos.stickyNotes.push(''); saveStickyNotes(); render();
      var textareas = container.querySelectorAll('.sticky-note textarea');
      if (textareas.length > 0) textareas[textareas.length - 1].focus();
    });
    container.querySelectorAll('.note-close').forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        Bos.stickyNotes.splice(parseInt(btn.dataset.index), 1);
        if (Bos.stickyNotes.length === 0) Bos.stickyNotes.push('');
        saveStickyNotes(); render();
      });
    });
    container.querySelectorAll('.sticky-note textarea').forEach(function(textarea) {
      textarea.addEventListener('input', function() {
        Bos.stickyNotes[parseInt(textarea.dataset.index)] = textarea.value;
        if (Bos.settings.autoSave !== false) saveStickyNotes();
      });
    });
  }
  render();
}

// 终端
function renderTerminal(container) {
  var history = [], historyIndex = -1;
  container.innerHTML = '<div class="terminal-app">' +
    '<div class="terminal-output" id="terminal-output">' +
      '<div class="terminal-line"><span class="output">Bos Terminal v2.1</span></div>' +
      '<div class="terminal-line"><span class="output">输入 help 查看可用命令</span></div>' +
      '<div class="terminal-line"><span class="output"> </span></div>' +
    '</div>' +
    '<div class="terminal-input-line">' +
      '<span class="prompt">' + escapeHtml(Bos.settings.accountName) + '@bos:~$ </span>' +
      '<input type="text" id="terminal-input" autocomplete="off" spellcheck="false">' +
    '</div></div>';
  var output = container.querySelector('#terminal-output');
  var input = container.querySelector('#terminal-input');
  function addLine(text, type) {
    var line = document.createElement('div');
    line.className = 'terminal-line';
    line.innerHTML = '<span class="' + (type || 'output') + '">' + escapeHtml(text) + '</span>';
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  }
  function executeCommand(cmd) {
    var trimmed = cmd.trim();
    if (!trimmed) return;
    history.push(trimmed); historyIndex = history.length;
    addLine(Bos.settings.accountName + '@bos:~$ ' + trimmed, 'command');
    var parts = trimmed.split(/\s+/);
    var command = parts[0].toLowerCase();
    var args = parts.slice(1).join(' ');
    switch (command) {
      case 'help': addLine('命令: help, clear, date, about, echo, whoami, ls, pwd, uname, neofetch, calc, theme, open, mkdir, touch'); break;
      case 'clear': output.innerHTML = ''; break;
      case 'date': addLine(new Date().toLocaleString('zh-CN')); break;
      case 'about': addLine('Bos v2.1 - 由 Bynlk 开发'); break;
      case 'echo': addLine(args); break;
      case 'whoami': addLine(Bos.settings.accountName); break;
      case 'ls': addLine(Object.keys(Bos.fileSystem.root).join('  ') || '(空)'); break;
      case 'pwd': addLine('/home/' + Bos.settings.accountName); break;
      case 'uname': addLine('Bos 2.1.0 Refractive Liquid Desktop'); break;
      case 'calc': openApp('calculator'); addLine('已打开计算器'); break;
      case 'open':
        var appCommand = args ? BosDesktopUtils.resolveCommand(args, Bos.apps) : { type: 'none', appId: null };
        if (appCommand.appId) { openApp(appCommand.appId); addLine('已打开: ' + Bos.apps[appCommand.appId].name); }
        else addLine('未知应用', 'error');
        break;
      case 'mkdir':
        if (args) {
          if (!BosDesktopUtils.isValidEntryName(args)) addLine('名称无效', 'error');
          else if (!BosDesktopUtils.createFileSystemEntry(Bos.fileSystem.root, args, { type: 'folder', children: {} })) addLine('名称已存在，未覆盖', 'error');
          else { localStorage.setItem('bos-filesystem', JSON.stringify(Bos.fileSystem)); addLine('已创建文件夹: ' + args); }
        } else addLine('用法: mkdir <文件夹名>', 'error');
        break;
      case 'touch':
        if (args) {
          if (!BosDesktopUtils.isValidEntryName(args)) addLine('名称无效', 'error');
          else if (!BosDesktopUtils.createFileSystemEntry(Bos.fileSystem.root, args, { type: 'file', content: '' })) addLine('名称已存在，未覆盖', 'error');
          else { localStorage.setItem('bos-filesystem', JSON.stringify(Bos.fileSystem)); addLine('已创建文件: ' + args); }
        } else addLine('用法: touch <文件名>', 'error');
        break;
      case 'theme': Bos.settings.theme = Bos.settings.theme === 'dark' ? 'light' : 'dark'; applyTheme(); saveSettings(); addLine('主题: ' + Bos.settings.theme); break;
      case 'neofetch':
        addLine(''); addLine('        ▄▄▄▄▄▄▄▄▄▄▄       ' + Bos.settings.accountName + '@bos');
        addLine('       ▐░░░░░░░░░░░▌      ─────────────');
        addLine('      ▐░░░▄▀▀▀▀▄░░░▌      OS: Bos 2.1');
        addLine('      ▐░░▐░░░░░░▌░░▌      Host: Browser');
        addLine('      ▐░░▌ ▀▀▀▀ ▐░░▌      Kernel: JavaScript');
        addLine('      ▐░░▌      ▐░░▌      Shell: bos-terminal');
        addLine('       ▀▀        ▀▀       '); addLine(''); break;
      default: addLine('bash: ' + command + ': 未找到命令', 'error');
    }
    addLine('');
  }
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') { executeCommand(input.value); input.value = ''; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (historyIndex > 0) { historyIndex--; input.value = history[historyIndex]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (historyIndex < history.length - 1) { historyIndex++; input.value = history[historyIndex]; } else { historyIndex = history.length; input.value = ''; } }
  });
  container.addEventListener('click', function() { input.focus(); });
  setTimeout(function() { input.focus(); }, 100);
}

// 天气 - 支持自选地区
function renderWeather(container) {
  var cities = ['北京市', '上海市', '广州市', '深圳市', '杭州市', '成都市', '武汉市', '南京市', '西安市', '重庆市', '天津市', '苏州市'];
  var selectedCity = localStorage.getItem('bos-weather-city') || '上海市';
  var weatherDatabase = {
    '北京市': { temp: '24°C', desc: '晴朗', humidity: '45%', wind: '东北风 3级', icon: '☀️' },
    '上海市': { temp: '22°C', desc: '多云', humidity: '65%', wind: '东风 2级', icon: '⛅' },
    '广州市': { temp: '28°C', desc: '炎热', humidity: '70%', wind: '南风 3级', icon: '🌤️' },
    '深圳市': { temp: '27°C', desc: '晴间多云', humidity: '68%', wind: '东南风 2级', icon: '⛅' },
    '杭州市': { temp: '21°C', desc: '阴天', humidity: '72%', wind: '北风 2级', icon: '☁️' },
    '成都市': { temp: '19°C', desc: '小雨', humidity: '80%', wind: '西风 1级', icon: '🌧️' },
    '武汉市': { temp: '23°C', desc: '多云', humidity: '60%', wind: '南风 3级', icon: '⛅' },
    '南京市': { temp: '20°C', desc: '阴转晴', humidity: '58%', wind: '东北风 2级', icon: '🌤️' },
    '西安市': { temp: '18°C', desc: '晴朗', humidity: '40%', wind: '西北风 3级', icon: '☀️' },
    '重庆市': { temp: '25°C', desc: '多云', humidity: '75%', wind: '南风 2级', icon: '⛅' },
    '天津市': { temp: '22°C', desc: '晴', humidity: '50%', wind: '北风 3级', icon: '☀️' },
    '苏州市': { temp: '23°C', desc: '多云', humidity: '62%', wind: '东风 2级', icon: '⛅' }
  };
  function getWeatherData(city) {
    var data = weatherDatabase[city] || weatherDatabase['北京市'];
    return [
      { day: '今天', icon: data.icon, temp: data.temp, desc: data.desc, humidity: data.humidity, wind: data.wind },
      { day: '明天', icon: '⛅', temp: (parseInt(data.temp) - 2) + '°C', desc: '多云', humidity: '55%', wind: '东风 2级' },
      { day: '后天', icon: '🌧️', temp: (parseInt(data.temp) - 5) + '°C', desc: '小雨', humidity: '75%', wind: '南风 4级' }
    ];
  }
  function render() {
    var weatherData = getWeatherData(selectedCity);
    var forecastHtml = weatherData.map(function(w) {
      return '<div class="weather-day"><div class="weather-day-name">' + w.day + '</div><div class="weather-day-icon">' + w.icon + '</div><div class="weather-day-temp">' + w.temp + '</div></div>';
    }).join('');
    var cityOptions = cities.map(function(c) {
      return '<option value="' + c + '"' + (c === selectedCity ? ' selected' : '') + '>' + c + '</option>';
    }).join('');
    container.innerHTML = '<div class="weather-app">' +
      '<div class="weather-city-select"><select id="weather-city">' + cityOptions + '</select></div>' +
      '<div class="weather-current">' +
        '<div class="weather-location">📍 ' + selectedCity + '</div>' +
        '<div class="weather-main"><div class="weather-icon-large">' + weatherData[0].icon + '</div><div class="weather-temp-large">' + weatherData[0].temp + '</div></div>' +
        '<div class="weather-desc">' + weatherData[0].desc + '</div>' +
        '<div class="weather-details"><span>💧 ' + weatherData[0].humidity + '</span><span>💨 ' + weatherData[0].wind + '</span></div>' +
      '</div>' +
      '<div class="weather-forecast">' + forecastHtml + '</div>' +
      '<div class="weather-update">数据更新时间: ' + new Date().toLocaleTimeString('zh-CN') + '</div>' +
    '</div>';
    document.getElementById('weather-city').addEventListener('change', function(e) {
      selectedCity = e.target.value;
      localStorage.setItem('bos-weather-city', selectedCity);
      if (typeof notifyBosDataChange === 'function') notifyBosDataChange({ type: 'weather', city: selectedCity });
      render();
    });
  }
  render();
}

// 时钟
function renderClock(container) {
  container.innerHTML = '<div class="clock-app">' +
    '<div class="clock-face"><div class="clock-time" id="clock-time">00:00:00</div><div class="clock-date" id="clock-date"></div></div>' +
    '<div class="clock-controls"><button class="clock-btn" id="clock-stopwatch">⏲️ 秒表</button></div>' +
    '<div class="clock-stopwatch-display hidden" id="stopwatch-display">' +
      '<div class="stopwatch-time" id="stopwatch-time">00:00.00</div>' +
      '<div class="stopwatch-controls"><button id="sw-start">开始</button><button id="sw-stop" disabled>停止</button><button id="sw-reset">重置</button></div>' +
    '</div></div>';
  var clockTime = document.getElementById('clock-time');
  var clockDate = document.getElementById('clock-date');
  function updateClock() {
    var now = new Date();
    clockTime.textContent = now.toLocaleTimeString('zh-CN', { hour12: false });
    clockDate.textContent = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  }
  updateClock();
  var clockInterval = setInterval(updateClock, 1000);
  var swInterval = null, swElapsed = 0, swRunning = false;
  document.getElementById('clock-stopwatch').addEventListener('click', function() {
    document.getElementById('stopwatch-display').classList.toggle('hidden');
  });
  document.getElementById('sw-start').addEventListener('click', function() {
    if (!swRunning) {
      swRunning = true;
      var startTime = Date.now() - swElapsed;
      swInterval = setInterval(function() {
        swElapsed = Date.now() - startTime;
        var ms = Math.floor(swElapsed % 1000 / 10);
        var sec = Math.floor(swElapsed / 1000) % 60;
        var min = Math.floor(swElapsed / 60000);
        document.getElementById('stopwatch-time').textContent = String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0') + '.' + String(ms).padStart(2, '0');
      }, 10);
      document.getElementById('sw-start').disabled = true;
      document.getElementById('sw-stop').disabled = false;
    }
  });
  document.getElementById('sw-stop').addEventListener('click', function() {
    if (swRunning) { swRunning = false; clearInterval(swInterval); document.getElementById('sw-start').disabled = false; document.getElementById('sw-stop').disabled = true; }
  });
  document.getElementById('sw-reset').addEventListener('click', function() {
    swRunning = false; clearInterval(swInterval); swElapsed = 0;
    document.getElementById('stopwatch-time').textContent = '00:00.00';
    document.getElementById('sw-start').disabled = false; document.getElementById('sw-stop').disabled = true;
  });
  registerWindowCleanup(container, function() { clearInterval(clockInterval); clearInterval(swInterval); });
}

// 日历
function renderCalendar(container) {
  var currentDate = new Date(), currentMonth = currentDate.getMonth(), currentYear = currentDate.getFullYear();
  function render() {
    var monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
    var dayNames = ['日', '一', '二', '三', '四', '五', '六'];
    var firstDay = new Date(currentYear, currentMonth, 1).getDay();
    var daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    var today = new Date();
    var daysHtml = dayNames.map(function(d) { return '<div class="calendar-day-header">' + d + '</div>'; }).join('');
    for (var i = 0; i < firstDay; i++) daysHtml += '<div class="calendar-day empty"></div>';
    for (var day = 1; day <= daysInMonth; day++) {
      var isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
      daysHtml += '<div class="calendar-day' + (isToday ? ' today' : '') + '">' + day + '</div>';
    }
    container.innerHTML = '<div class="calendar-app"><div class="calendar-header"><button id="cal-prev">←</button><span id="cal-title">' + currentYear + '年 ' + monthNames[currentMonth] + '</span><button id="cal-next">→</button></div><div class="calendar-grid">' + daysHtml + '</div></div>';
    document.getElementById('cal-prev').addEventListener('click', function() { currentMonth--; if (currentMonth < 0) { currentMonth = 11; currentYear--; } render(); });
    document.getElementById('cal-next').addEventListener('click', function() { currentMonth++; if (currentMonth > 11) { currentMonth = 0; currentYear++; } render(); });
  }
  render();
}

// 记事本
function renderNotepad(container) {
  var content = localStorage.getItem('bos-notepad') || '';
  container.innerHTML = '<div class="notepad-app"><div class="notepad-toolbar"><button id="notepad-save">💾 保存</button><button id="notepad-clear">🗑️ 清空</button><span class="notepad-status" id="notepad-status">就绪</span></div><textarea class="notepad-content" id="notepad-content" placeholder="开始输入...">' + escapeHtml(content) + '</textarea></div>';
  var textarea = document.getElementById('notepad-content');
  var status = document.getElementById('notepad-status');
  document.getElementById('notepad-save').addEventListener('click', function() {
    var filePath = textarea.getAttribute('data-file-path');
    if (filePath) {
      if (BosDesktopUtils.setNestedFileContent(Bos.fileSystem, filePath.split('/'), textarea.value)) {
        localStorage.setItem('bos-filesystem', JSON.stringify(Bos.fileSystem));
        status.textContent = '已保存到 ' + filePath.split('/').pop();
      } else {
        status.textContent = '保存失败：文件已不存在';
        return;
      }
    } else {
      localStorage.setItem('bos-notepad', textarea.value);
      status.textContent = '已保存 ✓';
    }
    textarea.dataset.dirty = 'false';
    setTimeout(function() { status.textContent = '就绪'; }, 2000);
  });
  function clearContent() {
    textarea.value = '';
    var filePath = textarea.getAttribute('data-file-path');
    if (filePath && BosDesktopUtils.setNestedFileContent(Bos.fileSystem, filePath.split('/'), '')) {
      localStorage.setItem('bos-filesystem', JSON.stringify(Bos.fileSystem));
    }
    localStorage.removeItem('bos-notepad'); status.textContent = '已清空';
    textarea.dataset.dirty = 'false';
  }
  document.getElementById('notepad-clear').addEventListener('click', function() {
    if (!textarea.value) { clearContent(); return; }
    showBosDialog(container, {
      title: '清空记事本', message: '确定清空当前内容吗？此操作无法撤销。', confirmLabel: '清空', danger: true,
      onConfirm: function() { clearContent(); return true; }
    });
  });
  textarea.dataset.dirty = 'false';
  textarea.addEventListener('input', function() { textarea.dataset.dirty = 'true'; status.textContent = '未保存'; });
  registerWindowBeforeClose(container, function() {
    if (textarea.dataset.dirty !== 'true') return true;
    showBosDialog(container, {
      title: '未保存的更改', message: '关闭记事本会丢失当前更改。', confirmLabel: '放弃并关闭', danger: true,
      onConfirm: function() { closeWindow('notepad', true); return true; }
    });
    return false;
  });
  function protectRefresh(event) {
    if (textarea.dataset.dirty === 'true') { event.preventDefault(); event.returnValue = ''; }
  }
  window.addEventListener('beforeunload', protectRefresh);
  registerWindowCleanup(container, function() { window.removeEventListener('beforeunload', protectRefresh); });
}

// 系统监视器
function renderMonitor(container) {
  var startTime = Date.now();
  function update() {
    var uptime = Math.floor((Date.now() - startTime) / 1000);
    var hours = Math.floor(uptime / 3600), minutes = Math.floor((uptime % 3600) / 60), seconds = uptime % 60;
    var memoryUsed = Math.floor(Math.random() * 30 + 40), cpuUsed = Math.floor(Math.random() * 20 + 10);
    container.innerHTML = '<div class="monitor-app"><h2 style="margin-bottom:20px;font-size:var(--font-size-lg)">系统监视器</h2>' +
      '<div class="monitor-card"><div class="monitor-row"><span>运行时间</span><span>' + hours + 'h ' + minutes + 'm ' + seconds + 's</span></div>' +
      '<div class="monitor-row"><span>CPU</span><span>' + cpuUsed + '%</span></div>' +
      '<div class="monitor-row"><span>内存</span><span>' + memoryUsed + '%</span></div>' +
      '<div class="monitor-row"><span>窗口</span><span>' + Bos.openApps.size + '</span></div></div>' +
      '<div class="monitor-bar"><div class="monitor-bar-label">CPU</div><div class="monitor-bar-track"><div class="monitor-bar-fill" style="width:' + cpuUsed + '%"></div></div></div>' +
      '<div class="monitor-bar"><div class="monitor-bar-label">内存</div><div class="monitor-bar-track"><div class="monitor-bar-fill" style="width:' + memoryUsed + '%"></div></div></div></div>';
  }
  update();
  var monitorInterval = setInterval(update, 1000);
  registerWindowCleanup(container, function() { clearInterval(monitorInterval); });
}

// 截图
function renderScreenshot(container) {
  container.innerHTML = '<div class="screenshot-app"><div class="screenshot-info"><div class="app-feature-symbol app-tone-screenshot">' + getAppIconMarkup('screenshot') + '</div><h2>截图工具</h2><p id="screenshot-status" style="color:var(--text-secondary);margin-top:8px">选择屏幕或窗口后生成本地预览</p></div><button class="screenshot-btn" id="screenshot-capture">选择并截图</button><div class="screenshot-preview hidden" id="screenshot-preview"><img id="screenshot-img" alt="截图预览" style="max-width:100%;border-radius:var(--radius-md)"></div></div>';
  var activeStream = null;
  registerWindowCleanup(container, function() {
    if (activeStream) activeStream.getTracks().forEach(function(track) { track.stop(); });
    activeStream = null;
  });
  document.getElementById('screenshot-capture').addEventListener('click', async function() {
    var status = document.getElementById('screenshot-status');
    var stream;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) throw new Error('当前浏览器不支持屏幕捕获');
      status.textContent = '正在等待你选择捕获内容…';
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      activeStream = stream;
      var video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      await video.play();
      var canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      document.getElementById('screenshot-img').src = canvas.toDataURL('image/png');
      document.getElementById('screenshot-preview').classList.remove('hidden');
      status.textContent = '截图仅在本地生成，未上传';
    } catch (error) {
      status.textContent = error && error.name === 'NotAllowedError' ? '已取消截图' : (error.message || '截图失败');
    } finally {
      if (stream) stream.getTracks().forEach(function(track) { track.stop(); });
      activeStream = null;
    }
  });
}

// 待办事项
function renderTodo(container) {
  var todos = BosDesktopUtils.parseStoredArray(localStorage.getItem('bos-todos'), [], BosDesktopUtils.isTodoRecord);
  function persistTodos() {
    localStorage.setItem('bos-todos', JSON.stringify(todos));
    if (typeof notifyBosDataChange === 'function') notifyBosDataChange({ type: 'todos' });
  }
  function render() {
    var todosHtml = todos.map(function(todo, i) {
      return '<div class="todo-item' + (todo.done ? ' done' : '') + '"><input type="checkbox" ' + (todo.done ? 'checked' : '') + ' data-index="' + i + '"><span>' + escapeHtml(todo.text) + '</span><button class="todo-delete" data-index="' + i + '">✕</button></div>';
    }).join('');
    container.innerHTML = '<div class="todo-app"><div class="todo-header"><span class="app-heading-symbol app-tone-todo">' + getAppIconMarkup('todo') + '</span>待办事项</div><div class="todo-input-row"><input type="text" id="todo-input" placeholder="添加新任务..."><button id="todo-add">+</button></div><div class="todo-list">' + (todosHtml || '<div style="color:var(--text-tertiary);padding:20px;text-align:center">暂无任务</div>') + '</div><div class="todo-stats">已完成: ' + todos.filter(function(t) { return t.done; }).length + ' / ' + todos.length + '</div></div>';
    document.getElementById('todo-add').addEventListener('click', function() {
      var input = document.getElementById('todo-input');
      if (input.value.trim()) { todos.push({ text: input.value.trim(), done: false }); persistTodos(); render(); }
    });
    document.getElementById('todo-input').addEventListener('keydown', function(e) {
      if (e.key === 'Enter') { e.preventDefault(); document.getElementById('todo-add').click(); }
    });
    container.querySelectorAll('.todo-item input[type="checkbox"]').forEach(function(cb) {
      cb.addEventListener('change', function() { todos[parseInt(cb.dataset.index)].done = cb.checked; persistTodos(); render(); });
    });
    container.querySelectorAll('.todo-delete').forEach(function(btn) {
      btn.addEventListener('click', function() { todos.splice(parseInt(btn.dataset.index), 1); persistTodos(); render(); });
    });
  }
  render();
}

// 颜色选择器
function renderColorPicker(container) {
  container.innerHTML = '<div class="color-app"><div class="color-header">颜色选择器</div><input type="color" id="color-picker" value="#d4a574"><div class="color-info"><div class="color-preview" id="color-preview" style="background:#d4a574"></div><div class="color-values"><div>HEX: <span id="color-hex">#d4a574</span></div><div>RGB: <span id="color-rgb">212, 165, 116</span></div></div></div></div>';
  document.getElementById('color-picker').addEventListener('input', function(e) {
    var hex = e.target.value;
    document.getElementById('color-preview').style.background = hex;
    document.getElementById('color-hex').textContent = hex;
    var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    document.getElementById('color-rgb').textContent = r + ', ' + g + ', ' + b;
  });
}

// Base64
function renderBase64(container) {
  container.innerHTML = '<div class="base64-app"><div class="base64-header">Base64 编解码</div><textarea id="base64-input" placeholder="输入文本..."></textarea><div class="base64-buttons"><button id="base64-encode">编码 →</button><button id="base64-decode">← 解码</button></div><textarea id="base64-output" placeholder="结果..." readonly></textarea></div>';
  document.getElementById('base64-encode').addEventListener('click', function() { try { document.getElementById('base64-output').value = BosDesktopUtils.encodeBase64Utf8(document.getElementById('base64-input').value); } catch (e) { document.getElementById('base64-output').value = '编码失败'; } });
  document.getElementById('base64-decode').addEventListener('click', function() { try { document.getElementById('base64-output').value = BosDesktopUtils.decodeBase64Utf8(document.getElementById('base64-input').value); } catch (e) { document.getElementById('base64-output').value = '解码失败'; } });
}

// JSON 格式化
function renderJsonFormatter(container) {
  container.innerHTML = '<div class="json-app"><div class="json-header">{ } JSON 格式化</div><textarea id="json-input" placeholder="输入 JSON..."></textarea><button id="json-format">格式化</button><textarea id="json-output" placeholder="结果..." readonly></textarea></div>';
  document.getElementById('json-format').addEventListener('click', function() { try { document.getElementById('json-output').value = JSON.stringify(JSON.parse(document.getElementById('json-input').value), null, 2); } catch (e) { document.getElementById('json-output').value = 'JSON 错误: ' + e.message; } });
}

// 正则测试
function renderRegex(container) {
  container.innerHTML = '<div class="regex-app"><div class="regex-header">.* 正则测试</div><input type="text" id="regex-pattern" placeholder="输入正则..."><textarea id="regex-text" placeholder="输入测试文本..."></textarea><button id="regex-test">测试</button><div class="regex-result" id="regex-result">输入正则和文本后点击测试</div></div>';
  document.getElementById('regex-test').addEventListener('click', function() { try { var matches = document.getElementById('regex-text').value.match(new RegExp(document.getElementById('regex-pattern').value, 'g')); document.getElementById('regex-result').textContent = matches ? '匹配: ' + matches.join(', ') : '无匹配'; } catch (e) { document.getElementById('regex-result').textContent = '错误: ' + e.message; } });
}

// Markdown 预览
function renderMarkdown(container) {
  container.innerHTML = '<div class="md-app"><div class="md-header">📝 Markdown 预览</div><div class="md-split"><textarea id="md-input" placeholder="输入 Markdown..."># 标题\n\n**粗体** *斜体*\n\n- 列表1\n- 列表2</textarea><div id="md-output" class="md-output"></div></div></div>';
  var input = document.getElementById('md-input'), output = document.getElementById('md-output');
  function render() {
    output.innerHTML = BosDesktopUtils.renderSafeMarkdown(input.value);
  }
  input.addEventListener('input', render); render();
}

// 倒计时器
function renderTimer(container) {
  container.innerHTML = '<div class="timer-app"><div class="timer-header">倒计时</div><div class="timer-input"><input type="number" id="timer-min" value="5" min="0" max="99"> 分 <input type="number" id="timer-sec" value="0" min="0" max="59"> 秒</div><div class="timer-display" id="timer-display">05:00</div><div class="timer-message" id="timer-message" role="status"></div><div class="timer-controls"><button id="timer-start">开始</button><button id="timer-reset">重置</button></div></div>';
  var interval = null, remaining = 300;
  var message = document.getElementById('timer-message');
  function readDuration() { return BosDesktopUtils.normalizeTimerDuration(document.getElementById('timer-min').value, document.getElementById('timer-sec').value); }
  function updateDisplay() { var min = Math.floor(remaining / 60), sec = remaining % 60; document.getElementById('timer-display').textContent = String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0'); }
  document.getElementById('timer-start').addEventListener('click', function() {
    if (interval) return;
    var duration = readDuration();
    if (duration === null) { message.textContent = '请输入 1 秒到 99 分 59 秒的有效时长'; return; }
    message.textContent = '';
    remaining = duration;
    updateDisplay();
    interval = setInterval(function() {
      remaining = Math.max(0, remaining - 1);
      updateDisplay();
      if (remaining === 0) { clearInterval(interval); interval = null; message.textContent = '时间到！'; }
    }, 1000);
  });
  document.getElementById('timer-reset').addEventListener('click', function() {
    clearInterval(interval); interval = null;
    var duration = readDuration();
    message.textContent = duration === null ? '请输入有效时长' : '';
    remaining = duration === null ? 0 : duration;
    updateDisplay();
  });
  registerWindowCleanup(container, function() { clearInterval(interval); });
}

// 随机数
function renderRandom(container) {
  container.innerHTML = '<div class="random-app"><div class="random-header">随机数</div><div class="random-inputs"><label>最小: <input type="number" id="rand-min" value="1"></label><label>最大: <input type="number" id="rand-max" value="100"></label></div><button id="rand-generate">生成</button><div class="random-result" id="rand-result">?</div></div>';
  document.getElementById('rand-generate').addEventListener('click', function() {
    var result = BosDesktopUtils.randomInteger(document.getElementById('rand-min').value, document.getElementById('rand-max').value);
    document.getElementById('rand-result').textContent = result === null ? '范围无效' : result;
  });
}

// 硬币翻转
function renderFlip(container) {
  container.innerHTML = '<div class="flip-app"><div class="flip-header">硬币翻转</div><div class="flip-coin" id="flip-coin">?</div><button id="flip-btn">翻转</button><div class="flip-stats">正面: <span id="flip-heads">0</span> | 反面: <span id="flip-tails">0</span></div></div>';
  var heads = 0, tails = 0;
  document.getElementById('flip-btn').addEventListener('click', function() {
    var isHeads = Math.random() > 0.5;
    if (isHeads) heads++; else tails++;
    document.getElementById('flip-coin').textContent = isHeads ? '正' : '反';
    document.getElementById('flip-heads').textContent = heads;
    document.getElementById('flip-tails').textContent = tails;
  });
}
