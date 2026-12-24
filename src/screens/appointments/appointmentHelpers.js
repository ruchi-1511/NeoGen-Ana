import { toDateKey } from '../../components/form/CalendarPicker';
import { STATUS_OPTIONS, STATUS_LABELS } from '../../components/appointment/AppointmentFormModal';

/** Calendar day key (YYYY-MM-DD) `offset` days from today. */
export const dayKey = offset => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return toDateKey(d);
};

/** Appointment statuses use the app names: Active / Close / Cancel (the API ones are mapped in utils/apiMappers). */
export const STATUS_FILTERS = ['All', ...STATUS_OPTIONS];
export const statusLabel = status => STATUS_LABELS[status] || status;
export const STATUS_TONE = {
  Active: 'info',
  Close: 'success',
  Cancel: 'error',
};
