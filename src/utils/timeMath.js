// Appointment time helpers ('hh:mm AM' text).
export const MAX_HOURS = 10;

export const toMinutes = value => {
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(value || '');
  if (!m) return null;
  const hour = (Number(m[1]) % 12) + (m[3].toUpperCase() === 'PM' ? 12 : 0);
  return hour * 60 + Number(m[2]);
};

/** 'hh:mm AM' start plus whole hours -> the end time text ('' when either is missing). */
export const endTime = (from, hours) => {
  const start = toMinutes(from);
  const h = Number(hours);
  if (start == null || !h) return '';
  const total = (start + Math.round(h * 60)) % (24 * 60);
  const hour = Math.floor(total / 60);
  const minute = String(total % 60).padStart(2, '0');
  const shown = String(hour % 12 || 12).padStart(2, '0');
  return `${shown}:${minute} ${hour >= 12 ? 'PM' : 'AM'}`;
};

/** Hours between two 'hh:mm AM' times, for appointments saved without an hours value. */
export const hoursBetween = (from, to) => {
  const a = toMinutes(from);
  const b = toMinutes(to);
  if (a == null || b == null) return '1';
  const diff = (b - a + 24 * 60) % (24 * 60);
  return String(Math.min(MAX_HOURS, Math.max(1, Math.round(diff / 60))));
};

/**
 * A note when `end` does not look like it comes after `start` ('' when fine, or when either is empty).
 * Never blocks saving. A case can run past midnight, so "earlier" means the end comes 12 hours or more
 * after the start going forward; exactly 12 hours is the classic AM / PM slip (03:00 PM vs 03:00 AM). `missing` is the note
 * to show when an end time is set but its start is not ('' = no note).
 */
export const timeOrderWarning = (end, start, endLabel, startLabel, missing = '') => {
  const b = toMinutes(end);
  if (b == null) return '';
  const a = toMinutes(start);
  if (a == null) return missing;
  const diff = (b - a + 24 * 60) % (24 * 60);
  if (diff === 0) return `${endLabel} is the same time as ${startLabel}.`;
  if (diff >= 12 * 60) return `${endLabel} looks earlier than ${startLabel}. Check AM / PM.`;
  return '';
};

/** A note when anesthesia starts more than 2 hours before the patient is in the OT ('' when fine). */
export const anesthesiaStartWarning = (anesthesiaIn, otIn) => {
  const a = toMinutes(anesthesiaIn);
  const o = toMinutes(otIn);
  if (a == null || o == null) return '';
  // Signed gap in (-12h, 12h]: negative means anesthesia is earlier than the OT time.
  const gap = ((a - o + 12 * 60 + 24 * 60) % (24 * 60)) - 12 * 60;
  return gap < -120
    ? 'Anesthesia In Time is more than 2 hours before OT In Time. Check AM / PM.'
    : '';
};
