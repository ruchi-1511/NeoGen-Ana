import { pushScreen, setPushLib, startPush, stopPush } from '../src/utils/push';
import * as endpoints from '../src/api/endpoints';

jest.mock('../src/api/endpoints', () => ({
  registerPushToken: jest.fn(async () => ({})),
  unregisterPushToken: jest.fn(async () => ({})),
}));

const fakeLib = () => ({
  getMessaging: () => ({}),
  getToken: jest.fn(async () => 'fcm-1'),
  deleteToken: jest.fn(async () => {}),
  onTokenRefresh: jest.fn(() => () => {}),
  onMessage: jest.fn(() => () => {}),
  onNotificationOpenedApp: jest.fn(() => () => {}),
  getInitialNotification: jest.fn(async () => ({ data: { type: 'appointment_assigned' } })),
});

afterEach(() => setPushLib(undefined));

describe('push', () => {
  it('registers the phone and opens the tapped alert', async () => {
    setPushLib(fakeLib());
    const open = jest.fn();
    startPush(open);
    await new Promise(r => setImmediate(r));
    expect(endpoints.registerPushToken).toHaveBeenCalledWith('fcm-1', expect.any(String));
    expect(open).toHaveBeenCalledWith('Appointment');
  });

  it('removes the phone at sign-out', async () => {
    const lib = fakeLib();
    setPushLib(lib);
    startPush(jest.fn());
    await new Promise(r => setImmediate(r));
    stopPush();
    expect(endpoints.unregisterPushToken).toHaveBeenCalledWith('fcm-1');
    expect(lib.deleteToken).toHaveBeenCalled();
  });

  it('opens the list for an unknown alert and does nothing without the library', () => {
    expect(pushScreen({ data: { type: 'account_activated' } })).toBe('Notifications');
    setPushLib(null);
    expect(() => {
      startPush(jest.fn())();
      stopPush();
    }).not.toThrow();
  });
});
