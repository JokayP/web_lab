export const initialState = { display: '0', previous: null, operator: null, fresh: true };

const operations = {
  '+': (a, b) => a + b,
  '−': (a, b) => a - b,
  '×': (a, b) => a * b,
  '÷': (a, b) => a / b,
};

export function formatNumber(value) {
  return Number.isFinite(value) ? String(Number(value.toPrecision(12))) : 'Error';
}

export function evaluatesOperation({ operator, fresh }, key) {
  return operator !== null && (key === '=' || (!fresh && Object.hasOwn(operations, key)));
}

export function calculator(state, key) {
  if (key === 'AC') return initialState;
  if (state.display === 'Error') state = initialState;
  const { display, previous, operator, fresh } = state;
  const value = Number(display);

  if (/^\d$/.test(key)) {
    if (!fresh && display.replace(/\D/g, '').length >= 12) return state;
    return { ...state, display: fresh || display === '0' ? key : display + key, fresh: false };
  }
  if (key === '.') {
    if (!fresh && display.includes('.')) return state;
    return { ...state, display: fresh ? '0.' : display + '.', fresh: false };
  }
  if (key === 'DEL') {
    const remaining = display.slice(0, -1);
    return { ...state, display: fresh || !Number.isFinite(Number(remaining)) ? '0' : remaining || '0', fresh: false };
  }
  if (key === '±' || key === '%') {
    return { ...state, display: formatNumber(key === '±' ? -value : value / 100), fresh: false };
  }
  if (key !== '=' && !Object.hasOwn(operations, key)) return state;
  if (key === '=' && !operator) return state;
  const evaluate = evaluatesOperation(state, key);
  const result = evaluate ? formatNumber(operations[operator](previous, value)) : display;
  if (key === '=' || result === 'Error') return { ...initialState, display: result };
  return { display: result, previous: Number(result), operator: key, fresh: true };
}
