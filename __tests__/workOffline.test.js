import React, { useEffect } from 'react';
import renderer, { act } from 'react-test-renderer';
import { setSession } from '../src/api/client';
import { isOnline, isWorkOffline, setOnlineForTest } from '../src/offline/network';
import { setStore } from '../src/offline/store';
import { createMemoryStore } from '../src/offline/memoryStore';
import { listItems } from '../src/offline/outbox';
import { getCase, getMeta } from '../src/offline/cache';
import * as api from '../src/api/endpoints';

// The whole "Work offline" flow through the real SyncProvider: switch on, work, restart, switch off.

jest.mock('../src/api/remote', () => ({
  flattenList: jest.fn(),
  login: jest.fn(),
  forgotPassword: jest.fn(),
  changePassword: jest.fn(),
  NO_CREDITS_CODE: 4020,
  getPatients: jest.fn(),
  getAppointments: jest.fn(),
  getTodos: jest.fn(),
  getUsers: jest.fn(),
  getCreditHistory: jest.fn(),
  checkCredits: jest.fn(),
  saveAppointment: jest.fn(),
  addTodo: jest.fn(),
  openPatient: jest.fn(),
  savePatient: jest.fn(),
}));
const remote = require('../src/api/remote');

const mockToast = { success: jest.fn(), error: jest.fn(), info: jest.fn() };
jest.mock('../src/context/ToastContext', () => ({ useToast: () => mockToast }));
let mockUser = null;
jest.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ user: mockUser }) }));

const { SyncProvider, useSync } = require('../src/context/SyncContext');

const settle = async (rounds = 6) => {
  for (let i = 0; i < rounds; i += 1) {
    await act(async () => {
      await new Promise(r => setTimeout(r, 0));
    });
  }
};

const mount = () => {
  const seen = { current: null };
  const Probe = () => {
    const sync = useSync();
    useEffect(() => {
      seen.current = sync;
    });
    return null;
  };
  let tree;
  act(() => {
    tree = renderer.create(
      <SyncProvider>
        <Probe />
      </SyncProvider>,
    );
  });
  return { seen, tree };
};

const OPEN = [
  { ID: 'p1', PP_Name: 'Asha', procedureCompleted: false },
  { ID: 'p2', PP_Name: 'Ravi', procedureCompleted: false },
  { ID: 'p3', PP_Name: 'Old', procedureCompleted: true },
];

beforeEach(() => {
  jest.clearAllMocks();
  setStore(createMemoryStore());
  setOnlineForTest(true);
  mockUser = { userName: 'dr', email: 'h@x.com' };
  setSession({ token: 't', email: 'h@x.com', userName: 'dr' });
  remote.getPatients.mockResolvedValue(OPEN);
  remote.getAppointments.mockResolvedValue([]);
  remote.getUsers.mockResolvedValue([]);
  remote.checkCredits.mockResolvedValue({ sufficient: true, remainingCredits: 5 });
  remote.openPatient.mockImplementation(async id => ({ ID: id, PP_Name: `case ${id}` }));
  remote.savePatient.mockResolvedValue({});
});

test('switch on, work, restart, switch off: nothing leaves the phone until going online', async () => {
  const { seen, tree } = mount();
  await settle();
  expect(seen.current.workOffline).toBe(false);

  // 1. Turn on: lists refreshed, the 2 open cases copied, then offline.
  await act(async () => {
    await seen.current.setWorkOffline(true);
  });
  await settle();
  expect(remote.getPatients).toHaveBeenCalled();
  expect(remote.openPatient.mock.calls.map(c => c[0]).sort()).toEqual(['p1', 'p2']);
  expect((await getCase('p1')).record.PP_Name).toBe('case p1');
  expect(seen.current.workOffline).toBe(true);
  expect(seen.current.online).toBe(false);
  expect(isWorkOffline()).toBe(true);
  expect(mockToast.info).toHaveBeenCalledWith('Working offline. 2 open cases saved on this phone.');
  expect((await getMeta('workOffline')).on).toBe(true);

  // 2. Work: open a copied case, edit it, add a new patient. Nothing reaches the server.
  jest.clearAllMocks();
  expect((await api.openPatient('p1')).PP_Name).toBe('case p1');
  await act(async () => {
    await api.savePatient({ ID: 'p1', PP_Name: 'Asha edited' });
    await api.savePatient({ PP_Name: 'New one' });
  });
  await settle();
  expect(remote.openPatient).not.toHaveBeenCalled();
  expect(remote.savePatient).not.toHaveBeenCalled();
  expect(seen.current.pending).toBe(2);
  expect(mockToast.info).toHaveBeenCalledWith(
    'Saved on this phone. It will upload when you go online.',
  );

  // 3. Restart the app (provider remounts, user restored): still offline, no sync at start.
  act(() => tree.unmount());
  setOnlineForTest(true); // the network flag resets like a fresh JS start
  const again = mount();
  await settle();
  expect(again.seen.current.workOffline).toBe(true);
  expect(isOnline()).toBe(false);
  expect(remote.savePatient).not.toHaveBeenCalled();
  expect(again.seen.current.pending).toBe(2);

  // 4. Go online: the outbox uploads by itself, with the usual toast.
  await act(async () => {
    await again.seen.current.setWorkOffline(false);
  });
  await settle(12);
  expect(remote.savePatient).toHaveBeenCalledTimes(2);
  expect(await listItems()).toHaveLength(0);
  expect(again.seen.current.workOffline).toBe(false);
  expect(again.seen.current.online).toBe(true);
  expect(mockToast.success).toHaveBeenCalledWith('2 changes synced.');
  expect((await getMeta('workOffline')).on).toBe(false);
  act(() => again.tree.unmount());
});

test('switching on without a connection is immediate and says only earlier cases are there', async () => {
  const { seen, tree } = mount();
  await settle();
  act(() => setOnlineForTest(false));
  jest.clearAllMocks();
  await act(async () => {
    await seen.current.setWorkOffline(true);
  });
  expect(remote.openPatient).not.toHaveBeenCalled();
  expect(seen.current.workOffline).toBe(true);
  expect(mockToast.info).toHaveBeenCalledWith(
    'Working offline. Only cases opened before are on this phone.',
  );
  // Going back with still no connection: told it uploads later.
  await act(async () => {
    await seen.current.setWorkOffline(false);
  });
  expect(mockToast.info).toHaveBeenCalledWith(
    'Online mode is on. Changes will upload when the connection is back.',
  );
  act(() => tree.unmount());
});

test('signing out turns it off', async () => {
  const { seen, tree } = mount();
  await settle();
  await act(async () => {
    await seen.current.setWorkOffline(true);
  });
  expect(isWorkOffline()).toBe(true);
  mockUser = null;
  act(() => tree.update(<SyncProvider />));
  await settle();
  expect(isWorkOffline()).toBe(false);
  act(() => tree.unmount());
});
