import LoginForm from '../organisms/LoginForm';

export function LoginPage({ onSuccess }) {
  return <>
    <h1>Iniciar sesión</h1>
    <p className="intro">Accede a tu laboratorio de prácticas.</p>
    <LoginForm onSuccess={onSuccess} />
  </>;
}

export function MenuPage({ onSelect }) {
  return <>
    <h1>Herramientas</h1>
    <div className="directory">
    <button className="choice" onClick={() => onSelect('sum')}><span aria-hidden="true">＋</span>Suma de dos números</button>
    <button className="choice" onClick={() => onSelect('calculator')}><span aria-hidden="true">＝</span>Calculadora</button>
    <button className="choice" onClick={() => onSelect('api')}><span aria-hidden="true">{'{}'}</span>API REST · Rick and Morty</button>
    <button className="choice" onClick={() => onSelect('form')}><span aria-hidden="true">☷</span>Formulario</button>
    </div>
  </>;
}
