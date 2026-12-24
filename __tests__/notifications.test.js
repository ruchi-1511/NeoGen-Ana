import { notificationScreen, notificationTime } from '../src/screens/notifications/notificationHelpers';

describe('notifications', () => {
  it('opens the screen a notification is about', () => {
    expect(notificationScreen('appointment_assigned')).toBe('Appointment');
    expect(notificationScreen('procedure_cancelled')).toBe('ProcedureList');
    expect(notificationScreen('low_credits')).toBe('Profile');
    expect(notificationScreen('credits_added')).toBe('Profile');
    expect(notificationScreen('account_activated')).toBeNull();
  });

  it('shows the time on the phone clock', () => {
    const local = new Date(2026, 11, 24, 15, 5).toISOString();
    expect(notificationTime(local)).toBe('24 Dec 2026, 03:05 PM');
    expect(notificationTime('')).toBe('');
  });
});
