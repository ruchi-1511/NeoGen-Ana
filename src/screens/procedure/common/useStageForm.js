import { useEffect, useState } from 'react';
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
  const { caseKey, record, savePatient } = useCase();
  const toast = useToast();
  const [data, setData] = useState({ ...initial, ...fromRecord(record) });

  useEffect(() => {
    setData({ ...initial, ...fromRecord(record) });
    // Only a new case resets the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseKey]);

  useEffect(() => {
    if (record.ID) setData(prev => ({ ...prev, ...fromRecord(record) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record.ID]);

  const set = (key, value) => setData(prev => ({ ...prev, [key]: value }));

  const save = async isLast => {
    try {
      await savePatient(toPayload(data, record));
      if (isLast) toast.success('Saved.');
      return true;
    } catch (e) {
      toast.error(e.message || 'Could not save. Please try again.');
      return false;
    }
  };

  return { data, set, save };
}
