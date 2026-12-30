import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyPractice, initialJournal, journalReducer, practiceSchema } from './src/practice.js';

const practice = {
  name: 'Ana', topic: 'API REST', rating: 'Intermedia',
  comment: 'Probé la búsqueda por estado.', completed: false,
};

test('Rejects missing fields and enforces trimmed comment limits', () => {
  const result = practiceSchema.safeParse(emptyPractice);
  assert.deepEqual(result.error.issues.map(issue => issue.path[0]), ['name', 'topic', 'rating', 'comment']);
  for (const size of [9, 10, 500, 501]) {
    const input = { ...practice, comment: ' ' + 'a'.repeat(size) + ' ' };
    assert.equal(practiceSchema.safeParse(input).success, size >= 10 && size <= 500);
  }
  assert.deepEqual(practiceSchema.parse({ ...practice, name: ' Ana ' }), practice);
});

test('Edits the first record without duplicating it or changing another practice', () => {
  const second = { ...practice, topic: 'Suma' };
  const journal = [
    { type: 'save', data: practice },
    { type: 'new' },
    { type: 'save', data: second },
    { type: 'view', index: 0 },
    { type: 'edit' },
  ].reduce(journalReducer, initialJournal);
  assert.equal(journal.editing, true);
  const updated = { ...practice, completed: true };
  const saved = journalReducer(journal, { type: 'save', data: updated });
  assert.deepEqual(saved, { records: [updated, second], selected: 0, editing: false });
  assert.deepEqual(journal.records, [practice, second]);
  assert.deepEqual(initialJournal.records, []);
});

test('Cancelling a new practice returns to the saved summary', () => {
  const journal = journalReducer(initialJournal, { type: 'save', data: practice });
  const draft = journalReducer(journal, { type: 'new' });
  assert.equal(draft.selected, null);
  assert.deepEqual(journalReducer(draft, { type: 'view', index: 0 }), journal);
});
