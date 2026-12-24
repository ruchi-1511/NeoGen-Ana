import { setSession, ApiError } from '../src/api/client';
import { setOnlineForTest, setWorkOffline, isOnline, probeServer } from '../src/offline/network';
import { setStore } from '../src/offline/store';
import { createMemoryStore } from '../src/offline/memoryStore';
import { threeWay, groupConflicts, labelOfKey } from '../src/offline/merge';
import { listItems } from '../src/offline/outbox';
import { getCase } from '../src/offline/cache';
import { runSync, resolveConflict, prefetchOpenCases, countOpenCases } from '../src/offline/sync';
import { savedCases } from '../src/context/SyncContext';
import * as api from '../src/api/endpoints';

jest.mock('../src/api/remote', () => ({
  flattenList: jest.fn(),
  login: jest.fn(),
  forgotPassword: jest.fn(),
  changePassword: jest.fn(),
  getPatients: jest.fn(),
  getAppointments: jest.fn(),
  getTodos: jest.fn(),
  getUsers: jest.fn(),
  getCreditHistory: jest.fn(),
  saveAppointment: jest.fn(),
  addTodo: jest.fn(),
  openPatient: jest.fn(),
  savePatient: jest.fn(),
  checkCredits: jest.fn(),
}));
const remote = require('../src/api/remote');

const down = () => new ApiError('Cannot reach the server.', 0, { network: true });

beforeEach(() => {
  jest.resetAllMocks();
  setStore(createMemoryStore());
  setSession({ token: 't', email: 'h@x.com', userName: 'dr' });
  setOnlineForTest(true);
});

describe('three-way merge', () => {
  const base = { PP_Name: 'Sita', PP_Age: '30', Monitor_HR: [{ value: '70' }] };

  test('keeps my change, takes the server change, and reports only real clashes', () => {
    const mine = { ...base, PP_Age: '31', GE_Pulse: '80' };
    const server = { ...base, PP_Name: 'Sita Devi', GE_Pulse: '90' };
    const { send, local, conflicts } = threeWay(base, mine, server);
    expect(send).toEqual({ PP_Age: '31' });
    expect(local.PP_Name).toBe('Sita Devi');
    expect(conflicts).toEqual([{ key: 'GE_Pulse', mine: '80', server: '90' }]);
  });

  test('a choice settles a conflict either way', () => {
    const mine = { ...base, PP_Age: '31' };
    const server = { ...base, PP_Age: '32' };
    expect(threeWay(base, mine, server, { PP_Age: 'mine' }).send).toEqual({ PP_Age: '31' });
    const theirs = threeWay(base, mine, server, { PP_Age: 'server' });
    expect(theirs.send).toEqual({});
    expect(theirs.local.PP_Age).toBe('32');
  });

  test('monitoring readings added on both sides are combined, not a conflict', () => {
    const mine = { ...base, Monitor_HR: [{ value: '70' }, { value: '75' }] };
    const server = { ...base, Monitor_HR: [{ value: '70' }, { value: '80' }] };
    const { send, conflicts } = threeWay(base, mine, server);
    expect(conflicts).toHaveLength(0);
    expect(send.Monitor_HR).toHaveLength(3);
  });

  test('empty values and server-set fields do not count as changes', () => {
    const mine = { ...base, GE_Note: '', updatedDate: '2026-01-01' };
    const { send, conflicts } = threeWay(base, mine, { ...base, updatedDate: '2026-02-02' });
    expect(send).toEqual({});
    expect(conflicts).toHaveLength(0);
  });

  test('keys are shown as readable names', () => {
    expect(labelOfKey('PP_Weight')).toBe('Weight');
    expect(labelOfKey('GE_PulseRate')).toBe('Pulse rate');
    expect(labelOfKey('Monitor_N_Stimulare')).toBe('N stimulare');
    expect(labelOfKey('comment')).toBe('Comment');
  });

  test('conflicts are grouped under friendly stage names', () => {
    const groups = groupConflicts([{ key: 'PP_Age' }, { key: 'Monitor_HR' }, { key: 'Mystery' }]);
    expect(groups.map(g => g.name)).toEqual([
      'Patient profile',
      'Monitoring readings',
      'Other details',
    ]);
  });
});

