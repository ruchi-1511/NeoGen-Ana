import { useCallback, useRef, useState } from 'react';
import { checkCredits } from '../api/endpoints';
import { mapCreditCheck } from '../utils/apiMappers';
import { useToast } from '../context/ToastContext';

/**
 * Asks the server whether a new procedure may start (credits left) before running `start`.
 * Out of credits: an error toast, and `onRefused(check)` so the screen can show it (the
 * Start New Procedure card turns to its "paused" look). When the check cannot answer (offline with
 * no earlier answer, an older server without it) the case starts: the server still has the final
 * say when the patient is saved.
 * `const { gate, checking } = useCreditGate();` then `gate(start, onRefused)`.
 */
export default function useCreditGate() {
  const toast = useToast();
  const [checking, setChecking] = useState(false);
  const busy = useRef(false);

  const gate = useCallback(
    async (start, onRefused) => {
      if (busy.current) return;
      busy.current = true;
      setChecking(true);
      let check = null;
      try {
        check = mapCreditCheck(await checkCredits());
      } catch (e) {
        check = null;
      } finally {
        busy.current = false;
        setChecking(false);
      }
      if (check && !check.sufficient) {
        toast.error('No credits left. Ask your hospital admin to add credits.');
        if (onRefused) onRefused(check);
        return;
      }
      start();
    },
    [toast],
  );

  return { gate, checking };
}
