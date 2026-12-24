import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { getAppointments } from '../api/endpoints';
import { subscribeAppointments } from '../offline/appointmentEvents';
import { useAuth } from '../context/AuthContext';
import { useSync } from '../context/SyncContext';
import { mapAppointment } from '../utils/apiMappers';
import { fullNameOf } from '../utils/names';
import {
  appointmentReminders,
  clearReminders,
  prepareReminders,
  setAppointmentReminders,
  setUnsyncedReminder,
  watchReminderTaps,
} from '../utils/reminders';

/**
 * Keeps the phone's reminders in step with the signed-in doctor (see `utils/reminders.js`).
 * Appointments are read at sign-in, after one is saved, and each time the app comes to the front
 * (Android may hold back the read made on leaving until then). `open(screen)` shows the screen of a tapped reminder.
 */
export default function useReminders({ ready, open }) {
  const { user, users, profile } = useAuth();
  const { items } = useSync();
  const signedIn = Boolean(ready && user);
  const openRef = useRef(open);
  openRef.current = open;

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const list = await getAppointments();
      const mine = [fullNameOf(profile), user.userName, user.email];
      await setAppointmentReminders(
        appointmentReminders(list.map(mapAppointment), { mine, users }),
      );
    } catch (e) {
      // No list to read: the reminders already set stay.
    }
  }, [user, users, profile]);
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    if (ready && !user) clearReminders();
  }, [ready, user]);

  useEffect(() => {
    if (!signedIn) return undefined;
    prepareReminders().then(() => refreshRef.current());
    const taps = watchReminderTaps(screen => openRef.current(screen));
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') taps.check();
      refreshRef.current();
    });
    const unsubscribe = subscribeAppointments(() => refreshRef.current());
    return () => {
      unsubscribe();
      taps.stop();
      sub.remove();
    };
  }, [signedIn]);

  // The doctor's name arrives after sign-in; appointments are matched by it.
  useEffect(() => {
    if (signedIn) refresh();
  }, [signedIn, refresh]);

  const waiting = items.length;
  useEffect(() => {
    if (signedIn) setUnsyncedReminder(waiting);
  }, [signedIn, waiting]);
}
