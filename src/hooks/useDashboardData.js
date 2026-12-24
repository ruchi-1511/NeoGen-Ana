import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useSync } from '../context/SyncContext';
import { useAuth } from '../context/AuthContext';
import {
  getPatients,
  getAppointments,
  getCreditHistory,
  checkCredits,
} from '../api/endpoints';
import {
  mapPatient,
  mapAppointment,
  creditBalance,
  mapCreditCheck,
} from '../utils/apiMappers';

/** Loads everything the Dashboard shows. Each list fails on its own, so one bad call does not blank the page. */
export default function useDashboardData() {
  const { prefetch } = useSync();
  const { user } = useAuth();
  const loginCredits = user && user.hospital && user.hospital.credits;
  const [state, setState] = useState({
    loading: true,
    // False until the first load has finished: the page shows dashes and "Loading" instead of
    // zeros and "No matching", which looked like a doctor with no data.
    loaded: false,
    error: '',
    patients: [],
    procedures: [],
    appointments: [],
    // null until a number is known (from the server or the phone's copy): a dash, never a false 0.
    credits: null,
    // The server's credit check `{ sufficient, total, used, remaining }`; null until it answers once.
    creditCheck: null,
  });

  const reload = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: '' }));
    const [pat, apt, cred, check] = await Promise.allSettled([
      getPatients(),
      getAppointments(),
      getCreditHistory(),
      checkCredits(),
    ]);
    const creditCheck = check.status === 'fulfilled' ? mapCreditCheck(check.value) : null;
    // A call that fails keeps what that list showed before (a refresh must not blank a card).
    const SECTIONS = [
      [pat, 'patients'],
      [apt, 'appointments'],
    ];
    const failed = SECTIONS.find(([r]) => r.status === 'rejected');
    setState(prev => ({
      loading: false,
      loaded: true,
      error: failed
        ? `Could not refresh ${failed[1]}. ${
            (failed[0].reason && failed[0].reason.message) ||
            'Something went wrong.'
          }`
        : '',
      patients: pat.status === 'fulfilled' ? pat.value : prev.patients,
      procedures:
        pat.status === 'fulfilled' ? pat.value.map(mapPatient) : prev.procedures,
      appointments:
        apt.status === 'fulfilled'
          ? apt.value.map(mapAppointment)
          : prev.appointments,
      // Credits left after the cases already started (the check); the top-up history only knows
      // what was added, so it is the fallback for a server without the check.
      credits: creditCheck
        ? creditCheck.remaining
        : cred.status === 'fulfilled'
          ? creditBalance(cred.value, loginCredits)
          : prev.credits,
      creditCheck: creditCheck || prev.creditCheck,
    }));
    // With the list fresh, keep every open case on the phone for a shift without network.
    if (pat.status === 'fulfilled') prefetch();
  }, [prefetch, loginCredits]);

  // Drawer screens stay mounted, so refresh every time the Dashboard is shown.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { ...state, reload };
}
