import { useState } from 'react';
import { PrimaryButton } from '../atoms/Controls';
import Field from '../molecules/Field';

const demo = { username: 'estudiante', password: 'vector123' };

export default function LoginForm({ onSuccess }) {
  const [error, setError] = useState('');
  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (fields.get('username').trim() === demo.username && fields.get('password') === demo.password) {
      onSuccess();
    } else {
      setError('Revisa el usuario y la contraseña de la demo.');
    }
  }
  return <form onSubmit={submit} onChange={() => setError('')} className="space-y-5">
    <Field label="Usuario" name="username" autoComplete="username" placeholder="Tu nombre de usuario" />
    <Field label="Contraseña" name="password" type="password" autoComplete="current-password" placeholder="Tu contraseña" />
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    <PrimaryButton>Entrar al laboratorio</PrimaryButton>
    <aside className="demo"><strong>Acceso de demostración</strong>
      <p>Usuario <code>{demo.username}</code> · Clave <code>{demo.password}</code></p>
    </aside>
  </form>;
}
