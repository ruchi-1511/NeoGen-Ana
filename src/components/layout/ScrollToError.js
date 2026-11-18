import { createContext, useContext, useEffect } from 'react';

/**
 * Lets a form field ask the surrounding scroll view (`WizardShell`) to bring it into view
 * when a submit-level error appears on it. Fields call `useScrollToError(error, ref)`;
 * when several fields fail at once the topmost one wins.
 */
export const ScrollToErrorContext = createContext(null);

export function useScrollToError(error, ref) {
  const report = useContext(ScrollToErrorContext);
  useEffect(() => {
    if (error && report && ref.current) report(ref.current);
    // Only a message that appears (or changes) triggers the scroll.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
}
