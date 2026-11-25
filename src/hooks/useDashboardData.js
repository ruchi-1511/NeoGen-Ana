import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useSync } from '../context/SyncContext';
import {
  getPatients,
  getAppointments,
  getTodos,
  getCreditHistory,
} from '../api/endpoints';
import {
  mapPatient,
  mapAppointment,
  mapTodo,
  creditBalance,
} from '../utils/apiMappers';

/** Loads everything the Dashboard shows. Each list fails on its own, so one bad call does not blank the page. */
export default function useDashboardData() {
  const { prefetch } = useSync();
  const [state, setState] = useState({
    loading: true,
    error: '',
    patients: [],
    procedures: [],
    appointments: [],
    todos: [],
    credits: 0,
  });

  const reload = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: '' }));
    const [pat, apt, todo, cred] = await Promise.allSettled([
      getPatients(),
      getAppointments(),
      getTodos(),
      getCreditHistory(),
    ]);
    // A call that fails keeps what that list showed before (a refresh must not blank a card).
    const SECTIONS = [
      [pat, 'patients'],
      [apt, 'appointments'],
      [todo, 'to-dos'],
    ];
    const failed = SECTIONS.find(([r]) => r.status === 'rejected');
    setState(prev => ({
      loading: false,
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
      todos: todo.status === 'fulfilled' ? todo.value.map(mapTodo) : prev.todos,
      credits:
        cred.status === 'fulfilled' ? creditBalance(cred.value) : prev.credits,
    }));
    // With the list fresh, keep every open case on the phone for a shift without network.
    if (pat.status === 'fulfilled') prefetch();
  }, [prefetch]);

  // Drawer screens stay mounted, so refresh every time the Dashboard is shown.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { ...state, reload };
}
