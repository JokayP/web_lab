import { calculatorSession, initialSession } from './arithmetic.js';
import { initialJournal, journalReducer } from './practice.js';

const storageKey = 'web_lab.activity.v1';
const zero = { sum: 0, calculator: 0, api: 0, form: 0, completed: 0 };

export function loadTotals(storage) {
  try {
    const saved = JSON.parse((storage ?? window.localStorage).getItem(storageKey));
    const counts = {};
    for (const key of Object.keys(zero)) {
      if (!Number.isSafeInteger(saved?.[key]) || saved[key] < 0) return zero;
      counts[key] = saved[key];
    }
    return counts.completed <= counts.form ? counts : zero;
  } catch {
    return zero;
  }
}

export function saveTotals(counts, storage) {
  try {
    const target = storage ?? window.localStorage;
    if (Object.values(counts).every(value => value === 0)) target.removeItem(storageKey);
    else target.setItem(storageKey, JSON.stringify(counts));
    return true;
  } catch {
    return false;
  }
}

export function createLab(totals = zero) {
  return {
    totals, session: zero, scope: 'totals', recent: [], latest: {},
    calculator: initialSession, journal: initialJournal, draft: false,
    trackedPractices: {},
  };
}

function record(state, tool, at, detail, preview, changes = { [tool]: 1 }) {
  function increment(counts) {
    const next = { ...counts };
    for (const [key, delta] of Object.entries(changes)) next[key] += delta;
    return next;
  }
  return {
    ...state,
    totals: increment(state.totals),
    session: increment(state.session),
    recent: [{ tool, at, detail }, ...state.recent].slice(0, 5),
    latest: { ...state.latest, [tool]: preview },
  };
}

export function labReducer(state, action) {
  switch (action.type) {
    case 'scope':
      return { ...state, scope: action.value };
    case 'reset':
      return {
        ...createLab(), scope: state.scope, calculator: state.calculator,
        journal: state.journal, draft: state.draft,
      };
    case 'sum':
      return record(state, 'sum', action.at, action.expression + ' = ' + action.result, action.result);
    case 'calculator': {
      const calculator = calculatorSession(state.calculator, action.command);
      const next = { ...state, calculator };
      const entry = calculator.history[0];
      if (!entry || entry === state.calculator.history[0]) return next;
      return record(next, 'calculator', action.at, entry.expression + ' = ' + entry.result, entry.result);
    }
    case 'api': {
      const { term, status, page, count } = action;
      // Do not count the automatic catalogue load when opening the tool.
      if (!term && !status && page === 1) return state;
      const query = [term, status].filter(Boolean).join(' · ') || 'Catálogo';
      const detail = [query, count === 1 ? '1 personaje' : count + ' personajes', 'Pág. ' + page].join(' · ');
      return record(state, 'api', action.at, detail, query);
    }
    case 'draft':
      return { ...state, draft: action.value };
    case 'journal': {
      const journal = journalReducer(state.journal, action.command);
      const next = { ...state, journal, draft: false };
      if (action.command.type !== 'save') return next;
      // A record can be edited repeatedly, including after a dashboard reset.
      const { selected } = journal;
      const { topic, completed } = journal.records[selected];
      const previous = state.trackedPractices[selected];
      next.trackedPractices = { ...state.trackedPractices, [selected]: completed };
      const status = completed ? 'Completada' : 'En progreso';
      return record(next, 'form', action.at, topic + ' · ' + status, topic, {
        form: previous === undefined ? 1 : 0,
        completed: Number(completed) - Number(previous ?? false),
      });
    }
    default:
      return state;
  }
}

export function summarize(counts) {
  return {
    calculations: counts.sum + counts.calculator,
    pending: counts.form - counts.completed,
    percent: counts.form ? Math.round(100 * counts.completed / counts.form) : 0,
    max: Math.max(1, counts.sum, counts.calculator, counts.api, counts.form),
  };
}
