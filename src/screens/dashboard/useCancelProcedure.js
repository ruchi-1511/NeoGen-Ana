import React, { useCallback, useRef, useState } from 'react';
import ConfirmDialog from '../../components/feedback/ConfirmDialog';
import LoadingOverlay from '../../components/feedback/LoadingOverlay';
import ThemedInput from '../../components/form/ThemedInput';
import { cancelPatient } from '../../api/endpoints';
import { useCase } from '../../context/CaseContext';
import { useToast } from '../../context/ToastContext';

/**
 * Cancel Procedure: `ask(item)` opens the confirmation (with an optional reason); render `dialog`
 * once on the screen. `onDone()` reloads the list after the server accepts.
 */
export default function useCancelProcedure(onDone) {
  const toast = useToast();
  const { patientId, startCase } = useCase();
  const [item, setItem] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  // Read through a ref so `ask` stays the same function (the long list redraws rows on a change).
  const busyRef = useRef(false);

  const ask = useCallback(next => {
    if (busyRef.current) return;
    setReason('');
    setItem(next);
  }, []);

  const run = async () => {
    const target = item;
    setItem(null);
    busyRef.current = true;
    setBusy(true);
    try {
      await cancelPatient(target.id, reason);
      // The case still open in the forms must not stay editable.
      if (String(patientId) === String(target.id)) startCase();
      toast.success('Procedure cancelled. 1 credit refunded.');
      if (onDone) await onDone();
    } catch (e) {
      toast.error(e.message || 'Could not cancel the procedure.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const dialog = (
    <>
      <ConfirmDialog
        visible={Boolean(item)}
        title="Cancel procedure?"
        message={`${(item && item.patientName) || 'This procedure'} will be cancelled and 1 credit refunded. This cannot be undone.`}
        confirmLabel="Cancel it"
        cancelLabel="Keep"
        icon="warning"
        onCancel={() => setItem(null)}
        onConfirm={run}
      >
        <ThemedInput
          label="Reason (optional)"
          value={reason}
          onChangeText={setReason}
          placeholder="Why is it cancelled?"
          marginBottom={0}
          maxLength={200}
        />
      </ConfirmDialog>
      <LoadingOverlay visible={busy} message="Cancelling procedure" />
    </>
  );

  return { ask, dialog };
}
