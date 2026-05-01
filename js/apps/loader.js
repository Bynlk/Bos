/**
 * Bos Desktop OS - App Loader
 * 统一的应用渲染入口
 */

function renderAppContent(appId) {
  var container = document.getElementById('content-' + appId);
  if (!container) return;

  switch (appId) {
    case 'browser':      renderBrowser(container); break;
    case 'settings':     renderSettings(container); break;
    case 'my-computer':  renderFileManager(container); break;
    case 'calculator':   renderCalculator(container); break;
    case 'sticky':       renderSticky(container); break;
    case 'terminal':     renderTerminal(container); break;
    case 'weather':      renderWeather(container); break;
    case 'clock':        renderClock(container); break;
    case 'calendar':     renderCalendar(container); break;
    case 'notepad':      renderNotepad(container); break;
    case 'monitor':      renderMonitor(container); break;
    case 'screenshot':   renderScreenshot(container); break;
    case 'todo':         renderTodo(container); break;
    case 'colorpicker':  renderColorPicker(container); break;
    case 'base64':       renderBase64(container); break;
    case 'json':         renderJsonFormatter(container); break;
    case 'regex':        renderRegex(container); break;
    case 'markdown':     renderMarkdown(container); break;
    case 'timer':        renderTimer(container); break;
    case 'random':       renderRandom(container); break;
    case 'flip':         renderFlip(container); break;
  }
}
