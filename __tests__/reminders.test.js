import {
  appointmentReminders,
  clearReminders,
  setAppointmentReminders,
  setReminderKit,
  setUnsyncedReminder,
  watchReminderTaps,
  LEAD_MS,
} from '../src/utils/reminders';

const now = new Date(2026, 11, 24, 8, 0).getTime();
const apt = over => ({
  id: '1',
  patientName: 'Secret Patient',
  associatedDoctor: 'Dr. Meera Nair',
  date: '2026-12-24',
  from: '11:00 AM',
  status: 'Active',
  ...over,
});
const options = { mine: ['Meera Nair', 'meera', 'meera@hosp.in'], now };

const fakeKit = (ids = []) => ({
  timestamp: 0,
  high: 4,
  press: 1,
  api: {
    getTriggerNotificationIds: jest.fn(async () => ids),
    cancelTriggerNotifications: jest.fn(async () => {}),
    cancelNotification: jest.fn(async () => {}),
    cancelAllNotifications: jest.fn(async () => {}),
    createTriggerNotification: jest.fn(async () => {}),
    onForegroundEvent: jest.fn(() => () => {}),
    onBackgroundEvent: jest.fn(),
    getInitialNotification: jest.fn(async () => ({
      notification: { data: { screen: 'SyncStatus' } },
    })),
  },
});

afterEach(() => setReminderKit(undefined));

describe('appointment reminders', () => {
  it('are due an hour before, without the patient name', () => {
    const [r] = appointmentReminders([apt()], options);
    expect(r.at).toBe(new Date(2026, 11, 24, 11, 0).getTime() - LEAD_MS);
    expect(`${r.title} ${r.body}`).not.toContain('Secret');
  });

  it('skip other doctors, unassigned, past, closed and cancelled ones', () => {
    const list = [
      apt({ id: 'other', associatedDoctor: 'Dr. Ravi Shah' }),
      apt({ id: 'nobody', associatedDoctor: '' }),
      apt({ id: 'soon', from: '08:30 AM' }),
      apt({ id: 'done', status: 'Close' }),
      apt({ id: 'off', status: 'Cancel' }),
    ];
    expect(appointmentReminders(list, options)).toEqual([]);
  });

  it('match an old record that holds the e-mail', () => {
    const list = [apt({ associatedDoctor: 'meera@hosp.in' })];
    expect(appointmentReminders(list, options)).toHaveLength(1);
  });
});

describe('talking to the phone', () => {
  it('replaces the waiting appointment reminders only', async () => {
    const kit = fakeKit(['appt-9', 'unsynced']);
    setReminderKit(kit);
    await setAppointmentReminders(appointmentReminders([apt()], options));
    expect(kit.api.cancelTriggerNotifications).toHaveBeenCalledWith(['appt-9']);
    expect(kit.api.createTriggerNotification.mock.calls[0][0].id).toBe('appt-1');
  });

  it('sets the upload reminder once and removes it when all is sent', async () => {
    const kit = fakeKit(['unsynced']);
    setReminderKit(kit);
    await setUnsyncedReminder(2);
    expect(kit.api.createTriggerNotification).not.toHaveBeenCalled();
    await setUnsyncedReminder(0);
    expect(kit.api.cancelNotification).toHaveBeenCalledWith('unsynced');
  });

  it('opens the screen of the tap that started the app', async () => {
    setReminderKit(fakeKit());
    const open = jest.fn();
    watchReminderTaps(open);
    await Promise.resolve();
    await Promise.resolve();
    expect(open).toHaveBeenCalledWith('SyncStatus');
  });

  it('does nothing on a build without the library', async () => {
    setReminderKit(null);
    await clearReminders();
    expect(watchReminderTaps(jest.fn()).check()).toBeUndefined();
  });
});
