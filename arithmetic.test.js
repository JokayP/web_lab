import test from 'node:test';
import assert from 'node:assert/strict';
import { addDecimals, calculatorKey, calculatorSession, initialSession } from './src/arithmetic.js';

test('Adds decimals, negative values and scientific notation without losing digits', () => {
  assert.equal(addDecimals('0.1', '0.2'), '0.3');
  assert.equal(addDecimals('-1.003', '1'), '-0.003');
  assert.equal(addDecimals('1.25e-3', '-.00125'), '0');
  assert.equal(addDecimals('1.2300e2', '0.040'), '123.04');
  assert.equal(addDecimals('9007199254740992', '1'), '9007199254740993');
  assert.throws(() => addDecimals('0', '1e-999999999'), RangeError);
});

function type(keys, start = initialSession) {
  return keys.reduce((session, key) => calculatorSession(session, { type: 'press', key: calculatorKey(key) }), start);
}

test('Records chained calculations and skips operator changes and errors', () => {
  const { history } = type(['2', '+', '*', '3', '-', '1', 'Enter', '/', '0', '=']);
  assert.deepEqual(history, [
    { expression: '6 − 1', result: '5' },
    { expression: '2 × 3', result: '6' },
  ]);
});

test('Reuses a result and clears the display and history independently', () => {
  const session = type(['1', ',', '5', '+', '2', '0', 'Backspace', '=', 'Escape']);
  assert.equal(session.state.display, '0');
  const restored = calculatorSession(session, { type: 'reuse', value: session.history[0].result });
  const next = type(['*', '2', '='], restored);
  assert.equal(next.state.display, '7');
  assert.deepEqual(calculatorSession(next, { type: 'clear' }), { state: next.state, history: [] });
});

test('Keeps the ten most recent calculations', () => {
  const keys = ['0', ...Array(12).fill(['+', '1', '=']).flat()];
  const { history } = type(keys);
  assert.equal(history.length, 10);
  assert.equal(history[0].result, '12');
  assert.equal(history[9].result, '3');
});
