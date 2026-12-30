export default function PracticeSummary({ records, selected, onSelect, onNew, onEdit }) {
  const current = records[selected];
  const completed = records.filter(record => record.completed).length;
  const download = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(records, null, 2));

  return <div className="space-y-5">
    <p role="status" className="demo"><strong>Práctica registrada en esta sesión.</strong></p>
    <dl className="space-y-2 wrap-anywhere">
      <dt>Estudiante</dt><dd>{current.name}</dd>
      <dt>Herramienta y dificultad</dt><dd>{current.topic} · {current.rating}</dd>
      <dt>Observaciones</dt><dd className="whitespace-pre-wrap">{current.comment}</dd>
      <dt>Estado</dt><dd>{current.completed ? 'Completada' : 'En progreso'}</dd>
    </dl>
    <div className="flex flex-wrap gap-x-6">
      <button className="textlink" onClick={onEdit}>Editar práctica</button>
      <button className="textlink" onClick={onNew}>Nueva práctica</button>
    </div>
    <section>
      <h2>Prácticas de la sesión</h2>
      <p className="my-2 text-sm text-stone-600">Completadas · {completed} de {records.length}</p>
      <progress className="mb-3 w-full accent-indigo-700" value={completed}
        max={records.length} aria-label="Prácticas completadas" />
      <ol>{records.map((record, index) => <li key={index}>
        <button className="entry" aria-current={selected === index ? 'true' : undefined}
          onClick={() => onSelect(index)}>
          <span>{index + 1}. {record.topic} · {record.name}</span>
          <span className="action">{selected === index ? 'En pantalla' : 'Ver resumen'}</span>
        </button>
      </li>)}</ol>
      <a className="textlink inline-block" href={download} download="practicas.json">Descargar prácticas (JSON)</a>
      <p className="text-sm text-stone-600">Si cierras sesión o recargas la página, se borrarán los registros.</p>
    </section>
  </div>;
}
