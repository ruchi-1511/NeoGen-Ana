import { useCallback } from 'react';
import { useCase } from '../context/CaseContext';
import { useConfirm } from '../components/feedback/ConfirmDialog';

/**
 * Asks before leaving a procedure step that holds entries that are not saved.
 * `const { guard, dialog } = useLeaveGuard();` render `{dialog}` once, and wrap the leaving action:
 * `guard(() => navigation.navigate('Dashboard'))`. Without unsaved entries the action runs at once.
 * A saved patient's entries stay on the phone as a draft; a new, unsaved patient's would be lost.
 */
export default function useLeaveGuard() {
  const { hasUnsaved, patientId } = useCase();
  const { confirm, dialog } = useConfirm();
  const guard = useCallback(
    go => {
      if (!hasUnsaved) {
        go();
        return;
      }
      confirm({
        title: 'Leave without saving?',
        message: patientId
          ? 'Your entries on this step are not saved yet. They stay on this phone as a draft until you save.'
          : 'Your entries are not saved yet and will be lost.',
        confirmLabel: 'Leave',
        cancelLabel: 'Stay',
        tone: patientId ? 'primary' : 'danger',
        icon: 'warning',
        onConfirm: go,
      });
    },
    [hasUnsaved, patientId, confirm],
  );
  return { guard, dialog };
}
