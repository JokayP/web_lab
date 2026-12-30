import test from 'node:test';
import assert from 'node:assert/strict';
import { characterUrl, debounceName, fetchCharacters } from './src/characters.js';

test('Waits four seconds after the last edit and cancels pending searches on cleanup', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const terms = [];
  const cancelFirst = debounceName(() => terms.push('Mo'));
  t.mock.timers.tick(3000);
  cancelFirst();
  debounceName(() => terms.push('Morty'));
  t.mock.timers.tick(3999);
  assert.deepEqual(terms, []);
  t.mock.timers.tick(1);
  assert.deepEqual(terms, ['Morty']);
  const cancelLast = debounceName(() => terms.push('Rick'));
  cancelLast();
  t.mock.timers.tick(4000);
  assert.deepEqual(terms, ['Morty']);
});

test('Combines name, status and page without treating special characters as filters', () => {
  const url = new URL(characterUrl({ term: '  A & B  ', status: 'Alive', page: 3 }));
  assert.deepEqual(Object.fromEntries(url.searchParams), { name: 'A & B', status: 'alive', page: '3' });
  assert.equal(new URL(characterUrl({ term: ' ', status: '', page: 1 })).search, '');
});

test('Returns page metadata and forwards the abort signal to the request', async () => {
  const { signal } = new AbortController();
  const results = [{ id: 3, name: 'Summer' }];
  const data = await fetchCharacters('url', signal, async (url, options) => {
    assert.equal(options.signal, signal);
    return Response.json({ info: { count: 21, pages: 2 }, results });
  });
  assert.deepEqual(data, { characters: results, count: 21, pages: 2 });
});

test('Distinguishes empty results from server errors and malformed responses', async () => {
  const query = response => fetchCharacters('url', undefined, async () => response);
  assert.deepEqual(await query(new Response(null, { status: 404 })), { characters: [], count: 0, pages: 0 });
  await assert.rejects(query(new Response(null, { status: 503 })), /API/);
  await assert.rejects(query(Response.json({ results: [] })), /incomplete/i);
});
