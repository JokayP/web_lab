import { createContext, useCallback, useContext, useEffect, useReducer, useState } from 'react';
import { createLab, labReducer, loadTotals, saveTotals } from './activity';

const LabContext = createContext(null);
const ActionContext = createContext(null);

export function LabProvider({ children }) {
  const [lab, dispatch] = useReducer(labReducer, null, () => createLab(loadTotals()));
  const [saved, setSaved] = useState(true);
  const send = useCallback(action => dispatch({ ...action, at: Date.now() }), []);

  useEffect(() => {
    setSaved(saveTotals(lab.totals));
  }, [lab.totals]);

  return <ActionContext.Provider value={send}>
    <LabContext.Provider value={{ ...lab, saved }}>{children}</LabContext.Provider>
  </ActionContext.Provider>;
}

export function useLab() {
  return useContext(LabContext);
}

export function useLabAction() {
  return useContext(ActionContext);
}
