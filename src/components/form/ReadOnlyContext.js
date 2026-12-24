import { createContext } from 'react';

/**
 * True inside a closed case (set by `WizardShell`). The form fields then read as a record, not as
 * something to fill in: empty boxes show a dash, long values wrap, pickers lose their arrows and
 * the choices that were not picked are faded.
 */
export const ReadOnlyContext = createContext(false);

export const EMPTY_MARK = '–';
export const FADED = 0.45;
