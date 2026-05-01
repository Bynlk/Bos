/**
 * Bos Desktop OS - Calculator Application
 * 计算器应用
 */

function renderCalculator(container) {
  var display = '0';
  var prevValue = null;
  var operator = null;
  var waitingForOperand = false;

  container.innerHTML = '<div class="calculator">' +
    '<div class="calc-display" id="calc-display">0</div>' +
    '<div class="calc-buttons">' +
      '<button class="calc-btn" data-action="clear">AC</button>' +
      '<button class="calc-btn" data-action="sign">±</button>' +
      '<button class="calc-btn" data-action="percent">%</button>' +
      '<button class="calc-btn operator" data-action="operator" data-op="/">÷</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="7">7</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="8">8</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="9">9</button>' +
      '<button class="calc-btn operator" data-action="operator" data-op="*">×</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="4">4</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="5">5</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="6">6</button>' +
      '<button class="calc-btn operator" data-action="operator" data-op="-">−</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="1">1</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="2">2</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="3">3</button>' +
      '<button class="calc-btn operator" data-action="operator" data-op="+">+</button>' +
      '<button class="calc-btn" data-action="digit" data-digit="0" style="grid-column:span 2">0</button>' +
      '<button class="calc-btn" data-action="decimal">.</button>' +
      '<button class="calc-btn equals" data-action="equals">=</button>' +
    '</div></div>';

  var displayEl = container.querySelector('#calc-display');

  function updateDisplay() {
    var text = display;
    if (text.length > 12) {
      var num = parseFloat(text);
      if (!isNaN(num)) text = num.toPrecision(10);
    }
    displayEl.textContent = text;
  }

  function calculate(a, b, op) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b !== 0 ? a / b : NaN;
      default: return b;
    }
  }

  container.querySelectorAll('.calc-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var action = btn.dataset.action;
      switch (action) {
        case 'digit':
          if (waitingForOperand) { display = btn.dataset.digit; waitingForOperand = false; }
          else { display = display === '0' ? btn.dataset.digit : display + btn.dataset.digit; }
          break;
        case 'decimal':
          if (waitingForOperand) { display = '0.'; waitingForOperand = false; }
          else if (!display.includes('.')) display += '.';
          break;
        case 'operator':
          var value = parseFloat(display);
          if (prevValue !== null && !waitingForOperand) {
            var result = calculate(prevValue, value, operator);
            display = isNaN(result) ? 'Error' : String(result);
            prevValue = isNaN(result) ? null : result;
          } else { prevValue = value; }
          operator = btn.dataset.op;
          waitingForOperand = true;
          break;
        case 'equals':
          if (prevValue !== null && operator) {
            var result = calculate(prevValue, parseFloat(display), operator);
            display = isNaN(result) ? 'Error' : String(result);
            prevValue = null; operator = null; waitingForOperand = true;
          }
          break;
        case 'clear': display = '0'; prevValue = null; operator = null; waitingForOperand = false; break;
        case 'sign': if (display !== '0' && display !== 'Error') display = String(-parseFloat(display)); break;
        case 'percent': if (display !== 'Error') display = String(parseFloat(display) / 100); break;
      }
      updateDisplay();
    });
  });
}
