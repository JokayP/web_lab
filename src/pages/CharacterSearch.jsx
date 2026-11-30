import { useEffect, useState } from 'react';
import Field from '../molecules/Field';

const statusLabels = { Alive: 'Con vida', Dead: 'Sin vida', unknown: 'Desconocido' };
const pause = 400;

export default function CharacterSearch() {
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState(null);
  const [selected, setSelected] = useState(null);
  const term = query.trim();

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const url = new URL('https://rickandmortyapi.com/api/character/');
      if (term) url.searchParams.set('name', term);

      try {
        const result = await fetch(url, { signal: controller.signal });
        if (!result.ok && result.status !== 404) throw new Error('No se pudo consultar la API.');
        const characters = result.status === 404 ? [] : (await result.json()).results;
        if (!controller.signal.aborted) setResponse({ term, attempt, characters });
      } catch {
        if (!controller.signal.aborted) setResponse({ term, attempt, error: true });
      }
    }, pause);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, attempt]);

  if (selected) return <section className="space-y-4">
    <button className="textlink" onClick={() => setSelected(null)}>Volver a resultados</button>
    <h1>{selected.name}</h1>
    <img className="mx-auto h-40 object-contain" src={selected.image} alt="" />
    <p>{selected.species} · {statusLabels[selected.status]}</p>
    <dl className="space-y-1">
      <dt>Origen</dt><dd>{selected.origin.name}</dd>
      <dt>Última ubicación</dt><dd>{selected.location.name}</dd>
    </dl>
  </section>;

  const pending = response?.term !== term || response?.attempt !== attempt;
  return <section>
    <h1>Rick and Morty</h1>
    <p className="intro">Consulta la API de Rick and Morty por nombre y abre la ficha de un personaje.</p>
    <Field label="Buscar personajes" type="search" required={false} placeholder="Por ejemplo, Morty" value={query} onChange={event => setQuery(event.target.value)} />
    <div className="mt-5" aria-live="polite">
      {pending ? <p>Buscando personajes…</p> : response.error ? <div>
        <p>No se pudo consultar la API de Rick and Morty.</p>
        <button className="textlink mt-2" onClick={() => setAttempt(attempt + 1)}>Reintentar</button>
      </div> : response.characters.length === 0 ? <p>No hay personajes para esa búsqueda.</p> :
        <ul className="grid grid-cols-2 gap-3">{response.characters.map(character => <li key={character.id}>
          <button className="character-card" onClick={() => setSelected(character)}>
            <img src={character.image} loading="lazy" alt="" />
            <strong>{character.name}</strong><span>{statusLabels[character.status]}</span>
          </button>
        </li>)}</ul>}
    </div>
  </section>;
}
