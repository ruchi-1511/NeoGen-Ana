import { post, setSession, setSessionExpiredHandler, ApiError } from '../src/api/client';
import { addTodo } from '../src/api/remote';
import {
  isOnline,
  onNetworkChange,
  probeServer,
  setOnlineForTest,
} from '../src/offline/network';
import {
  mapAppointment,
  mapTodo,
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
    setOnlineForTest(true);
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

  test('a failed request marks the server unreachable; any answer, or a probe, brings it back', async () => {
    const changes = [];
    const stop = onNetworkChange(value => changes.push(value));
    global.fetch = jest.fn(() => Promise.reject(new Error('down')));
    await expect(post('/x')).rejects.toMatchObject({ network: true });
    expect(isOnline()).toBe(false);
    // the server answers a probe (even with an error page): the app is online again
    global.fetch = jest.fn(() => Promise.resolve({ status: 404 }));
    expect(await probeServer()).toBe(true);
    expect(isOnline()).toBe(true);
    // a server error is an answer, not an outage
    global.fetch = jest.fn(() => Promise.resolve({ status: 500, json: () => Promise.reject(new SyntaxError('x')) }));
    await expect(post('/x')).rejects.toBeInstanceOf(ApiError);
    expect(isOnline()).toBe(true);
    expect(changes).toEqual([false, true]);
    stop();
  });

  test('a probe that gets no answer leaves the app offline', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('down')));
    await expect(post('/x')).rejects.toBeInstanceOf(ApiError);
    expect(await probeServer()).toBe(false);
    expect(isOnline()).toBe(false);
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

  test('appointments made by the old app (Active / Close / Cancel, associatedDoctor) read correctly', () => {
    const old = {
      ID: 'A2', patientName: 'Sita', title: 'Hernia', from: '14:30', to: '2',
      date: '2026-11-25T00:00:00.000Z', associatedDoctor: 'Dr Rao',
    };
    expect(mapAppointment({ ...old, status: 'Active' })).toMatchObject({
      status: 'Active', associatedDoctor: 'Dr Rao', date: '2026-11-25',
    });
    expect(mapAppointment({ ...old, status: 'Close' }).status).toBe('Close');
    expect(mapAppointment({ ...old, status: 'Cancel' }).status).toBe('Cancel');
  });

  test('an old-app appointment with an end time in `to` becomes whole hours', () => {
    const base = { ID: 'A3', patientName: 'Ravi', from: '12:30', status: 'Active' };
    expect(mapAppointment({ ...base, to: '14:30' })).toMatchObject({
      hours: '2', to: '02:30 PM',
    });
    expect(mapAppointment({ ...base, to: '15:10' }).hours).toBe('3');
    expect(mapAppointment({ ...base, from: '23:00', to: '01:00' }).hours).toBe('2');
    expect(mapAppointment({ ...base, to: '3' })).toMatchObject({ hours: '3', to: '03:30 PM' });
    expect(mapAppointment({ ...base, to: '' }).hours).toBe('1');
  });

  test('to-dos read both the documented and the real server field names', () => {
    expect(mapTodo({ ID: 'T1', todo: 'Call lab', completed: true })).toEqual({
      id: 'T1', text: 'Call lab', done: true,
    });
    expect(mapTodo({ id: 7, taskText: ' Check list ', completed: false })).toEqual({
      id: '7', text: 'Check list', done: false,
    });
    expect(mapTodo({ id: 8, taskText: null }).text).toBe('');
  });

  test('adding a to-do sends the text under both names the server may read', async () => {
    setSession({ token: 'abc', email: 'a@h.com', userName: 'doc' });
    global.fetch = jest.fn(() => Promise.resolve(reply({ code: 2000, data: {} })));
    await addTodo('Prepare checklist');
    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body).toMatchObject({ todo: 'Prepare checklist', taskText: 'Prepare checklist' });
    setSession(null);
    delete global.fetch;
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
