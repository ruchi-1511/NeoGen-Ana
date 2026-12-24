import { useCallback } from 'react';
import { useCase } from '../context/CaseContext';
import { useConfirm } from '../components/feedback/ConfirmDialog';

/**
 * Asks before leaving a procedure step that holds entries that are not saved.
 * `const { guard, dialog } = useLeaveGuard();` render `{dialog}` once, and wrap the leaving action:
 * `guard(() => navigation.navigate('Dashboard'))`. Without unsaved entries the action runs at once.
 * A saved patient's entries stay on the phone as a draft; a new, unsaved patient's would be lost, as would
 * a signature, new comment or
 * monitor reading that is not submitted (`hasUnkept`).
 */
export default function useLeaveGuard() {
  const { hasUnsaved, hasUnkept, patientId, leaveAccepted, acceptLeave } = useCase();
  const { confirm, dialog } = useConfirm();
  const guard = useCallback(
    go => {
      if (!hasUnsaved || leaveAccepted) {
        go();
        return;
      }
      // Kept as a draft only for a saved patient, and only for what a draft covers.
      const kept = Boolean(patientId) && !hasUnkept;
      let message = 'Your entries are not saved yet and will be lost.';
      if (kept) {
        message =
          'Your entries on this step are not saved yet. They stay on this phone as a draft until you save.';
      } else if (hasUnkept) {
        message = 'What you typed or signed is not submitted yet and will be lost.';
      }
      confirm({
        title: 'Leave without saving?',
        message,
        confirmLabel: 'Leave',
        cancelLabel: 'Stay',
        tone: kept ? 'primary' : 'danger',
        icon: 'warning',
        onConfirm: () => {
          acceptLeave();
          go();
        },
      });
    },
    [hasUnsaved, hasUnkept, patientId, leaveAccepted, acceptLeave, confirm],
  );
  return { guard, dialog };
}
