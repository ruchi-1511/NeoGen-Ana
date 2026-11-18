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

describe('time order notes', () => {
  const { timeOrderWarning, anesthesiaStartWarning } = require('../src/utils/timeMath');

  test('a later time after the earlier one is fine, past midnight too', () => {
    expect(timeOrderWarning('10:30 AM', '09:00 AM', 'Off', 'On')).toBe('');
    expect(timeOrderWarning('01:00 AM', '11:00 PM', 'Off', 'On')).toBe('');
    expect(timeOrderWarning('', '09:00 AM', 'Off', 'On')).toBe('');
  });

  test('the same time, or a time that looks earlier, is flagged', () => {
    expect(timeOrderWarning('09:00 AM', '09:00 AM', 'Off', 'On')).toMatch(/same time/);
    expect(timeOrderWarning('08:00 AM', '09:00 AM', 'Off', 'On')).toBe(
      'Off looks earlier than On. Check AM / PM.',
    );
  });

  test('exactly 12 hours apart is the AM / PM slip and is flagged', () => {
    expect(timeOrderWarning('03:00 AM', '03:00 PM', 'Off', 'On')).toMatch(/looks earlier/);
    expect(timeOrderWarning('09:00 PM', '09:00 AM', 'Off', 'On')).toMatch(/looks earlier/);
    expect(timeOrderWarning('08:59 PM', '09:00 AM', 'Off', 'On')).toBe('');
  });

  test('a missing earlier time gives the note asked for, or nothing', () => {
    expect(timeOrderWarning('10:00 AM', '', 'Off', 'On')).toBe('');
    expect(timeOrderWarning('10:00 AM', '', 'Off', 'On', 'Set On.')).toBe('Set On.');
  });

  test('anesthesia more than 2 hours before the OT time is flagged', () => {
    expect(anesthesiaStartWarning('09:15 AM', '09:00 AM')).toBe('');
    expect(anesthesiaStartWarning('08:30 AM', '09:00 AM')).toBe('');
    expect(anesthesiaStartWarning('08:00 AM', '09:00 AM')).toBe('');
    expect(anesthesiaStartWarning('06:30 AM', '09:00 AM')).toMatch(/more than 2 hours before/);
    // 12 hours apart is the classic AM / PM slip
    expect(anesthesiaStartWarning('09:00 PM', '09:00 AM')).toMatch(/more than 2 hours before/);
    expect(anesthesiaStartWarning('03:00 PM', '09:00 AM')).toBe('');
    expect(anesthesiaStartWarning('', '09:00 AM')).toBe('');
  });
});
