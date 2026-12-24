const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The server's `createdAt` on the phone's clock: "24 Dec 2026, 09:54 AM". */
export const notificationTime = value => {
  const d = new Date(value || '');
  if (Number.isNaN(d.getTime())) return '';
  const two = n => String(n).padStart(2, '0');
  const hour = d.getHours();
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${two(hour % 12 || 12)}:${two(
    d.getMinutes(),
  )} ${hour >= 12 ? 'PM' : 'AM'}`;
};

/** The screen a notification is about, or null when there is nothing to open. */
export const notificationScreen = type => {
  const text = String(type || '');
  if (text.startsWith('appointment')) return 'Appointment';
  if (text.startsWith('procedure')) return 'ProcedureList';
  if (text.includes('credits')) return 'Profile';
  return null;
};
