import { useReducer, useState } from 'react';
import { calculator, formatNumber, initialState } from '../calculator';

import Field from '../molecules/Field';
import { PrimaryButton } from '../atoms/Controls';

export function Sum() {
  const [result, setResult] = useState(null);
  function add(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(formatNumber(Number(data.get('first')) + Number(data.get('second'))));
  }
  return <form onSubmit={add} onChange={() => setResult(null)} className="space-y-5">
    <h1>Suma de dos números</h1>
    <div className="grid gap-4 sm:grid-cols-2">
      {['first', 'second'].map((name, i) => <Field key={name} label={`Número ${i + 1}`}
        name={name} type="number" step="any" placeholder="0" />
      )}
    </div>
    <PrimaryButton>Sumar</PrimaryButton>
    <p className="result">Resultado <output>{result ?? '—'}</output></p>
  </form>;
}

const keys = ['AC', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
const names = { AC: 'Reiniciar', '±': 'Cambiar signo', '%': 'Porcentaje', '÷': 'Dividir', '×': 'Multiplicar', '−': 'Restar', '+': 'Sumar', '.': 'Decimal', '=': 'Igual' };

export function Calculator() {
  const [state, press] = useReducer(calculator, initialState);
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
  </section>;
}