describe('saving offline', () => {
  test('online: a save goes straight to the server and nothing waits', async () => {
    remote.savePatient.mockResolvedValue({ ID: 'p1' });
    const res = await api.savePatient({ ID: 'p1', PP_Name: 'Sita' });
    expect(res).toEqual({ ID: 'p1' });
    expect(await listItems()).toHaveLength(0);
    expect((await getCase('p1')).dirty).toBe(false);
  });

  test('an uploaded or saved patient stays in the list when the phone goes offline again', async () => {
    remote.getPatients.mockResolvedValue([{ ID: 'p1', PP_Name: 'Sita', PP_Age: '30' }]);
    await api.getPatients();

    // one new patient saved offline and uploaded later, one edit saved directly
    remote.savePatient.mockRejectedValueOnce(down()).mockResolvedValue({});
    const { ID } = await api.savePatient({ PP_Name: 'Ravi' });
    setOnlineForTest(true);
    expect((await runSync()).sent).toBe(1);
    await api.savePatient({ ID: 'p1', PP_Name: 'Sita Devi' });

    remote.getPatients.mockRejectedValue(down());
    const list = await api.getPatients();
    expect(list).toHaveLength(2);
    expect(list[0]).toMatchObject({ ID: 'p1', PP_Name: 'Sita Devi', PP_Age: '30' });
    expect(list[1]).toMatchObject({ ID, PP_Name: 'Ravi' });
  });

  test('an uploaded or saved appointment stays in the list when the phone goes offline again', async () => {
    remote.getAppointments.mockResolvedValue([{ ID: 'a1', patientName: 'Sita', status: 'Open' }]);
    await api.getAppointments();

    // one new appointment saved offline and uploaded later, one edit saved directly
    remote.saveAppointment.mockRejectedValueOnce(down()).mockResolvedValue({});
    const { ID } = await api.saveAppointment({ patientName: 'Ravi', status: 'Open' });
    setOnlineForTest(true);
    expect((await runSync()).sent).toBe(1);
    await api.saveAppointment({ ID: 'a1', patientName: 'Sita', status: 'Cancelled' });

    remote.getAppointments.mockRejectedValue(down());
    const list = await api.getAppointments();
    expect(list).toHaveLength(2);
    expect(list[0]).toMatchObject({ ID: 'a1', status: 'Cancelled' });
    expect(list[1]).toMatchObject({ ID, patientName: 'Ravi' });
  });

  test('uploading a new case refreshes the saved credit count', async () => {
    remote.checkCredits.mockResolvedValue({ remainingCredits: 498 });
    remote.savePatient.mockRejectedValueOnce(down()).mockResolvedValue({});
    await api.savePatient({ PP_Name: 'Ravi' });
    setOnlineForTest(true);
    await runSync();

    remote.checkCredits.mockRejectedValue(down());
    expect(await api.checkCredits()).toEqual({ remainingCredits: 498 });
  });

  test('server out of reach: a new patient gets an ID, is kept and queued', async () => {
    remote.savePatient.mockRejectedValue(down());
    remote.getPatients.mockRejectedValue(down());
    const res = await api.savePatient({ PP_Name: 'Ravi' });
    expect(res.queued).toBe(true);
    expect(res.ID).toMatch(/^[0-9a-f-]{36}$/);
    const items = await listItems();
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ kind: 'patient.save', isNew: true, status: 'pending' });
    // opening it works with no network; the list has no saved copy yet, so it cannot load
    expect((await api.openPatient(res.ID)).PP_Name).toBe('Ravi');
    await expect(api.getPatients()).rejects.toMatchObject({ network: true });
  });

  test('offline lists come from the saved copy, with waiting changes on top', async () => {
    remote.getPatients.mockResolvedValueOnce([{ ID: 'a', PP_Name: 'Old' }]);
    await api.getPatients();
    setOnlineForTest(false);
    remote.savePatient.mockRejectedValue(down());
    await api.savePatient({ ID: 'a', PP_Name: 'Edited' });
    const list = await api.getPatients();
    expect(list).toEqual([{ ID: 'a', PP_Name: 'Edited' }]);
    expect(remote.getPatients).toHaveBeenCalledTimes(1);
  });

  test('two saves of the same record while offline are one waiting change', async () => {
    setOnlineForTest(false);
    await api.savePatient({ ID: 'p9', PP_Name: 'A' });
    await api.savePatient({ ID: 'p9', PP_Name: 'B' });
    const items = await listItems();
    expect(items).toHaveLength(1);
    expect(items[0].payload.PP_Name).toBe('B');
  });

  test('a server refusal is an error for the screen, not something to queue', async () => {
    remote.savePatient.mockRejectedValue(new ApiError('Not allowed', 4001));
    await expect(api.savePatient({ ID: 'x' })).rejects.toThrow('Not allowed');
    expect(await listItems()).toHaveLength(0);
  });

  test('appointments and to-dos made offline show up and wait', async () => {
    setOnlineForTest(false);
    const saved = await api.saveAppointment({ patientName: 'Mina', status: 'Open' });
    await api.addTodo('Call lab');
    expect(saved.ID).toBeTruthy();
    setOnlineForTest(true);
    remote.getAppointments.mockResolvedValue([{ ID: 'z', patientName: 'Other' }]);
    remote.getTodos.mockResolvedValue([]);
    const appointments = await api.getAppointments();
    expect(appointments.map(a => a.patientName)).toEqual(['Other', 'Mina']);
    expect((await api.getTodos())[0].taskText).toBe('Call lab');
    expect(await listItems()).toHaveLength(2);
  });
});

