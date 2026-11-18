import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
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
    const ok = r => (r.status === 'fulfilled' ? r.value : []);
    const failed = [pat, apt, todo].find(r => r.status === 'rejected');
    setState({
      loading: false,
      error: failed ? failed.reason.message : '',
      patients: ok(pat),
      procedures: ok(pat).map(mapPatient),
      appointments: ok(apt).map(mapAppointment),
      todos: ok(todo).map(mapTodo),
      credits: creditBalance(ok(cred)),
    });
  }, []);

  // Drawer screens stay mounted, so refresh every time the Dashboard is shown.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { ...state, reload };
}
