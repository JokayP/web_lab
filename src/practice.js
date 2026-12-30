import { z } from 'zod';

export const topics = ['Suma', 'Calculadora', 'API REST'];
export const ratings = ['Fácil', 'Intermedia', 'Difícil'];
export const emptyPractice = { name: '', topic: '', rating: '', comment: '', completed: false };
export const commentLimit = 500;

export const practiceSchema = z.object({
  name: z.string().trim().min(2, 'Escribe al menos dos caracteres.'),
  topic: z.enum(topics, { error: 'Selecciona una herramienta.' }),
  rating: z.enum(ratings, { error: 'Indica el nivel de dificultad.' }),
  comment: z.string().trim().min(10, 'Escribe al menos 10 caracteres.')
    .max(commentLimit, 'El máximo es de 500 caracteres.'),
  completed: z.boolean(),
});

export const initialJournal = { records: [], selected: null, editing: true };

export function journalReducer(state, action) {
  switch (action.type) {
    case 'new':
      return { ...state, selected: null, editing: true };
    case 'edit':
      return { ...state, editing: true };
    case 'view':
      return { ...state, selected: action.index, editing: false };
    case 'save': {
      const records = [...state.records];
      const selected = state.selected ?? records.length;
      records[selected] = action.data;
      return { records, selected, editing: false };
    }
    default:
      return state;
  }
}
