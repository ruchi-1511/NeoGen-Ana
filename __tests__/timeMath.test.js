import { toMinutes, endTime, hoursBetween } from '../src/utils/timeMath';

describe('timeMath', () => {
  test('toMinutes reads hh:mm AM/PM', () => {
    expect(toMinutes('09:30 AM')).toBe(570);
    expect(toMinutes('12:00 AM')).toBe(0);
    expect(toMinutes('12:15 PM')).toBe(735);
    expect(toMinutes('nope')).toBeNull();
  });

  test('endTime adds whole hours and wraps past midnight', () => {
    expect(endTime('09:00 AM', '2')).toBe('11:00 AM');
    expect(endTime('11:00 AM', '2')).toBe('01:00 PM');
    expect(endTime('11:00 PM', '3')).toBe('02:00 AM');
    expect(endTime('', '2')).toBe('');
    expect(endTime('09:00 AM', '')).toBe('');
  });

  test('hoursBetween stays within 1 to 10', () => {
    expect(hoursBetween('09:00 AM', '11:00 AM')).toBe('2');
    expect(hoursBetween('09:00 AM', '09:00 AM')).toBe('1');
    expect(hoursBetween('bad', '11:00 AM')).toBe('1');
  });
});
