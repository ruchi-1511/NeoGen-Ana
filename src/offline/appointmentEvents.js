// Told after an appointment is saved (sent or queued), so the phone's reminders follow at once.
const listeners = new Set();

export const subscribeAppointments = fn => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const appointmentSaved = () => listeners.forEach(fn => fn());
