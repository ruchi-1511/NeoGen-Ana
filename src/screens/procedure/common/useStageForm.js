import { useEffect, useState } from 'react';
import { useRoute } from '@react-navigation/native';
import useDraft from './useDraft';
import { useCase } from '../../../context/CaseContext';
import { useToast } from '../../../context/ToastContext';

/**
 * Form state of one procedure stage, bound to the shared case record.
 * `fromRecord(record)` returns only the screen fields the record has;
 * `toPayload(data, record)` returns the API fields this stage owns.
 * A new case clears the form; a record that arrives (opened patient, first save) is merged in.
 * `save(isLast)` is what `WizardShell beforeNext` calls: it saves, toasts failures, returns false to stay.
 */
export default function useStageForm({ fromRecord, toPayload, initial = {} }) {
  const { caseKey, record, savePatient, setSaveFailedStage } = useCase();
  const toast = useToast();
  const route = useRoute();
  const [data, setData] = useState({ ...initial, ...fromRecord(record) });
  // A new case resets the form. Done while rendering (not in an effect) so a screen that was frozen
  // out of sight never shows the previous case's values for a frame when it comes back.
  const [formKey, setFormKey] = useState(caseKey);
  if (formKey !== caseKey) {
    setFormKey(caseKey);
    setData({ ...initial, ...fromRecord(record) });
  }
  // Entries not saved yet stay on the phone (restored with a toast after a restart) until a save succeeds.
  const { clear: clearDraft } = useDraft({
    stage: route.name,
    value: data,
    base: { ...initial, ...fromRecord(record) },
    apply: saved => setData(prev => ({ ...prev, ...saved })),
    reset: () => setData({ ...initial, ...fromRecord(record) }),
  });

  useEffect(() => {
    if (record.ID) setData(prev => ({ ...prev, ...fromRecord(record) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record.ID]);

  const set = (key, value) => setData(prev => ({ ...prev, [key]: value }));

  const save = async isLast => {
    try {
      await savePatient(toPayload(data, record));
      clearDraft();
      setSaveFailedStage('');
      if (isLast) toast.success('Saved.');
      return true;
    } catch (e) {
      setSaveFailedStage(route.name);
      toast.error(e.message || 'Could not save. Please try again.');
      return false;
    }
  };

  return { data, set, save };
}
