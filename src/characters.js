export const statusLabels = { Alive: 'Con vida', Dead: 'Sin vida', unknown: 'Desconocido' };

export function debounceName(onReady) {
  const timer = setTimeout(onReady, 4000);
  return () => clearTimeout(timer);
}

export function characterUrl({ term, status, page }) {
  const url = new URL('https://rickandmortyapi.com/api/character/');
  if (term.trim()) url.searchParams.set('name', term.trim());
  if (status) url.searchParams.set('status', status.toLowerCase());
  if (page > 1) url.searchParams.set('page', page);
  return url.href;
}

export async function fetchCharacters(url, signal, request = fetch) {
  const response = await request(url, { signal });
  if (response.status === 404) return { characters: [], count: 0, pages: 0 };
  if (!response.ok) throw new Error('API request failed.');

  const { results, info } = await response.json();
  if (!Array.isArray(results) || !Number.isInteger(info?.count) || !Number.isInteger(info.pages)) {
    throw new Error('Incomplete character response.');
  }
  return { characters: results, count: info.count, pages: info.pages };
}
