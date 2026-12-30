import { useEffect, useRef, useState } from 'react';
import Field from '../molecules/Field';
import { characterUrl, fetchCharacters, statusLabels } from '../characters';

const initialFilters = { term: '', status: '', page: 1 };

function Pagination({ page, pages, onChange }) {
  if (pages < 2) return null;
  return <nav className="pagination" aria-label="Páginas de personajes">
    <button disabled={page === 1} onClick={() => onChange(page - 1)}>Anterior</button>
    <span>{page} de {pages}</span>
    <button disabled={page === pages} onClick={() => onChange(page + 1)}>Siguiente</button>
  </nav>;
}

export default function CharacterSearch() {
  const [filters, setFilters] = useState(initialFilters);
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState(null);
  const [selected, setSelected] = useState(null);
  const [lastId, setLastId] = useState(null);
  const { term, status, page } = filters;
  const url = characterUrl(filters);
  const lastCard = useRef(null);
  const results = useRef(null);

  function filterBy(changes) {
    setFilters({ ...filters, ...changes, page: 1 });
  }

  function changePage(page) {
    setFilters({ ...filters, page });
    results.current.focus();
  }

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const timeout = setTimeout(() => controller.abort('timeout'), 10000);
      try {
        const data = await fetchCharacters(url, controller.signal);
        if (!controller.signal.aborted) setResponse({ url, attempt, ...data });
      } catch {
        if (!controller.signal.aborted || controller.signal.reason === 'timeout') {
          setResponse({ url, attempt, error: true });
        }
      } finally {
        clearTimeout(timeout);
      }
    }, page === 1 ? 400 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url, page, attempt]);

  useEffect(() => {
    if (!selected) lastCard.current?.focus();
  }, [selected]);

  if (selected) return <section className="space-y-4">
    <button autoFocus className="textlink" onClick={() => {
      setLastId(selected.id);
      setSelected(null);
    }}>Volver a resultados</button>
    <h1>{selected.name}</h1>
    <img className="mx-auto h-40 object-contain" src={selected.image} alt="" />
    <p>{selected.species} · {statusLabels[selected.status]}</p>
    <dl className="space-y-1">
      <dt>Origen</dt><dd>{selected.origin?.name ?? 'Desconocido'}</dd>
      <dt>Última ubicación</dt><dd>{selected.location?.name ?? 'Desconocida'}</dd>
      <dt>Episodios</dt><dd>{selected.episode?.length ?? 'Sin datos'}</dd>
    </dl>
  </section>;

  const pending = response?.url !== url || response?.attempt !== attempt;
  return <section>
    <h1>Rick and Morty</h1>
    <p className="intro">Consulta la API de Rick and Morty por nombre y abre la ficha de un personaje.</p>
    <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
      <Field label="Buscar personajes" type="search" required={false} placeholder="Por ejemplo, Morty"
        value={term} onChange={event => filterBy({ term: event.target.value })} />
      <label>Estado<select value={status} onChange={event => filterBy({ status: event.target.value })}>
        <option value="">Todos</option>
        {Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
    </div>
    {(term || status) && <button className="textlink" onClick={() => setFilters(initialFilters)}>Limpiar filtros</button>}
    <div className="mt-5" ref={results} tabIndex={-1}>
      {pending ? <p role="status">Buscando personajes…</p> : response.error ? <div role="alert">
        <p>No se pudo consultar la API de Rick and Morty.</p>
        <button className="textlink mt-2" onClick={() => setAttempt(attempt + 1)}>Reintentar</button>
      </div> : response.characters.length === 0 ? <p role="status">No hay personajes para esa búsqueda.</p> : <>
        <p role="status">{response.count} {response.count === 1 ? 'personaje' : 'personajes'} · Página {page} de {response.pages}</p>
        <Pagination page={page} pages={response.pages} onChange={changePage} />
        <ul className="grid grid-cols-2 gap-3">{response.characters.map(character => <li className="min-w-0" key={character.id}>
          <button className="character-card wrap-anywhere" onClick={() => setSelected(character)}
            ref={character.id === lastId ? lastCard : null}>
            <img src={character.image} loading="lazy" alt="" />
            <strong>{character.name}</strong><span>{statusLabels[character.status]}</span>
          </button>
        </li>)}</ul>
        <Pagination page={page} pages={response.pages} onChange={changePage} />
      </>}
    </div>
  </section>;
}
