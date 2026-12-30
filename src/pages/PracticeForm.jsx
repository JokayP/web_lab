import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { commentLimit, emptyPractice, practiceSchema, ratings, topics } from '../practice';
import { useLab, useLabAction } from '../LabContext';
import PracticeSummary from '../organisms/PracticeSummary';
import Field from '../molecules/Field';
import { PrimaryButton } from '../atoms/Controls';

export default function PracticeForm() {
  const { records, selected, editing } = useLab().journal;
  const send = useLabAction();
  const dispatch = command => send({ type: 'journal', command });
  const { register, handleSubmit, reset, watch, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(practiceSchema),
    defaultValues: emptyPractice,
  });
  const length = watch('comment').trim().length;
  useEffect(() => {
    send({ type: 'draft', value: editing && isDirty });
  }, [editing, isDirty, send]);

  function startForm(type) {
    reset(type === 'new' ? emptyPractice : records[selected]);
    dispatch({ type });
  }

  function viewRecord(index) {
    dispatch({ type: 'view', index });
  }

  function accessibility(field) {
    return { 'aria-invalid': !!errors[field], 'aria-describedby': errors[field] ? field + '-error' : undefined };
  }
  function errorFor(field) {
    return errors[field] && <p id={field + '-error'} className="text-sm text-red-800">{errors[field].message}</p>;
  }

  return <section>
    <h1>Formulario</h1>
    <p className="intro">Registra tu experiencia con una herramienta del laboratorio.</p>
    {!editing ? <PracticeSummary records={records} selected={selected} onSelect={viewRecord}
      onNew={() => startForm('new')} onEdit={() => startForm('edit')} /> :
    <form noValidate onSubmit={handleSubmit(data => dispatch({ type: 'save', data }))} className="practice space-y-5">
      {isDirty && <p className="text-sm text-stone-600">Puedes volver al panel sin perder este borrador durante la sesión.</p>}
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
      <div>
        <label>Observaciones<textarea rows={3} required placeholder="¿Qué probaste y qué resultado obtuviste?"
          {...register('comment')} {...accessibility('comment')}
          aria-describedby={errors.comment ? 'counter comment-error' : 'counter'} /></label>
        <p id="counter" className="mt-1 text-right text-sm text-stone-600">{length} / {commentLimit} caracteres · Mínimo 10</p>
        {errorFor('comment')}
      </div>
      <label className="option"><input type="checkbox" {...register('completed')} />Completé la práctica</label>
      <PrimaryButton>{selected === null ? 'Enviar formulario' : 'Guardar cambios'}</PrimaryButton>
      {records.length > 0 && <button type="button" className="textlink"
        onClick={() => viewRecord(selected ?? records.length - 1)}>Cancelar y volver al resumen</button>}
    </form>}
  </section>;
}
