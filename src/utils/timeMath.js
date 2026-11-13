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
