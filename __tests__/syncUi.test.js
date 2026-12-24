import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../src/context/ThemeContext';
import SyncScreen, { describeItem, preview } from '../src/screens/sync/SyncScreen';
import { bannerState } from '../src/components/feedback/SyncBanner';
import { offlineCardState } from '../src/components/navigation/OfflineCard';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({}),
  useRoute: () => ({ name: 'SyncStatus' }),
  useIsFocused: () => true,
}));
jest.mock('../src/navigation/flow', () => ({ useHardwareBack: jest.fn() }));

const mockSync = {
  online: false,
  syncing: false,
  pending: 1,
  failed: 1,
  conflicts: 1,
  lastSync: 0,
  items: [],
  syncNow: jest.fn(),
  retryFailed: jest.fn(),
  resolve: jest.fn(),
};
jest.mock('../src/context/SyncContext', () => ({ useSync: () => mockSync }));

const textOf = tree =>
  tree.root
    .findAll(n => typeof n.type === 'string' && n.type === 'Text')
    .map(n => n.props.children)
    .flat(3)
    .filter(t => typeof t === 'string')
    .join('|');

const state = over => ({
  online: true,
  syncing: false,
  pending: 0,
  failed: 0,
  conflicts: 0,
  lastSync: 0,
  ...over,
});

describe('offline banner text', () => {
  test('says nothing when online and everything is synced', () => {
    expect(bannerState(state())).toBeNull();
  });
  test('offline, with and without waiting changes', () => {
    expect(bannerState(state({ online: false })).text).toContain('Offline · showing saved data');
    expect(bannerState(state({ online: false, pending: 2 })).text).toBe('Offline · 2 changes waiting');
  });
  test('online with changes waiting, and while syncing', () => {
    expect(bannerState(state({ pending: 1 })).text).toBe('1 change waiting to sync');
    expect(bannerState(state({ pending: 3, syncing: true })).text).toBe('Syncing 3 changes...');
  });
  test('conflicts and refused changes come first', () => {
    expect(bannerState(state({ online: false, conflicts: 1, failed: 2 }))).toMatchObject({
      tone: 'warning',
      text: '1 change needs your decision',
    });
    expect(bannerState(state({ conflicts: 2 })).text).toBe('2 changes need your decision');
    expect(bannerState(state({ failed: 2 })).tone).toBe('error');
  });
});

describe('work offline wording', () => {
  test('the banner says the doctor is working offline, with what waits', () => {
    expect(bannerState(state({ workOffline: true })).text).toBe(
      'Working offline · changes stay on this phone',
    );
    expect(bannerState(state({ workOffline: true, pending: 3 })).text).toBe(
      'Working offline · 3 changes to upload',
    );
  });
  test('the drawer card: synced, preparing, offline, uploading, attention, no connection', () => {
    expect(offlineCardState(state())).toMatchObject({ kind: 'synced', title: 'Online · synced' });
    expect(offlineCardState(state({ preparing: true })).kind).toBe('preparing');
    expect(offlineCardState(state({ workOffline: true, pending: 3 }))).toMatchObject({
      kind: 'offline',
      note: '3 changes saved on this phone',
      action: 'Go online and upload',
    });
    expect(offlineCardState(state({ workOffline: true })).action).toBe('Go online');
    expect(offlineCardState(state({ pending: 2, syncing: true })).title).toBe('Uploading 2...');
    expect(offlineCardState(state({ failed: 1 })).title).toBe('1 change needs attention');
    expect(offlineCardState(state({ online: false, pending: 2 })).title).toBe(
      'No connection · 2 waiting',
    );
  });
});

describe('sync screen helpers', () => {
  test('describes what each waiting change is', () => {
    expect(describeItem({ kind: 'patient.save', isNew: true, payload: { PP_Name: 'Ravi' } })).toEqual({
      title: 'Ravi',
      note: 'New patient, not on the server yet',
    });
    expect(describeItem({ kind: 'appointment.save', payload: { patientName: 'Mina' } }).title).toBe(
      'Appointment: Mina',
    );
    expect(describeItem({ kind: 'todo.add', payload: { taskText: 'Call lab' } }).title).toBe('To-do: Call lab');
  });
  test('previews values briefly', () => {
    expect(preview('')).toBe('empty');
    expect(preview([1, 2])).toBe('2 entries');
    expect(preview({ a: 1 })).toBe('details');
    expect(preview('x'.repeat(50))).toBe(`${'x'.repeat(40)}...`);
  });
});

describe('sync screen', () => {
  test('lists conflicts, refused changes and waiting changes, and sends only after every group is decided', async () => {
    mockSync.items = [
      {
        seq: 1,
        kind: 'patient.save',
        status: 'conflict',
        isNew: false,
        payload: { PP_Name: 'Sita' },
        conflicts: [{ key: 'PP_Age', mine: '31', server: '32' }],
      },
      { seq: 2, kind: 'appointment.save', status: 'failed', error: 'Bad date', payload: { patientName: 'Mina' } },
      { seq: 3, kind: 'todo.add', status: 'pending', payload: { taskText: 'Call lab' } },
    ];
    let tree;
    act(() => {
      tree = renderer.create(
        <ThemeProvider restore={false}>
          <SyncScreen navigation={{ navigate: jest.fn(), goBack: jest.fn() }} />
        </ThemeProvider>,
      );
    });
    const text = textOf(tree);
    expect(text).toContain('Offline');
    expect(text).toContain('Needs your decision');
    expect(text).toContain('Patient profile');
    expect(text).toContain('Bad date');
    expect(text).toContain('To-do: Call lab');

    const button = title => tree.root.findAll(n => n.props.title === title)[0];
    expect(button('Send my decision').props.disabled).toBe(true);
    act(() => button('Keep mine').props.onPress());
    expect(button('Send my decision').props.disabled).toBe(false);
    await act(async () => {
      await button('Send my decision').props.onPress();
    });
    expect(mockSync.resolve).toHaveBeenCalledWith(1, { PP_Age: 'mine' });
  });

  test('shows a calm message when nothing waits', () => {
    mockSync.items = [];
    let tree;
    act(() => {
      tree = renderer.create(
        <ThemeProvider restore={false}>
          <SyncScreen navigation={{ navigate: jest.fn(), goBack: jest.fn() }} />
        </ThemeProvider>,
      );
    });
    expect(textOf(tree)).toContain('Everything is synced');
  });
});
