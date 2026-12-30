import Icon from '../atoms/Icon';
import { summarize } from '../activity';

function Metric({ label, value, icon }) {
  return <div className={'metric tone-' + icon}>
    <dt><Icon name={icon} size={17} />{label}</dt>
    <dd>{value}</dd>
  </div>;
}

export default function ActivityCharts({ counts, tools }) {
  const { calculations, pending, percent, max } = summarize(counts);
  return <>
    <dl className="metrics">
      <Metric label="Operaciones" value={calculations} icon="calculator" />
      <Metric label="Consultas API" value={counts.api} icon="api" />
      <Metric label="Prácticas" value={counts.form} icon="form" />
      <Metric label="Progreso" value={percent + '%'} icon="progress" />
    </dl>
    <div className="charts">
      <section className="panel">
        <h3>Actividad por herramienta</h3>
        <ul className="bars">{tools.map(({ id, short }) =>
          <li key={id} className={'tone-' + id}>
            <span>{short}</span>
            <div aria-hidden="true"><div style={{ width: (counts[id] / max * 100) + '%' }} /></div>
            <b>{counts[id]}</b>
          </li>
        )}</ul>
      </section>
      <section className="panel">
        <h3>Estado de las prácticas</h3>
        <div className="completion">
          <div className="ring" aria-hidden="true">
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="43" stroke={counts.form ? 'var(--amber)' : 'var(--track)'} />
              <circle cx="50" cy="50" r="43" stroke="var(--green)" pathLength="100"
                strokeDasharray={percent + ' 100'} transform="rotate(-90 50 50)" />
            </svg>
            <strong>{percent}%</strong>
          </div>
          <dl className="legend">
            <div><dt>Completadas</dt><dd>{counts.completed}</dd></div>
            <div><dt>Pendientes</dt><dd>{pending}</dd></div>
          </dl>
        </div>
      </section>
    </div>
  </>;
}
