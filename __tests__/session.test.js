/**
 * @format
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { get, post, setSession, setSessionEndedHandler } from '../src/api/client';
import { getLiveSession } from '../src/api/endpoints';
import { setWorkOffline, setServerReachable } from '../src/offline/network';
import useSessionGuard, { SESSION_CHECK_MS } from '../src/hooks/useSessionGuard';
import { isAccountInactive } from '../src/utils/accountStatus';

jest.mock('../src/api/endpoints', () => ({ getLiveSession: jest.fn() }));

const reply = (body, status = 200) =>
  jest.fn(() => Promise.resolve({ status, json: () => Promise.resolve(body) }));

describe('inactive accounts', () => {
  test('a user or hospital marked off', () => {
    expect(isAccountInactive({ status: 0 })).toBe(true);
    expect(isAccountInactive({ userStatus: 'Suspended' })).toBe(true);
    expect(isAccountInactive({ isActive: false })).toBe(true);
    expect(isAccountInactive({ hospital: { status: '0' } })).toBe(true);
    expect(isAccountInactive({ hospital: { is_active: false } })).toBe(true);
  });

  test('an active or unknown account', () => {
    expect(isAccountInactive({ hospital: { status: 1 } })).toBe(false);
    expect(isAccountInactive({ role: 'Doctor' })).toBe(false);
    expect(isAccountInactive(null)).toBe(false);
  });
});

describe('ended logins', () => {
  const ended = jest.fn();
  beforeEach(() => {
    ended.mockClear();
    setSession({ token: 't', email: 'h@x.com', userName: 'sam' });
    setSessionEndedHandler(ended);
  });
  afterAll(() => {
    setSession(null);
    setSessionEndedHandler(null);
  });

  test.each([
    [{ reason: 'PASSWORD_CHANGED' }, 401, 'password_changed'],
    [{ reason: 'SESSION_REVOKED' }, 401, 'inactive'],
    [{ reason: 'ACCOUNT_INACTIVE' }, 403, 'inactive'],
    [{}, 403, 'inactive'],
    [{}, 401, 'expired'],
    [{ code: 2002 }, 200, 'expired'],
    [{ code: 4001 }, 200, 'expired'],
  ])('%j with HTTP %i signs out as %s', async (body, status, reason) => {
    global.fetch = reply(body, status);
    await expect(post('/patient/list')).rejects.toMatchObject({ code: 401 });
    expect(ended).toHaveBeenCalledWith(reason);
  });

  test('auth routes never sign out', async () => {
    global.fetch = reply({ code: 4001, messageKey: 'No' });
    await expect(post('/auth/changePassword')).rejects.toMatchObject({ code: 4001 });
    expect(ended).not.toHaveBeenCalled();
  });

  test('a late reply for an older login is ignored', async () => {
    global.fetch = jest.fn(async () => {
      setSession({ token: 'newer' });
      return { status: 401, json: async () => ({}) };
    });
    await expect(post('/patient/list')).rejects.toBeDefined();
    expect(ended).not.toHaveBeenCalled();
  });

  test('GET sends the token and no body', async () => {
    global.fetch = reply({ code: 2000, data: { userName: 'sam' } });
    await expect(get('/auth/session')).resolves.toEqual({ userName: 'sam' });
    const [, options] = global.fetch.mock.calls[0];
    expect(options.method).toBe('GET');
    expect(options.body).toBeUndefined();
    expect(options.headers.Authorization).toBe('Bearer t');
  });
});

describe('the live session check', () => {
  const user = { token: 't', hospital: { status: 1, credits: 5 } };
  let onEnded;
  let updateUser;
  let renderer;

  function Probe(props) {
    useSessionGuard(props);
    return null;
  }
  const show = async (value = user) => {
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <Probe user={value} onEnded={onEnded} updateUser={updateUser} />,
      );
    });
  };
  const tick = () => act(async () => jest.advanceTimersByTime(SESSION_CHECK_MS));

  beforeEach(() => {
    jest.useFakeTimers();
    onEnded = jest.fn();
    updateUser = jest.fn();
    getLiveSession.mockReset();
    getLiveSession.mockResolvedValue({ hospital: { status: 1, credits: 5 } });
    setServerReachable(true);
    setWorkOffline(false);
  });
  afterEach(async () => {
    await act(async () => renderer.unmount());
    setWorkOffline(false);
    jest.useRealTimers();
  });

  test('asks at once and every 5 seconds', async () => {
    await show();
    await tick();
    expect(getLiveSession).toHaveBeenCalledTimes(2);
    expect(onEnded).not.toHaveBeenCalled();
    expect(updateUser).not.toHaveBeenCalled();
  });

  test('keeps the saved credits up to date', async () => {
    getLiveSession.mockResolvedValue({ hospital: { status: 1, credits: 9 } });
    await show();
    expect(updateUser).toHaveBeenCalledWith({ hospital: { status: 1, credits: 9 } });
  });

  test.each([[{}], [{ hospital: { status: 0 } }]])('signs out on %j', async data => {
    getLiveSession.mockResolvedValue(data);
    await show();
    expect(onEnded).toHaveBeenCalledWith('inactive');
  });

  test('a saved account already marked off signs out without asking', async () => {
    await show({ token: 't', hospital: { status: 0 } });
    expect(onEnded).toHaveBeenCalledWith('inactive');
    expect(getLiveSession).not.toHaveBeenCalled();
  });

  test('asks nothing while working offline, and a failed check keeps the login', async () => {
    setWorkOffline(true);
    await show();
    await tick();
    expect(getLiveSession).not.toHaveBeenCalled();
    setWorkOffline(false);
    getLiveSession.mockRejectedValue(new Error('down'));
    await tick();
    expect(onEnded).not.toHaveBeenCalled();
  });
});

describe('only doctors use the app', () => {
  it('tells a doctor from other roles', () => {
    const { isDoctor, hasOtherRole } = require('../src/utils/accountStatus');
    expect(isDoctor({ role: 'Doctor' })).toBe(true);
    expect(isDoctor({ role: 'Admin' })).toBe(false);
    expect(isDoctor({})).toBe(false);
    expect(hasOtherRole({ role: 'Admin' })).toBe(true);
    expect(hasOtherRole({ role: 'doctor' })).toBe(false);
    expect(hasOtherRole({})).toBe(false);
  });
});
