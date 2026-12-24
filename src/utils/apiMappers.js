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

/** The server marks a cancelled procedure as `procedureCompleted: 'cancelled'`. */
export const isCancelled = value => String(value || '').toLowerCase() === 'cancelled';

export const mapPatient = p => ({
  id: String(p.ID),
  patientName: p.PP_Name || '',
  age: p.PP_Age,
  gender: p.PP_Sex || '',
  procedure: p.PP_NameOfProcedure || '',
  hospital: p.PP_NameOfHospital || '',
  doctor: first(p.PP_NameOfDoctor, p.PP_Anesthesiologist) || '',
  date: displayDate(first(p.POA_DOO, p.PP_DateOfProcedure)),
  status: isCancelled(p.procedureCompleted)
    ? 'Cancelled'
    : p.procedureCompleted
    ? 'Closed'
    : 'Open',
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

/**
 * How long an appointment lasts, from its start and end ('02:00 PM', '02:30 PM'): "30 min", "1 hr",
 * "1 hr 30 min". Old-app appointments keep their real end time, so a half-hour slot is not shown as
 * "1 hr". Without a usable end time it falls back to the whole hours.
 */
export const durationLabel = (from, to, hours) => {
  const start = toMinutes(from);
  const stop = toMinutes(to);
  if (start == null || stop == null) return hours ? `${hours} hr` : '';
  const diff = (stop - start + 1440) % 1440;
  if (!diff) return hours ? `${hours} hr` : '';
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return [h ? `${h} hr` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
};

// The API doc says Open / Closed / Cancelled; appointments made by the old Angular app hold Active / Close / Cancel.
const STATUS_FROM_API = {
  Open: 'Active',
  Active: 'Active',
  Closed: 'Close',
  Close: 'Close',
  Cancelled: 'Cancel',
  Cancel: 'Cancel',
};
const STATUS_TO_API = { Active: 'Open', Close: 'Closed', Cancel: 'Cancelled' };

// '2026-11-23' stays as it is; a full timestamp ('2026-11-23T00:00:00.000Z') is cut to its day.
const dayOf = value => {
  const text = String(value || '');
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : text;
};

// The API doc says `to` is the duration in hours; the old Angular app stored the end time ('14:30').
// A clock-style value becomes whole hours from the start (1 to 10) and keeps its own end time.
const durationOf = (from, to) => {
  const text = String(to || '').trim();
  if (!text.includes(':')) return { hours: text || '1', end: '' };
  const start = toMinutes(to12h(from));
  const stop = toMinutes(to12h(text));
  if (start == null || stop == null) return { hours: '1', end: '' };
  const diff = (stop - start + 1440) % 1440;
  const hours = Math.min(10, Math.max(1, Math.ceil(diff / 60)));
  return { hours: String(hours), end: to12h(text) };
};

/** API appointment -> the shape Appointment, Dashboard and AppointmentFormModal use. */
export const mapAppointment = a => {
  const from = to12h(a.from);
  const { hours, end } = durationOf(a.from, a.to);
  return {
    id: String(a.ID),
    hospitalName: a.hospitalName || '',
    patientName: a.patientName || '',
    title: a.title || '',
    associatedDoctor: a.doctorName || a.associatedDoctor || '',
    accountId: '',
    date: dayOf(a.date),
    from,
    hours,
    to: end || endTime(from, hours),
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
  // The server sends "Appointment Assigned" only when the request names the doctor's username.
  ...(details.associatedUser ? { associatedUser: details.associatedUser } : {}),
  status: STATUS_TO_API[details.status] || 'Open',
});

// The API doc names the fields ID / todo; the server itself returns id / taskText. Read both.
export const mapTodo = t => ({
  id: String(t.ID !== undefined ? t.ID : t.id),
  text: String(t.todo || t.taskText || '').trim(),
  done: Boolean(t.completed),
});

// The real server returns each credit change as { oldCredit, newCredit, updatedBy, updatedDate } (the
// API doc said { credits, type, date }, which the server never sends, so Credits always showed 0).
// Only a hospital admin's top-up changes credits, and each one is recorded, so the newest entry's
// newCredit is the balance. The doc's shape is still read in case a server sends it.
const isServerShape = h => h && (h.newCredit !== undefined || h.oldCredit !== undefined);
const whenOf = h => String(h.updatedDate || h.date || '');

/** One credit change for a list: { id, change (+ added / - removed), date, by }, newest first. */
export const mapCreditHistory = history =>
  history
    .map((h, i) => ({
      id: String(h.id !== undefined ? h.id : i),
      change: isServerShape(h)
        ? (Number(h.newCredit) || 0) - (Number(h.oldCredit) || 0)
        : (String(h.type).toLowerCase() === 'added' ? 1 : -1) * (Number(h.credits) || 0),
      date: displayDate(whenOf(h)),
      when: whenOf(h),
      by: h.updatedBy || '',
    }))
    .sort((a, b) => (a.when < b.when ? 1 : a.when > b.when ? -1 : 0));

/** Credits left: the newest entry's newCredit; `fallback` (the login's hospital credits) when there is none. */
export const creditBalance = (history, fallback = 0) => {
  if (!history.length) return Number(fallback) || 0;
  if (history.some(isServerShape)) {
    const newest = history
      .filter(isServerShape)
      .reduce((a, b) => (whenOf(b) > whenOf(a) ? b : a));
    return Number(newest.newCredit) || 0;
  }
  return history.reduce((sum, h) => {
    const n = Number(h.credits) || 0;
    return sum + (String(h.type).toLowerCase() === 'added' ? n : -n);
  }, 0);
};

// Credits left at or under this show a "running low" note on the Dashboard.
export const LOW_CREDITS = 3;

/**
 * The /patient/checkCredits answer as `{ sufficient, total, used, remaining }`. `sufficient` is the
 * server's own verdict; when it is missing, any credit left counts as enough.
 */
export const mapCreditCheck = data => {
  const d = data || {};
  const num = v => Number(v) || 0;
  const remaining = num(d.remainingCredits);
  return {
    sufficient: typeof d.sufficient === 'boolean' ? d.sufficient : remaining > 0,
    total: num(d.totalCredits),
    used: num(d.usedCredits),
    remaining,
  };
};

/**
 * The Start New Procedure card's credit strip: `{ level: 'out' | 'low', text }`, or null when there
 * are enough credits (or no answer yet).
 */
export const creditNotice = check => {
  if (!check) return null;
  if (!check.sufficient) return { level: 'out', text: 'New procedures paused. No credits left.' };
  if (check.remaining <= LOW_CREDITS) {
    return {
      level: 'low',
      text: `Only ${check.remaining} ${check.remaining === 1 ? 'credit' : 'credits'} left. Ask your admin for more.`,
    };
  }
  return null;
};

/** "+50 credits" / "-10 credits". */
export const creditChangeLabel = change => `${change < 0 ? '-' : '+'}${Math.abs(change)} credits`;
