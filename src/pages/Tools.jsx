import { useEffect, useState } from 'react';
import { addDecimals, calculatorKey, remember } from '../arithmetic';
import { useLab, useLabAction } from '../LabContext';

import Field from '../molecules/Field';
import { PrimaryButton } from '../atoms/Controls';

function History({ entries, onReuse, onClear }) {
  if (!entries.length) return null;
  return <section className="history">
    <div className="flex items-center justify-between">
      <h2>Historial</h2>
      <button className="textlink" onClick={onClear}>Borrar historial</button>
    </div>
    <ol>{entries.map(({ expression, result }, index) => <li key={index}>
      <button className="entry" onClick={() => onReuse(result)}>
        <span>{expression} = <strong>{result}</strong></span>
        <span className="action">Usar resultado</span>
      </button>
    </li>)}</ol>
  </section>;
}

export function Sum() {
  const send = useLabAction();
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  function clearResult() {
    setError('');
    setResult(null);
  }
  function add(event) {
    event.preventDefault();
    try {
      const total = addDecimals(first, second);
      setResult(total);
      const entry = { expression: first + ' + ' + second, result: total };
      setHistory(remember(history, entry));
      send({ type: 'sum', ...entry });
    } catch (error) {
      setError(error.message);
    }
  }
  function reuse(value) {
    clearResult();
    setFirst(value);
    setSecond('');
  }
  return <>
    <form onSubmit={add} onChange={clearResult} className="space-y-5">
      <h1>Suma de dos números</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Número 1" name="first" type="number" step="any" placeholder="0"
          value={first} onChange={event => setFirst(event.target.value)} />
        <Field label="Número 2" name="second" type="number" step="any" placeholder="0"
          value={second} onChange={event => setSecond(event.target.value)} />
      </div>
      <PrimaryButton>Sumar</PrimaryButton>
      {error && <p role="alert" className="text-red-800">{error}</p>}
      <p className="result">Resultado <output className="wrap-anywhere">{result ?? '—'}</output></p>
      <button type="button" className="textlink" onClick={() => reuse('')}>Limpiar campos</button>
    </form>
    <History entries={history} onReuse={reuse} onClear={() => setHistory([])} />
  </>;
}

const keys = ['AC', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
const names = { AC: 'Reiniciar', '±': 'Cambiar signo', '%': 'Porcentaje', '÷': 'Dividir', '×': 'Multiplicar', '−': 'Restar', '+': 'Sumar', '.': 'Decimal', '=': 'Igual' };

export function Calculator() {
  const { state, history } = useLab().calculator;
  const send = useLabAction();
  const dispatch = command => send({ type: 'calculator', command });
  const press = key => dispatch({ type: 'press', key });
  useEffect(() => {
    function onKey(event) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented) return;
      if (event.key === 'Enter' && event.target.closest('button')) return;
      const key = calculatorKey(event.key);
      if (!key) return;
      event.preventDefault();
      send({ type: 'calculator', command: { type: 'press', key } });
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [send]);
  return <section>
    <h1>Calculadora</h1>
    <div className="phone">
      <div className="flex items-center justify-between text-sm text-stone-300">
        <span>{state.operator ? state.previous + ' ' + state.operator : 'Cálculo básico'}</span>
        <button onClick={() => press('DEL')} aria-label="Borrar último dígito" className="px-3 py-2 text-xl">⌫</button>
      </div>
      <output aria-live="polite" className={state.display.length > 9 ? 'long' : ''}>{state.display}</output>
      <div className="grid grid-cols-4 gap-2">{keys.map((key, index) =>
        <button key={key} aria-label={names[key] ?? key} onClick={() => press(key)}
          className={'key ' + (index < 3 ? 'utility ' : '') + ('÷×−+='.includes(key) ? 'operator ' : '') + (key === '0' ? 'col-span-2' : '')}>{key}</button>
      )}</div>
    </div>
    <p className="mt-4 text-center text-sm text-stone-600">Teclado · Enter o = para calcular · Esc para reiniciar</p>
    <History entries={history} onReuse={value => dispatch({ type: 'reuse', value })}
      onClear={() => dispatch({ type: 'clear' })} />
  </section>;
}
