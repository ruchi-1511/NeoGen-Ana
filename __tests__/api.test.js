import { post, setSession, setSessionExpiredHandler, ApiError } from '../src/api/client';
import {
  mapAppointment,
  appointmentToApi,
  to12h,
  to24h,
  creditBalance,
} from '../src/utils/apiMappers';

const reply = json => ({ json: () => Promise.resolve(json) });

describe('api client', () => {
  afterEach(() => {
    setSession(null);
    delete global.fetch;
  });

  test('returns data on code 2000 and sends token + login fields', async () => {
    setSession({ token: 'abc', email: 'a@h.com', userName: 'doc' });
    global.fetch = jest.fn(() => Promise.resolve(reply({ code: 2000, data: [1] })));
    await expect(post('/todo/list')).resolves.toEqual([1]);
    const [, opts] = global.fetch.mock.calls[0];
    expect(opts.headers.Authorization).toBe('Bearer abc');
    expect(JSON.parse(opts.body)).toEqual({
      loginEmail: 'a@h.com',
      loginUserName: 'doc',
    });
  });

  test('throws ApiError with the server message on other codes', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve(reply({ code: 4001, messageKey: 'Invalid Credential' })),
    );
    await expect(post('/auth/login', {}, { auth: false })).rejects.toMatchObject({
      message: 'Invalid Credential',
      code: 4001,
    });
  });

  test('an HTTP 401 with a saved login signs out through the handler', async () => {
    const expired = jest.fn();
    setSessionExpiredHandler(expired);
    setSession({ token: 'old', email: 'a@h.com', userName: 'doc' });
    global.fetch = jest.fn(() =>
      Promise.resolve({
        status: 401,
        json: () => Promise.resolve({ statusCode: 401, message: 'Unauthorized' }),
      }),
    );
    await expect(post('/patient/list')).rejects.toMatchObject({ code: 401 });
    expect(expired).toHaveBeenCalledTimes(1);
    // a 401 whose body is not JSON counts too
    global.fetch = jest.fn(() =>
      Promise.resolve({ status: 401, json: () => Promise.reject(new Error('bad')) }),
    );
    await expect(post('/patient/list')).rejects.toMatchObject({ code: 401 });
    expect(expired).toHaveBeenCalledTimes(2);
    setSessionExpiredHandler(null);
  });

  test('a 401 on sign-in (no saved login) is not a session expiry', async () => {
    const expired = jest.fn();
    setSessionExpiredHandler(expired);
    global.fetch = jest.fn(() =>
      Promise.resolve({ status: 401, json: () => Promise.resolve({ code: 4001, messageKey: 'Invalid Credential' }) }),
    );
    await expect(post('/auth/login', {}, { auth: false })).rejects.toMatchObject({ code: 4001 });
    expect(expired).not.toHaveBeenCalled();
    setSessionExpiredHandler(null);
  });

  test('network failure becomes an ApiError', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('down')));
    await expect(post('/x')).rejects.toBeInstanceOf(ApiError);
  });
});

describe('api mappers', () => {
  test('time conversion', () => {
    expect(to12h('13:05')).toBe('01:05 PM');
    expect(to12h('00:30')).toBe('12:30 AM');
    expect(to24h('01:05 PM')).toBe('13:05');
  });

  test('appointment round trip', () => {
    const api = {
      ID: 'A1', patientName: 'Ravi', hospitalName: 'City', title: 'Knee',
      date: '2026-11-20', from: '09:00', to: '3', doctorName: 'Dr M', status: 'Closed',
    };
    const ui = mapAppointment(api);
    expect(ui).toMatchObject({ from: '09:00 AM', hours: '3', to: '12:00 PM', status: 'Close' });
    expect(appointmentToApi(ui, 'A1')).toMatchObject({
      ID: 'A1', from: '09:00', to: '3', doctorName: 'Dr M', status: 'Closed',
    });
  });

  test('credit balance adds top-ups and subtracts the rest', () => {
    expect(
      creditBalance([
        { credits: 100, type: 'Added' },
        { credits: 30, type: 'Used' },
      ]),
    ).toBe(70);
  });
});
