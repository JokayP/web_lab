import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Field from '../molecules/Field';
import { PrimaryButton } from '../atoms/Controls';

const topics = ['Suma', 'Calculadora', 'API REST'];
const ratings = ['Fácil', 'Intermedia', 'Difícil'];
const schema = z.object({
  name: z.string().trim().min(2, 'Escribe al menos dos caracteres.'),
  topic: z.enum(topics, { error: 'Selecciona una herramienta.' }),
  rating: z.enum(ratings, { error: 'Indica el nivel de dificultad.' }),
  comment: z.string().trim().min(10, 'Escribe al menos 10 caracteres.').max(500, 'El máximo es de 500 caracteres.'),
  completed: z.boolean(),
});

export default function PracticeForm() {
  const [submission, setSubmission] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', topic: '', rating: '', comment: '', completed: false },
  });

  function accessibility(field) {
    return { 'aria-invalid': !!errors[field], 'aria-describedby': errors[field] ? field + '-error' : undefined };
  }
  function errorFor(field) {
    return errors[field] && <p id={field + '-error'} className="text-sm text-red-800">{errors[field].message}</p>;
  }

  return <section>
    <h1>Formulario</h1>
    <p className="intro">Registra tu experiencia con una herramienta del laboratorio.</p>
    {submission ? <div className="space-y-4">
      <p role="status" className="demo"><strong>Práctica registrada en esta vista.</strong></p>
      <dl className="space-y-2">
        <dt>Estudiante</dt><dd>{submission.name}</dd>
        <dt>Herramienta y dificultad</dt><dd>{submission.topic} · {submission.rating}</dd>
        <dt>Observaciones</dt><dd className="whitespace-pre-wrap wrap-anywhere">{submission.comment}</dd>
        <dt>Estado</dt><dd>{submission.completed ? 'Completada' : 'En progreso'}</dd>
      </dl>
      <button className="textlink" onClick={() => { reset(); setSubmission(null); }}>Nueva práctica</button>
    </div> : <form noValidate onSubmit={handleSubmit(setSubmission)} className="practice space-y-5">
      <div><Field label="Nombre" autoComplete="given-name" {...register('name')} {...accessibility('name')} />{errorFor('name')}</div>
      <div><label>Herramienta<select required {...register('topic')} {...accessibility('topic')}>
        <option value="">Selecciona una herramienta</option>
        {topics.map(topic => <option key={topic}>{topic}</option>)}
      </select></label>{errorFor('topic')}</div>
      <fieldset><legend>Dificultad</legend>
        <div className="flex flex-wrap gap-3">{ratings.map(rating => <label key={rating} className="option">
          <input type="radio" value={rating} {...register('rating')} {...accessibility('rating')} />{rating}
        </label>)}</div>{errorFor('rating')}
      </fieldset>
      <div><label>Observaciones<textarea rows={3} required placeholder="¿Qué probaste y qué resultado obtuviste?" {...register('comment')} {...accessibility('comment')} /></label>{errorFor('comment')}</div>
      <label className="option"><input type="checkbox" {...register('completed')} />Completé la práctica</label>
      <PrimaryButton>Enviar formulario</PrimaryButton>
    </form>}
  </section>;
}