describe('sync', () => {
  test('sends waiting changes and empties the outbox', async () => {
    setOnlineForTest(false);
    await api.savePatient({ PP_Name: 'New one' });
    await api.saveAppointment({ patientName: 'Mina' });
    setOnlineForTest(true);
    remote.savePatient.mockResolvedValue({});
    remote.saveAppointment.mockResolvedValue({});
    const out = await runSync();
    expect(out).toMatchObject({ sent: 2, offline: false });
    expect(await listItems()).toHaveLength(0);
    expect(remote.savePatient).toHaveBeenCalledWith(
      expect.objectContaining({ PP_Name: 'New one' }),
    );
    const id = remote.savePatient.mock.calls[0][0].ID;
    expect((await getCase(id)).dirty).toBe(false);
  });

  test('stops quietly when the server is still out of reach and keeps everything', async () => {
    setOnlineForTest(false);
    await api.savePatient({ PP_Name: 'A' });
    setOnlineForTest(true);
    remote.savePatient.mockRejectedValue(down());
    const out = await runSync();
    expect(out.offline).toBe(true);
    expect(await listItems()).toHaveLength(1);
  });

  test('a refused change is marked failed and not retried until asked', async () => {
    setOnlineForTest(false);
    await api.saveAppointment({ patientName: 'Mina' });
    setOnlineForTest(true);
    remote.saveAppointment.mockRejectedValue(new ApiError('Bad date', 4002));
    expect((await runSync()).failed).toBe(1);
    expect((await listItems())[0]).toMatchObject({ status: 'failed', error: 'Bad date' });
    remote.saveAppointment.mockClear();
    await runSync();
    expect(remote.saveAppointment).not.toHaveBeenCalled();
    remote.saveAppointment.mockResolvedValue({});
    expect((await runSync({ retryFailed: true })).sent).toBe(1);
  });

  test('an existing case edited on the phone sends only what changed and merges the server copy', async () => {
    const serverNow = { ID: 'c1', PP_Name: 'Sita', PP_Age: '30', GE_Pulse: '70' };
    remote.openPatient.mockResolvedValue(serverNow);
    await api.openPatient('c1'); // cached as the base
    setOnlineForTest(false);
    await api.savePatient({ ...serverNow, PP_Age: '31' });
    setOnlineForTest(true);
    // someone else changed another key meanwhile
    remote.openPatient.mockResolvedValue({ ...serverNow, GE_Pulse: '85' });
    remote.savePatient.mockResolvedValue({});
    const out = await runSync();
    expect(out.sent).toBe(1);
    expect(remote.savePatient).toHaveBeenCalledWith({ ID: 'c1', PP_Age: '31' });
    const entry = await getCase('c1');
    expect(entry.record).toMatchObject({ PP_Age: '31', GE_Pulse: '85' });
    expect(entry.dirty).toBe(false);
  });

  test('the same key changed on both sides waits for the doctor, who then decides', async () => {
    const serverNow = { ID: 'c2', PP_Age: '30' };
    remote.openPatient.mockResolvedValue(serverNow);
    await api.openPatient('c2');
    setOnlineForTest(false);
    await api.savePatient({ ...serverNow, PP_Age: '31' });
    setOnlineForTest(true);
    remote.openPatient.mockResolvedValue({ ...serverNow, PP_Age: '32' });
    remote.savePatient.mockResolvedValue({});
    const out = await runSync();
    expect(out.conflicts).toBe(1);
    const [item] = await listItems();
    expect(item.status).toBe('conflict');
    expect(item.conflicts).toEqual([{ key: 'PP_Age', mine: '31', server: '32' }]);
    expect(remote.savePatient).not.toHaveBeenCalled();

    const done = await resolveConflict(item.seq, { PP_Age: 'mine' });
    expect(done.ok).toBe(true);
    expect(remote.savePatient).toHaveBeenCalledWith({ ID: 'c2', PP_Age: '31' });
    expect(await listItems()).toHaveLength(0);
  });

  test('an edit made while a change is being sent stays waiting', async () => {
    setOnlineForTest(false);
    await api.savePatient({ ID: 'r1', PP_Name: 'First' });
    setOnlineForTest(true);
    remote.savePatient.mockImplementation(async () => {
      setOnlineForTest(false);
      await api.savePatient({ ID: 'r1', PP_Name: 'Second' });
      return {};
    });
    await runSync();
    const items = await listItems();
    expect(items).toHaveLength(1);
    expect(items[0].payload.PP_Name).toBe('Second');
    expect(items[0].isNew).toBe(false);
    expect((await getCase('r1')).dirty).toBe(true);
  });

  test('a to-do whose send died on the way is not added twice', async () => {
    remote.addTodo.mockRejectedValueOnce(down()); // reached the server, but the reply was lost
    await api.addTodo('Call lab');
    expect((await listItems())[0].payload.mayBeSent).toBe(true);
    remote.getTodos.mockResolvedValue([{ id: 1, taskText: 'call lab ' }]);
    remote.addTodo.mockResolvedValue({});
    expect((await runSync()).sent).toBe(1);
    expect(remote.addTodo).toHaveBeenCalledTimes(1); // only the first try
    expect(await listItems()).toHaveLength(0);
  });

  test('a to-do queued with no network is sent without asking the server first', async () => {
    setOnlineForTest(false);
    await api.addTodo('Order blood');
    setOnlineForTest(true);
    remote.addTodo.mockResolvedValue({});
    await runSync();
    expect(remote.getTodos).not.toHaveBeenCalled();
    expect(remote.addTodo).toHaveBeenCalledWith('Order blood');
  });

  test('a conflict decision waits for a sync that is running', async () => {
    const serverNow = { ID: 'c3', PP_Age: '30' };
    remote.openPatient.mockResolvedValue(serverNow);
    await api.openPatient('c3');
    setOnlineForTest(false);
    await api.savePatient({ ...serverNow, PP_Age: '31' });
    setOnlineForTest(true);
    remote.openPatient.mockResolvedValue({ ...serverNow, PP_Age: '32' });
    await runSync();
    const [item] = await listItems();
    const order = [];
    let release;
    remote.getTodos.mockReturnValue(new Promise(r => (release = r)));
    remote.addTodo.mockRejectedValueOnce(down());
    remote.savePatient.mockImplementation(async () => order.push('decision'));
    // A waiting to-do that may already be sent makes the sync stop to ask the server.
    await api.addTodo('Slow one');
    const syncing = runSync().then(() => order.push('sync'));
    const deciding = resolveConflict(item.seq, { PP_Age: 'mine' });
    await Promise.resolve();
    expect(order).toEqual([]);
    release([]);
    await Promise.all([syncing, deciding]);
    expect(order).toEqual(['sync', 'decision']);
  });

  test('prefetch stores every open case and skips closed ones', async () => {
    remote.getPatients.mockResolvedValue([
      { ID: 'o1' },
      { ID: 'o2' },
      { ID: 'c1', procedureCompleted: true },
    ]);
    await api.getPatients();
    remote.openPatient.mockImplementation(async id => ({ ID: id, PP_Name: `P${id}` }));
    expect(await prefetchOpenCases({ force: true })).toBe(2);
    expect((await getCase('o1')).record.PP_Name).toBe('Po1');
    expect(await getCase('c1')).toBeNull();
  });
});

