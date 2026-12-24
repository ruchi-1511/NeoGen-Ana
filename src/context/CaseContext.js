import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { openPatient, savePatient as savePatientApi } from '../api/endpoints';
import { finishStage } from '../utils/caseProgress';
import { nextStageRoute } from '../navigation/flow';

// API POA_Type -> the screen's plan of anesthesia.
const PLAN_FROM_API = { General: 'GA', Regional: 'Regional', MAC: 'MAC' };

const EMPTY = {
  patientName: '',
  doneStages: {},
  patientId: '', // API ID of the saved record ('' until the first save)
  record: {}, // the whole API record (all stages), merged on every save
  caseKey: 0, // changes when a case is started, so forms reload their fields
  isNew: true, // a case started without a saved patient opens its steps one by one
  reached: { PreOperative: 0 }, // stage route -> furthest step (tab) reached
  restoredStages: {}, // stage route -> function that throws away its restored draft
  unsavedStages: {}, // stage route -> true while it holds entries that are not saved
  leaveAccepted: false, // the doctor chose Leave: do not ask again until back on a case screen
  saveFailedStage: '', // route of the stage whose last save failed ('' = none): shows its Retry bar
};

import { isCancelled } from '../utils/apiMappers';

const CaseContext = createContext({
  ...EMPTY,
  startCase: () => {},
  setPatientName: () => {},
  markStage: () => {},
  loadPatient: async () => ({}),
  savePatient: async () => {},
  setSaveFailedStage: () => {},
  setStageUnsaved: () => {},
  acceptLeave: () => {},
  resumeCase: () => {},
  setRestoredStage: () => {},
  hasUnsaved: false,
  hasUnkept: false,
  readOnly: false,
  plan: '',
  canOpen: () => true,
  advance: () => {},
});

/** State of the procedure case being worked on: the API record (`/patient/open`, `/patient/save`) plus progress. */
export function CaseProvider({ children }) {
  const [state, setState] = useState(EMPTY);
  const stateRef = useRef(state);
  stateRef.current = state;
  // A new patient's case opens its steps one by one; an existing patient's opens from any step.
  const canOpen = useCallback((route, tab = 0) => {
    const { isNew, reached } = stateRef.current;
    return !isNew || (reached[route] !== undefined && tab <= reached[route]);
  }, []);
  /** Next was pressed on step `tab` of `route` (`tabCount` steps): opens the following step. */
  const advance = useCallback((route, tab, tabCount) => {
    setState(prev => {
      // The plan of anesthesia as just saved decides which stage comes next.
      const plan = PLAN_FROM_API[prev.record.POA_Type] || '';
      const reached = { ...prev.reached };
      const here = Math.max(reached[route] ?? 0, tab);
      reached[route] = here;
      if (tab + 1 < tabCount) {
        reached[route] = Math.max(here, tab + 1);
      } else {
        const next = nextStageRoute(route, plan);
        if (next && reached[next] === undefined) reached[next] = 0;
      }
      return { ...prev, reached };
    });
  }, []);

  // `patientId` opens an existing record; without it the case is a new one.
  const startCase = useCallback((patientName = '', patientId = '') => {
    setState(prev => ({
      ...EMPTY,
      patientName,
      patientId: patientId ? String(patientId) : '',
      isNew: !patientId,
      caseKey: prev.caseKey + 1,
    }));
  }, []);
  const setPatientName = useCallback(patientName => {
    setState(prev =>
      prev.patientName === patientName ? prev : { ...prev, patientName },
    );
  }, []);
  const setSaveFailedStage = useCallback(saveFailedStage => {
    setState(prev =>
      prev.saveFailedStage === saveFailedStage ? prev : { ...prev, saveFailedStage },
    );
  }, []);
  const setStageUnsaved = useCallback((stage, unsaved) => {
    setState(prev => {
      if (Boolean(prev.unsavedStages[stage]) === unsaved) return prev;
      return {
        ...prev,
        unsavedStages: { ...prev.unsavedStages, [stage]: unsaved },
        // Something new to lose: ask again.
        leaveAccepted: unsaved ? false : prev.leaveAccepted,
      };
    });
  }, []);
  const acceptLeave = useCallback(() => {
    setState(prev => ({ ...prev, leaveAccepted: true }));
  }, []);
  const resumeCase = useCallback(() => {
    setState(prev => (prev.leaveAccepted ? { ...prev, leaveAccepted: false } : prev));
  }, []);
  const setRestoredStage = useCallback((stage, discard) => {
    setState(prev => {
      if (Boolean(prev.restoredStages[stage]) === Boolean(discard) && !discard) return prev;
      const next = { ...prev.restoredStages };
      if (discard) next[stage] = discard;
      else delete next[stage];
      return { ...prev, restoredStages: next };
    });
  }, []);
  const markStage = useCallback(route => {
    setState(prev => ({
      ...prev,
      doneStages: finishStage(prev.doneStages, route),
    }));
  }, []);

  /** Loads the saved record of the current patient. */
  const loadPatient = useCallback(async () => {
    const id = stateRef.current.patientId;
    if (!id) return {};
    const record = (await openPatient(id)) || {};
    setState(prev => ({
      ...prev,
      record,
      patientName: record.PP_Name || prev.patientName,
    }));
    return record;
  }, []);

  /** Saves `fields` on top of the record; throws ApiError on failure. */
  const savePatient = useCallback(async fields => {
    const { patientId, record } = stateRef.current;
    const payload = { ...record, ...fields };
    if (patientId) payload.ID = patientId;
    const saved = await savePatientApi(payload);
    const id = String(
      (saved && typeof saved === 'object' ? saved.ID : saved) || patientId,
    );
    setState(prev => ({
      ...prev,
      patientId: id,
      record: { ...payload, ID: id },
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      startCase,
      setPatientName,
      markStage,
      loadPatient,
      savePatient,
      setSaveFailedStage,
      setStageUnsaved,
      acceptLeave,
      resumeCase,
      setRestoredStage,
      hasUnsaved: Object.values(state.unsavedStages).some(Boolean),
      // Unsaved entries that no draft keeps (their key ends in ':lost').
      hasUnkept: Object.entries(state.unsavedStages).some(
        ([stage, unsaved]) => unsaved && stage.endsWith(':lost'),
      ),
      readOnly: Boolean(state.record.procedureCompleted),
      cancelled: isCancelled(state.record.procedureCompleted),
      plan: PLAN_FROM_API[state.record.POA_Type] || '',
      canOpen,
      advance,
    }),
    [
      state,
      startCase,
      setPatientName,
      markStage,
      loadPatient,
      savePatient,
      setSaveFailedStage,
      setStageUnsaved,
      acceptLeave,
      resumeCase,
      setRestoredStage,
      canOpen,
      advance,
    ],
  );

  return <CaseContext.Provider value={value}>{children}</CaseContext.Provider>;
}

export const useCase = () => useContext(CaseContext);
