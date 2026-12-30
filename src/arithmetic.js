import { calculator, evaluatesOperation, initialState } from './calculator.js';

// Align decimal places before adding so the sum keeps all significant digits.
function decimalParts(input) {
  const [mantissa, exponent = '0'] = input.toLowerCase().split('e');
  if (!Number.isFinite(Number(input)) || Math.abs(Number(exponent)) > 1000) {
    throw new RangeError('Usa números finitos con exponentes entre −1000 y 1000.');
  }
  const [whole, fraction = ''] = mantissa.split('.');
  return { digits: BigInt(whole + fraction), scale: fraction.length - Number(exponent) };
}

export function addDecimals(first, second) {
  const a = decimalParts(first);
  const b = decimalParts(second);
  const scale = Math.max(0, a.scale, b.scale);
  const align = n => n.digits * 10n ** BigInt(scale - n.scale);
  const total = align(a) + align(b);
  if (!scale || total === 0n) return String(total);
  const digits = String(total < 0n ? -total : total).padStart(scale + 1, '0');
  const fraction = digits.slice(-scale).replace(/0+$/, '');
  return (total < 0n ? '-' : '') + digits.slice(0, -scale) + (fraction ? '.' + fraction : '');
}

export function remember(history, entry) {
  return [entry, ...history].slice(0, 10);
}

const shortcuts = { '*': '×', '/': '÷', '-': '−', ',': '.', Enter: '=', Backspace: 'DEL', Escape: 'AC' };

export function calculatorKey(key) {
  if (/^[0-9.+%=]$/.test(key)) return key;
  return Object.hasOwn(shortcuts, key) ? shortcuts[key] : null;
}

export const initialSession = { state: initialState, history: [] };

export function calculatorSession({ state, history }, action) {
  if (action.type === 'clear') return { state, history: [] };
  if (action.type === 'reuse') {
    return { state: { ...initialState, display: action.value }, history };
  }
  const { key } = action;
  const next = calculator(state, key);
  if (evaluatesOperation(state, key) && next.display !== 'Error') {
    const expression = [state.previous, state.operator, state.display].join(' ');
    history = remember(history, { expression, result: next.display });
  }
  return { state: next, history };
}
