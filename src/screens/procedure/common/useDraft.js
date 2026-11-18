import { useEffect, useRef } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useCase } from '../../../context/CaseContext';
import { useToast } from '../../../context/ToastContext';
import {
  clearDraft,
  draftKey,
  isDirty,
  loadDraft,
  saveDraft,
} from '../../../utils/drafts';

const WAIT_MS = 700;

/**
 * Keeps what the doctor typed on a stage on the phone until a save succeeds, and puts it back when the
 * stage is opened again (after the app was closed, say) with a toast.
 *  - `value`: the form state (plain object); `base`: the same shape as the saved record gives it;
 *    only a `value` that differs from `base` is worth keeping.
 *  - `apply(saved)`: merges a restored draft into the form.
 * Drafts exist only for a saved patient (a new, unsaved patient has no ID to key them by) and never for a
 * closed case. Returns `clear()`, which the stage calls after a successful save.
 */
export default function useDraft({ stage, value, base, apply }) {
  const { user } = useAuth();
  const { patientId, record, readOnly } = useCase();
  const toast = useToast();
  // The record of this patient must be loaded, or a draft would be compared with an empty form.
  const loaded = Boolean(patientId) && String(record.ID || '') === String(patientId);
  const key = user && loaded && !readOnly ? draftKey(user.userName, patientId, stage) : null;

  const latest = useRef({});
  latest.current = { value, base, apply, key };
  const ready = useRef(false); // true once the saved draft was looked for
  const pending = useRef(false);
  const timer = useRef(null);

  const flush = () => {
    clearTimeout(timer.current);
    pending.current = false;
    const { value: now, base: saved, key: at } = latest.current;
    if (!at) return;
    if (isDirty(now, saved)) saveDraft(at, now);
    else clearDraft(at);
  };

  useEffect(() => {
    ready.current = false;
    if (!key) return undefined;
    let alive = true;
    loadDraft(key).then(saved => {
      if (!alive) return;
      ready.current = true;
      if (saved && isDirty(saved, latest.current.base)) {
        latest.current.apply(saved);
        toast.info('Unsaved entries restored.');
      } else if (saved) {
        clearDraft(key);
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const snapshot = JSON.stringify(value);
  useEffect(() => {
    if (!key || !ready.current) return undefined;
    pending.current = true;
    timer.current = setTimeout(flush, WAIT_MS);
    return () => clearTimeout(timer.current);
  }, [snapshot, key]);

  // Leaving the screen inside the wait still keeps the last entries.
  useEffect(
    () => () => {
      if (pending.current) flush();
    },
    [],
  );

  const clear = () => {
    clearTimeout(timer.current);
    pending.current = false;
    if (latest.current.key) clearDraft(latest.current.key);
  };

  return { clear };
}
