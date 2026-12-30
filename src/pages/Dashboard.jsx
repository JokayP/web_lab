import { useRef } from 'react';
import { useLab, useLabAction } from '../LabContext';
import Icon from '../atoms/Icon';
import ActivityCharts from '../organisms/ActivityCharts';

const tools = [
  { id: 'sum', short: 'Suma', title: 'Suma de dos números', hint: 'Suma enteros o decimales' },
  { id: 'calculator', short: 'Calculadora', title: 'Calculadora', hint: 'Encadena operaciones' },
  { id: 'api', short: 'API REST', title: 'API REST', hint: 'Explora Rick and Morty' },
  { id: 'form', short: 'Formulario', title: 'Formulario', hint: 'Registra una práctica' },
];
const clock = new Intl.DateTimeFormat('es-EC', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

function ToolCards({ onSelect }) {
  const { latest, journal, draft } = useLab();
  function caption({ id, hint }) {
    if (id === 'form') {
      if (draft) return 'Continuar borrador';
      const pending = journal.records.filter(record => !record.completed).length;
      if (pending) return pending === 1 ? '1 práctica pendiente' : pending + ' prácticas pendientes';
      if (journal.records.length) return 'Revisar mis prácticas';
    }
    if (!latest[id]) return hint;
    return (id === 'api' ? 'Última consulta · ' : 'Último resultado · ') + latest[id];
  }
  return <nav className="tool-grid" aria-label="Herramientas">
    {tools.map(tool => <button className={'tool-card tone-' + tool.id} key={tool.id} onClick={() => onSelect(tool.id)}>
      <span className="tool-icons">
        <span className="tool-icon"><Icon name={tool.id} size={23} /></span>
        <Icon name="arrow" size={19} />
      </span>
      <strong>{tool.title}</strong>
      <span className="tool-hint">{caption(tool)}</span>
    </button>)}
  </nav>;
}

function RecentActivity({ recent }) {
  return <section className="panel recent">
    <h3>Actividad reciente</h3>
    {recent.length === 0 ? <p className="empty-log">
      <Icon name="clock" />Aquí verás las últimas cinco acciones de esta sesión.
    </p> : <ol>{recent.map(({ tool, at, detail }, index) =>
      <li key={at + '-' + index} className={'tone-' + tool}>
        <span className="event-tool"><Icon name={tool} size={17} />{tools.find(t => t.id === tool).short}</span>
        <span className="event-detail">{detail}</span>
        <time dateTime={new Date(at).toISOString()}>{clock.format(at)}</time>
      </li>
    )}</ol>}
  </section>;
}

function StorageControls() {
  const dialog = useRef(null);
  const send = useLabAction();
  const { saved } = useLab();
  return <footer className="storage">
    {saved ? <p>Este navegador guarda solo los totales del panel.</p> :
      <p role="alert">No se pudieron actualizar los totales en el navegador.</p>}
    <button className="reset-stats" onClick={() => dialog.current.showModal()}>
      <Icon name="reset" size={15} />Borrar estadísticas
    </button>
    <dialog ref={dialog} aria-labelledby="reset-title" aria-describedby="reset-description">
      <h2 id="reset-title">¿Borrar las estadísticas?</h2>
      <p id="reset-description">Se borrarán los totales de este navegador y la actividad reciente del panel. Tus prácticas e historiales de cálculo seguirán disponibles durante esta sesión.</p>
      <form method="dialog">
        <button autoFocus>Cancelar</button>
        <button className="confirm-reset" onClick={() => send({ type: 'reset' })}>Borrar estadísticas</button>
      </form>
    </dialog>
  </footer>;
}

export default function Dashboard({ onSelect }) {
  const lab = useLab();
  const send = useLabAction();
  return <div className="appear">
    <header className="welcome">
      <h1>Hola, estudiante</h1>
      <p>{lab.recent.length ? 'Retoma una herramienta o revisa tu progreso.' :
        'Elige una herramienta para empezar a practicar.'}</p>
    </header>
    <ToolCards onSelect={onSelect} />
    <section aria-labelledby="overview">
      <div className="overview-heading">
        <h2 id="overview">Resumen de actividad</h2>
        <div className="scope" role="group" aria-label="Periodo del resumen">
          {['totals', 'session'].map(value => <button key={value} aria-pressed={lab.scope === value}
            onClick={() => send({ type: 'scope', value })}>{value === 'totals' ? 'Acumulado' : 'Esta sesión'}</button>)}
        </div>
      </div>
      <ActivityCharts counts={lab[lab.scope]} tools={tools} />
    </section>
    <RecentActivity recent={lab.recent} />
    <StorageControls />
  </div>;
}
