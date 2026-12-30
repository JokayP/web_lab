import test from 'node:test';
import assert from 'node:assert/strict';
import { createLab, labReducer, loadTotals, saveTotals, summarize } from './src/activity.js';

const sum = { type: 'sum', expression: '12 + 3', result: '15', at: 100 };
const query = { type: 'api', term: 'Morty', page: 1, count: 68, at: 200 };
const save = completed => ({
  type: 'journal', at: 300,
  command: { type: 'save', data: { topic: 'Suma', name: 'Ana', comment: 'Private notes', completed } },
});
const edit = { type: 'journal', command: { type: 'edit' } };
const startNew = { type: 'journal', command: { type: 'new' } };
const run = (actions, initial = createLab()) => actions.reduce(labReducer, initial);

test('Tracks each successful operation once, independently of calculator history', () => {
  const commands = ['2', '+', '3', '×', '4', '=', '÷', '0', '='].map(key => ({
    type: 'calculator', command: { type: 'press', key },
  }));
  const lab = run([sum, ...commands, { type: 'calculator', command: { type: 'clear' } }]);
  assert.equal(lab.calculator.history.length, 0);
  assert.equal(lab.session.calculator, 2);
  assert.equal(summarize(lab.totals).calculations, 3);
  assert.equal(lab.latest.calculator, '20');
  assert.equal(lab.recent[0].detail, '5 × 4 = 20');
});

test('Skips the initial catalogue and tracks filtered results, empty searches and other pages', () => {
  const initial = { ...query, term: '' };
  const lab = run([initial, query, { ...query, count: 0 }, { ...initial, status: 'Con vida' }, { ...initial, page: 2 }]);
  assert.equal(lab.session.api, 4);
  assert.match(lab.recent[0].detail, /Pág. 2/);
  assert.match(lab.recent[2].detail, /0 personajes/);
});

test('Keeps the latest five actions while preserving per-tool previews and totals', () => {
  const lab = run([query, ...Array.from({ length: 12 }, (_, at) => ({ ...sum, at }))]);
  assert.deepEqual(lab.recent.map(entry => entry.at), [11, 10, 9, 8, 7]);
  assert.equal(lab.latest.api, 'Morty');
  assert.equal(lab.session.sum, 12);
  assert.equal(lab.totals.sum, 12);
});

test('Updates the completion rate when a practice is edited or reopened', () => {
  const lab = run([save(false), edit, save(true), edit, save(true), startNew, save(false)]);
  assert.equal(lab.session.form, 2);
  assert.equal(lab.totals.completed, 1);
  assert.equal(summarize(lab.totals).percent, 50);
  const reopened = run([{ type: 'journal', command: { type: 'view', index: 0 } }, edit, save(false)], lab);
  assert.equal(reopened.totals.completed, 0);
  assert.equal(summarize(reopened.session).pending, 2);
});

test('Persists only counters across logins and separates current activity from totals', () => {
  const storage = {
    setItem(key, value) { this[key] = value; },
    getItem(key) { return this[key]; },
    removeItem(key) { delete this[key]; },
  };
  const first = run([query, save(true), sum]);
  assert.equal(saveTotals(first.totals, storage), true);
  assert.deepEqual(JSON.parse(storage['web_lab.activity.v1']), {
    api: 1, sum: 1, form: 1, calculator: 0, completed: 1,
  });
  const next = createLab(loadTotals(storage));
  assert.deepEqual(next.totals, first.totals);
  assert.deepEqual(next.recent, []);
  assert.deepEqual(next.journal.records, []);
  const lab = run([save(false), { type: 'scope', value: 'session' }], next);
  assert.equal(summarize(lab[lab.scope]).percent, 0);
  assert.equal(summarize(lab.totals).percent, 50);
  saveTotals(createLab().totals, storage);
  assert.equal(storage['web_lab.activity.v1'], undefined);
});

test('Clears statistics without discarding a draft or journal and handles later edits', () => {
  const lab = run([sum, save(true), edit, { type: 'draft', value: true }, { type: 'reset' }]);
  assert.deepEqual(lab.session, createLab().session);
  assert.deepEqual(lab.totals, lab.session);
  assert.deepEqual(lab.recent, []);
  assert.deepEqual(lab.latest, {});
  assert.equal(lab.draft, true);
  assert.equal(lab.journal.records.length, 1);
  const updated = run([save(false), edit, save(true)], lab);
  assert.equal(updated.totals.form, 1);
  assert.equal(updated.totals.completed, 1);
  assert.equal(updated.draft, false);
});

test('Uses safe empty chart values for corrupt or unavailable browser storage', () => {
  const empty = createLab().totals;
  const blocked = { getItem() { throw new Error('disabled'); } };
  for (const data of ['{', 'null', '{}', JSON.stringify({ ...empty, api: -1 }), JSON.stringify({ ...empty, completed: 3 })]) {
    assert.deepEqual(loadTotals({ getItem: () => data }), empty);
  }
  assert.deepEqual(loadTotals(blocked), empty);
  assert.equal(saveTotals(empty, blocked), false);
  assert.deepEqual(summarize(empty), { calculations: 0, percent: 0, pending: 0, max: 1 });
});
