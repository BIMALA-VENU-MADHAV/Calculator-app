// Simple calculator logic with keyboard support and basic input validation

const historyEl = document.getElementById('history');
const outputEl = document.getElementById('output');
const buttons = document.querySelectorAll('.btn');

let expression = '';   // full expression string
let current = '0';     // current displayed number (as string)

function updateDisplay(){
  historyEl.textContent = expression;
  outputEl.textContent = current || '0';
}

function appendNumber(n){
  if (current === '0' && n !== '.') current = n;
  else if (n === '.' && current.includes('.')) return;
  else current += n;
}

function appendOperator(op){
  // prevent two operators in a row
  if (!expression && current === '') return;
  if (expression && /[+\-*/]$/.test(expression) && current === '') {
    // replace last operator
    expression = expression.slice(0, -1) + op;
    return;
  }
  expression += (current === '' ? '' : current) + op;
  current = '';
}

function clearAll(){
  expression = '';
  current = '0';
}

function backspace(){
  if (current && current.length > 0){
    current = current.slice(0,-1);
    if (current === '') current = '0';
  } else if (expression){
    // remove trailing operator then put last number back to current
    expression = expression.slice(0,-1);
    // try to extract trailing number from expression
    const m = expression.match(/(\d+(\.\d+)?)$/);
    if (m){
      current = m[1];
      expression = expression.slice(0, -current.length);
    } else {
      current = '0';
    }
  }
}

function compute(){
  // build final expression
  let expr = expression + (current === '' ? '' : current);
  if (!expr) return;
  // Validate: only digits, operators, decimal, parentheses allowed (keep it simple)
  if (!/^[0-9+\-*/.() ]+$/.test(expr)) {
    current = 'Error';
    expression = '';
    updateDisplay();
    return;
  }
  // Avoid leading operators except minus for negative numbers
  try {
    // Evaluate using Function (safer than eval in this context, but we validated chars)
    const fn = new Function('return ' + expr);
    let result = fn();
    if (typeof result === 'number' && !isFinite(result)) throw new Error('Infinity');
    // Format result: strip long floating tails
    if (typeof result === 'number') {
      result = Math.round(result * 1e12) / 1e12;
      result = result.toString();
    }
    expression = '';
    current = String(result);
  } catch (e) {
    current = 'Error';
    expression = '';
  }
}

buttons.forEach(btn=>{
  btn.addEventListener('click', ()=> {
    const v = btn.dataset.value;
    const action = btn.dataset.action;
    if (action === 'clear') {
      clearAll();
    } else if (action === 'backspace') {
      backspace();
    } else if (action === 'equals') {
      compute();
    } else if (btn.classList.contains('num')) {
      if (current === '0' && v === '0') return;
      if (current === '0' && v !== '.') current = '';
      appendNumber(v);
    } else if (btn.classList.contains('op')) {
      appendOperator(v);
    }
    updateDisplay();
  });
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  const k = e.key;
  if ((k >= '0' && k <= '9') || k === '.') {
    // number or decimal
    if (current === '0' && k === '0') { e.preventDefault(); return; }
    if (current === '0' && k !== '.') current = '';
    appendNumber(k);
  } else if (k === '+' || k === '-' || k === '*' || k === '/') {
    appendOperator(k);
  } else if (k === 'Enter' || k === '=') {
    e.preventDefault();
    compute();
  } else if (k === 'Backspace') {
    backspace();
  } else if (k === 'Escape' || k === 'c' || k === 'C') {
    clearAll();
  } else {
    return; // ignore other keys
  }
  updateDisplay();
});

// initialize
clearAll();
updateDisplay();