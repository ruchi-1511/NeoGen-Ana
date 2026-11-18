import { toMinutes, endTime } from './timeMath';

// Turn API records into the shapes the screens already render.

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** First value that is a non-empty string / number. */
const first = (...values) =>
  values.find(v => v !== undefined && v !== null && v !== '');

/** 'YYYY-MM-DD...' -> Date (local), or null when unreadable. */
export const parseApiDate = text => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(text || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
};

/** 'YYYY-MM-DD' -> '16 Oct 2026' (empty string when unreadable). */
export const displayDate = text => {
  const d = parseApiDate(text);
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : '';
};

export const toDateKey = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;

export const mapPatient = p => ({
  id: String(p.ID),
  patientName: p.PP_Name || '',
  age: p.PP_Age,
  gender: p.PP_Sex || '',
  procedure: p.PP_NameOfProcedure || '',
  hospital: p.PP_NameOfHospital || '',
  doctor: first(p.PP_NameOfDoctor, p.PP_Anesthesiologist) || '',
  date: displayDate(first(p.POA_DOO, p.PP_DateOfProcedure)),
  status: p.procedureCompleted ? 'Closed' : 'Open',
});

// API 'HH:MM' (24 h) <-> app 'hh:mm AM'.
export const to12h = text => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(text || ''));
  if (!m) return '';
  const h = Number(m[1]);
  return `${String(h % 12 || 12).padStart(2, '0')}:${m[2]} ${
    h >= 12 ? 'PM' : 'AM'
  }`;
};
export const to24h = text => {
  const mins = toMinutes(text);
  if (mins == null) return '';
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(
    mins % 60,
  ).padStart(2, '0')}`;
};

const STATUS_FROM_API = { Open: 'Active', Closed: 'Close', Cancelled: 'Cancel' };
const STATUS_TO_API = { Active: 'Open', Close: 'Closed', Cancel: 'Cancelled' };

/** API appointment -> the shape Appointment, Dashboard and AppointmentFormModal use. */
export const mapAppointment = a => {
  const from = to12h(a.from);
  const hours = String(a.to || '1');
  return {
    id: String(a.ID),
    hospitalName: a.hospitalName || '',
    patientName: a.patientName || '',
    title: a.title || '',
    associatedDoctor: a.doctorName || '',
    accountId: '',
    date: a.date || '',
    from,
    hours,
    to: endTime(from, hours),
    status: STATUS_FROM_API[a.status] || 'Active',
  };
};

/** Form details -> /appointment/add body (`id` set = update). */
export const appointmentToApi = (details, id) => ({
  ...(id ? { ID: id } : {}),
  hospitalName: details.hospitalName,
  patientName: details.patientName,
  title: details.title,
  date: details.date,
  from: to24h(details.from),
  to: String(details.hours || ''),
  doctorName: details.associatedDoctor,
  status: STATUS_TO_API[details.status] || 'Open',
});

export const mapTodo = t => ({
  id: String(t.ID),
  text: t.todo || '',
  done: Boolean(t.completed),
});

/** Credits left: Added minus everything else (balance is not documented, so this is derived). */
export const creditBalance = history =>
  history.reduce((sum, h) => {
    const n = Number(h.credits) || 0;
    return sum + (String(h.type).toLowerCase() === 'added' ? n : -n);
  }, 0);
