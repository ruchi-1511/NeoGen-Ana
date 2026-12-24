import { timeLabel } from '../src/components/feedback/SyncBanner';
import { commentStamp, shownStamp } from '../src/utils/apiFormat';
import { statusLabel, STATUS_FILTERS } from '../src/screens/appointments/appointmentHelpers';

test('a comment time shows day first; other text is left as it is', () => {
  expect(shownStamp('2026-12-23 - 04:05 PM')).toBe('23/12/2026 - 04:05 PM');
  expect(shownStamp('23/12/2026 - 04:05 PM')).toBe('23/12/2026 - 04:05 PM');
  expect(shownStamp('')).toBe('');
  expect(shownStamp(undefined)).toBe('');
});

test('statuses are shown as Closed and Cancelled, stored as before', () => {
  expect(STATUS_FILTERS).toEqual(['All', 'Active', 'Close', 'Cancel']);
  expect(STATUS_FILTERS.map(statusLabel)).toEqual(['All', 'Active', 'Closed', 'Cancelled']);
});

test('a comment is dated by the phone clock, also just after midnight', () => {
  // Local 00:20: the date in UTC is still the day before anywhere east of Greenwich.
  expect(commentStamp(new Date(2026, 11, 23, 0, 20))).toBe('2026-12-23 - 12:20 AM');
});

test('a last update from an earlier day is named with its date', () => {
  const now = new Date(2026, 11, 23, 19, 34);
  expect(timeLabel(new Date(2026, 11, 23, 9, 5).getTime(), now)).toBe('09:05 AM');
  expect(timeLabel(new Date(2026, 11, 22, 22, 14).getTime(), now)).toBe('22 Dec, 10:14 PM');
  expect(timeLabel(0, now)).toBe('');
});
