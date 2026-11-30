import test from 'node:test';
import assert from 'node:assert/strict';
import { calculator, initialState } from './src/calculator.js';

const sequences = [
  [['0', '.', '1', '+', '0', '.', '2', '='], '0.3'],
  [['3', '+', '×', '4', '='], '12'],
  [['8', '÷', '0', '='], 'Error'],
  [['8', '÷', '0', '=', '4'], '4'],
  [['5', '±', '+', '2', '='], '-3'],
  [['5', '0', '%'], '0.5'],
  [['2', '+', '3', '×', '4', '='], '20'],
  [['9', '8', 'DEL'], '9'],
  [['4', '+', '2', 'AC'], '0'],
];

for (const [keys, expected] of sequences) {
  test(keys.join(' '), () => {
    assert.equal(keys.reduce(calculator, initialState).display, expected);
  });
}
