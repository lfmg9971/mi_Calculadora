const laExpresion = document.getElementById('expresion');
const elResultado = document.getElementById('resultado');
const lasTeclas = document.getElementById('teclas');

let expr = '';

const operador = ch => ['+', '-', '*', '/'].includes(ch);
const lastChar = () => expr.slice(-1);

function prettyExpr(s) {
  return s.replace(/\*/g, '×').replace(/\//g, '÷');
}

function updateScreen() {
  laExpresion.textContent = expr === '' ? '' : prettyExpr(expr);
  try {
    const val = tryEvaluateresultado(expr);
    elResultado.textContent = val;
  } catch {
    elResultado.textContent = expr === '' ? '0' : '';
  }
}

function appendValue(val) {
  if (val === '.') {
    const lastNumberMatch = expr.match(/(\d+(\.\d*)?|\.\d+)$/);
    if (lastNumberMatch) {
      if (lastNumberMatch[0].includes('.')) return;
      expr += '.';
    } else {
      expr += '0.';
    }
    updateScreen();
    return;
  }

  if (operador(val)) {
    if (expr === '') {
      if (val === '-') expr = '-';
      updateScreen();
      return;
    }
    const lc = lastChar();
    if (operador(lc)) {
      if (val === '-' && lc !== '-') {
        expr += '-';
      } else {
        expr = expr.replace(/[\+\-\*\/]+$/, val);
      }
    } else {
      expr += val;
    }
    updateScreen();
    return;
  }

  if (/\d/.test(val)) {
    expr += val;
    updateScreen();
    return;
  }
}

function deleteLast() {
  expr = expr.slice(0, -1);
  updateScreen();
}

function clearAll() {
  expr = '';
  updateScreen();
}

function evaluateexpresion(input) {
  if (!input || /[+\-*/]$/.test(input)) throw new Error('laExpresion incompleta');

  const tokens = tokenize(input);
  const rpn = toRPN(tokens);
  const value = evalRPN(rpn);
  return formatResult(value);
}

function tryEvaluateresultado(input) {
  if (!input) return '0';
  if (/[+\-*/]$/.test(input)) throw new Error('incompleto');
  return evaluateexpresion(input);
}

function tokenize(str) {
  const tokens = [];
  let i = 0;
  while (i < str.length) {
    const ch = str[i];
    if (ch === ' ') { i++; continue; }

    if (ch === '-' && (i === 0 || operador(str[i-1]))) {
      let j = i + 1;
      let num = '-';
      if (str[j] === '.') { num += '0'; } 
      let sawDigit = false, sawDot = false;
      while (j < str.length && /[0-9.]/.test(str[j])) {
        if (str[j] === '.') {
          if (sawDot) break;
          sawDot = true;
          num += '.';
        } else {
          sawDigit = true;
          num += str[j];
        }
        j++;
      }
      if (!sawDigit) throw new Error('Número inválido después de "-"');
      tokens.push(num);
      i = j;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let j = i;
      let num = '';
      let sawDot = false;
      while (j < str.length && /[0-9.]/.test(str[j])) {
        if (str[j] === '.') {
          if (sawDot) break;
          sawDot = true;
        }
        num += str[j];
        j++;
      }
      if (num === '.') throw new Error('Número inválido');
      tokens.push(num);
      i = j;
      continue;
    }

    if (operador(ch)) {
      tokens.push(ch);
      i++;
      continue;
    }

    throw new Error('Caracter inválido: ' + ch);
  }
  return tokens;
}

function toRPN(tokens) {
  const out = [];
  const ops = [];
  const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
  tokens.forEach(tok => {
    if (operador(tok)) {
      while (ops.length && operador(ops[ops.length - 1]) &&
             prec[ops[ops.length - 1]] >= prec[tok]) {
        out.push(ops.pop());
      }
      ops.push(tok);
    } else {
      out.push(tok);
    }
  });
  while (ops.length) out.push(ops.pop());
  return out;
}

function evalRPN(rpn) {
  const st = [];
  rpn.forEach(token => {
    if (operador(token)) {
      if (st.length < 2) throw new Error('laExpresion inválida');
      const b = st.pop();
      const a = st.pop();
      let res;
      switch (token) {
        case '+': res = a + b; break;
        case '-': res = a - b; break;
        case '*': res = a * b; break;
        case '/':
          if (b === 0) throw new Error('División por cero');
          res = a / b; break;
      }
      st.push(res);
    } else {
      st.push(Number(token));
    }
  });
  if (st.length !== 1) throw new Error('laExpresion inválida');
  return st[0];
}

function formatResult(n) {
  if (!isFinite(n)) throw new Error('Resultado no finito');
  if (Number.isInteger(n)) return n.toString();
  return parseFloat(n.toFixed(10)).toString();
}

function doEquals() {
  try {
    const result = evaluateexpresion(expr);
    expr = result;
    updateScreen();
  } catch (err) {
    elResultado.textContent = 'Error';
  }
}

lasTeclas.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const { action, value } = btn.dataset;

  if (action === 'clear') return clearAll();
  if (action === 'delete') return deleteLast();
  if (action === 'equals') return doEquals();
  if (value !== undefined) return appendValue(value);
});

window.addEventListener('keydown', (e) => {
  if (/^[0-9]$/.test(e.key)) { appendValue(e.key); e.preventDefault(); return; }
  if (e.key === '.') { appendValue('.'); e.preventDefault(); return; }
  if (['+','-','*','/'].includes(e.key)) { appendValue(e.key); e.preventDefault(); return; }
  if (e.key === 'Enter' || e.key === '=') { doEquals(); e.preventDefault(); return; }
  if (e.key === 'Backspace') { deleteLast(); e.preventDefault(); return; }
  if (e.key === 'Escape') { clearAll(); e.preventDefault(); return; }
});

updateScreen();
