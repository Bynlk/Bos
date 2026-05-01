/**
 * Bos Desktop OS - Browser Application
 * 浏览器应用 - 修复链接点击问题
 */

function renderBrowser(container) {
  container.innerHTML = '<div class="browser-app">' +
    '<div class="browser-toolbar">' +
      '<button id="browser-back" title="后退">←</button>' +
      '<button id="browser-forward" title="前进">→</button>' +
      '<button id="browser-refresh" title="刷新">↻</button>' +
      '<input type="text" class="url-bar" id="browser-url" placeholder="输入网址或搜索...">' +
    '</div>' +
    '<div class="browser-start" id="browser-start">' +
      '<div class="logo">Bos</div>' +
      '<div class="search-box">' +
        '<input type="text" placeholder="搜索..." id="browser-search">' +
      '</div>' +
    '</div>' +
    '<iframe class="browser-iframe hidden" id="browser-iframe" sandbox="allow-same-origin allow-scripts allow-forms allow-popups"></iframe>' +
    '<div class="browser-error hidden" id="browser-error">' +
      '<div style="font-size:36px;margin-bottom:8px">⚠️</div>' +
      '<div>无法加载此页面</div>' +
      '<div style="font-size:var(--font-size-xs);color:var(--text-tertiary);margin-top:4px">该网站可能不允许在框架中显示</div>' +
    '</div>' +
  '</div>';

  var urlBar = document.getElementById('browser-url');
  var searchInput = document.getElementById('browser-search');
  var startPage = document.getElementById('browser-start');
  var iframe = document.getElementById('browser-iframe');
  var errorPage = document.getElementById('browser-error');

  var browserHistory = [];
  var historyIndex = -1;

  function navigate(url, addToHistory) {
    if (addToHistory === undefined) addToHistory = true;
    if (!url) return;

    if (!url.includes('.') || url.includes(' ')) {
      url = 'https://www.google.com/search?q=' + encodeURIComponent(url);
    } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    urlBar.value = url;
    startPage.classList.add('hidden');
    errorPage.classList.add('hidden');
    iframe.classList.remove('hidden');
    iframe.src = url;

    if (addToHistory) {
      browserHistory = browserHistory.slice(0, historyIndex + 1);
      browserHistory.push(url);
      historyIndex = browserHistory.length - 1;
    }
  }

  // 监听iframe加载完成，拦截内部链接点击
  iframe.addEventListener('load', function() {
    try {
      var iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
      // 拦截所有链接点击
      iframeDoc.addEventListener('click', function(e) {
        var target = e.target;
        // 向上查找a标签
        while (target && target !== iframeDoc) {
          if (target.tagName === 'A' && target.href) {
            e.preventDefault();
            e.stopPropagation();
            navigate(target.href);
            return;
          }
          target = target.parentElement;
        }
      });
    } catch (err) {
      // 跨域无法访问，忽略
    }
  });

  urlBar.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') navigate(urlBar.value.trim());
  });

  searchInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') navigate(searchInput.value.trim());
  });

  document.getElementById('browser-back').addEventListener('click', function() {
    if (historyIndex > 0) {
      historyIndex--;
      navigate(browserHistory[historyIndex], false);
    }
  });

  document.getElementById('browser-forward').addEventListener('click', function() {
    if (historyIndex < browserHistory.length - 1) {
      historyIndex++;
      navigate(browserHistory[historyIndex], false);
    }
  });

  document.getElementById('browser-refresh').addEventListener('click', function() {
    if (iframe.src && !iframe.classList.contains('hidden')) {
      iframe.src = iframe.src;
    }
  });
}
