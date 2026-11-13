import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { finishStage } from '../utils/caseProgress';

const FIRST_STAGE = 'PreOperative';

const EMPTY = {
  patientName: '',
  doneStages: {},
  last: FIRST_STAGE, // stage the Procedure drawer row reopens
};

const CaseContext = createContext({
  ...EMPTY,
  startCase: () => {},
  setPatientName: () => {},
  markStage: () => {},
  visit: () => {},
});

/** In-memory state of the procedure case being worked on (design level: nothing is saved). */
export function CaseProvider({ children }) {
  const [state, setState] = useState(EMPTY);

  const startCase = useCallback((patientName = '') => {
    setState({ ...EMPTY, patientName });
  }, []);
  const setPatientName = useCallback(patientName => {
    setState(prev =>
      prev.patientName === patientName ? prev : { ...prev, patientName },
    );
  }, []);
  const markStage = useCallback(route => {
    setState(prev => ({
      ...prev,
      doneStages: finishStage(prev.doneStages, route),
    }));
  }, []);
  const visit = useCallback(route => {
    setState(prev => (prev.last === route ? prev : { ...prev, last: route }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      startCase,
      setPatientName,
      markStage,
      visit,
    }),
    [state, startCase, setPatientName, markStage, visit],
  );

  return <CaseContext.Provider value={value}>{children}</CaseContext.Provider>;
}

export const useCase = () => useContext(CaseContext);
