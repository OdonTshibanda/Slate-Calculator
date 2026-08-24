const expressionElement = document.querySelector('#expression');
const resultElement = document.querySelector('#result');
const historyList = document.querySelector('#historyList');
const buttons = document.querySelectorAll('[data-value], [data-action]');
const clearHistoryButton = document.querySelector('#clearHistory');

let expression = '';
let justCalculated = false;
let history = [];

function render() {
  expressionElement.textContent = expression || '\u00a0';
  resultElement.textContent = expression ? getPreview(expression) : '0';
}

function getPreview(value) {
  const normalized = value.replace(/%/g, '/100');
  if (!/^[0-9+\-*/.() ]+$/.test(normalized)) return 'Error';

  try {
    const answer = Function(`"use strict"; return (${normalized})`)();
    if (!Number.isFinite(answer)) return 'Error';
    return formatNumber(answer);
  } catch {
    const numberMatch = value.match(/(?:^|[+\-*/])\s*(\d*\.?\d+)$/);
    return numberMatch ? numberMatch[1] : '0';
  }
}

function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(10)));
}

function addValue(value) {
  if (justCalculated && /[0-9.]/.test(value)) expression = '';
  justCalculated = false;

  const lastCharacter = expression.slice(-1);
  const operators = '+-*/';

  if (operators.includes(value)) {
    if (!expression && value !== '-') return;
    if (operators.includes(lastCharacter)) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }
  } else if (value === '.') {
    const currentNumber = expression.split(/[+\-*/]/).pop();
    if (!currentNumber.includes('.')) expression += currentNumber ? '.' : '0.';
  } else if (value === '%') {
    if (/\d$/.test(expression)) expression += '%';
  } else {
    expression += value;
  }
  render();
}

function calculate() {
  if (!expression || !/[0-9]$/.test(expression)) return;
  const originalExpression = expression;
  const answer = getPreview(expression);
  if (answer === 'Error') {
    resultElement.textContent = answer;
    return;
  }

  history.unshift({ expression: originalExpression, result: answer });
  history = history.slice(0, 6);
  expression = answer;
  justCalculated = true;
  renderHistory();
  render();
}

function clearCalculator() {
  expression = '';
  justCalculated = false;
  render();
}

function backspace() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  render();
}

function renderHistory() {
  if (!history.length) {
    historyList.innerHTML = '<p class="empty-history">Your calculations will appear here.</p>';
    return;
  }

  historyList.innerHTML = history.map((item) => `
    <div class="history-item">
      <div class="history-expression">${item.expression.replace(/\*/g, ' x ')}</div>
      <div class="history-result">= ${item.result}</div>
    </div>
  `).join('');
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const { action, value } = button.dataset;
    if (action === 'clear') clearCalculator();
    if (action === 'backspace') backspace();
    if (action === 'equals') calculate();
    if (value) addValue(value);
  });
});

clearHistoryButton.addEventListener('click', () => {
  history = [];
  renderHistory();
});

document.addEventListener('keydown', (event) => {
  if (/^[0-9.]$/.test(event.key) || '+-*/%'.includes(event.key)) addValue(event.key);
  if (event.key === 'Enter' || event.key === '=') calculate();
  if (event.key === 'Backspace') backspace();
  if (event.key === 'Escape') clearCalculator();
});

render();