describe('work offline (chosen by the doctor)', () => {
  afterEach(() => setWorkOffline(false));

  test('with a good connection, nothing is sent: saves wait and lists use the phone copy', async () => {
    remote.getPatients.mockResolvedValue([{ ID: 'p1', PP_Name: 'Sita' }]);
    await api.getPatients(); // keeps a copy on the phone
    setWorkOffline(true);
    expect(isOnline()).toBe(false);
    const res = await api.savePatient({ ID: 'p1', PP_Name: 'Sita B' });
    expect(res.queued).toBe(true);
    expect(remote.savePatient).not.toHaveBeenCalled();
    const list = await api.getPatients();
    expect(remote.getPatients).toHaveBeenCalledTimes(1);
    expect(list.find(r => r.ID === 'p1').PP_Name).toBe('Sita B');
  });

  test('the server is never probed, and going online lets the outbox be sent', async () => {
    global.fetch = jest.fn();
    setWorkOffline(true);
    await expect(probeServer()).resolves.toBe(false);
    expect(global.fetch).not.toHaveBeenCalled();
    delete global.fetch;

    await api.savePatient({ ID: 'p2', PP_Name: 'Ravi' });
    setWorkOffline(false);
    expect(isOnline()).toBe(true);
    remote.savePatient.mockResolvedValue({});
    const out = await runSync();
    expect(out.sent).toBe(1);
    expect(await listItems()).toHaveLength(0);
  });
});

describe('which cases go offline', () => {
  test('the newest open cases are taken first, up to the limit', async () => {
    const day = n => `2026-0${Math.floor(n / 28) + 1}-${String((n % 28) + 1).padStart(2, '0')}`;
    // Oldest first, as a server list may come: ids 0 to 44, a later date for each.
    remote.getPatients.mockResolvedValue(
      Array.from({ length: 45 }, (_, n) => ({ ID: `n${n}`, POA_DOO: day(n) })),
    );
    await api.getPatients();
    remote.openPatient.mockImplementation(async id => ({ ID: id }));
    expect(await prefetchOpenCases({ force: true })).toBe(40);
    expect(await countOpenCases()).toBe(45);
    expect(await getCase('n44')).not.toBeNull();
    expect(await getCase('n4')).toBeNull();
  });

  test('the message says how many of all open cases were saved', () => {
    expect(savedCases(40, 1285)).toBe('40 of 1,285 open cases (newest first)');
    expect(savedCases(2, 2)).toBe('2 open cases');
  });
});
