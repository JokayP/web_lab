import LoginForm from '../organisms/LoginForm';

export function LoginPage({ onSuccess }) {
  return <>
    <h1>Iniciar sesión</h1>
    <p className="intro">Accede a tu laboratorio de prácticas.</p>
    <LoginForm onSuccess={onSuccess} />
  </>;
}
