import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { FlatList } from 'react-native';
import { ThemeProvider } from '../src/context/ThemeContext';
import ProceduresCard from '../src/screens/dashboard/ProceduresCard';
import ProcedureListScreen from '../src/screens/dashboard/ProcedureListScreen';
import {
  filterProcedures,
  newestFirst,
  PREVIEW_COUNT,
} from '../src/screens/dashboard/dashboardHelpers';

jest.mock('@react-navigation/native', () => {
  const R = require('react');
  return {
    useFocusEffect: cb => R.useEffect(cb, [cb]),
    useNavigation: () => ({}),
    useRoute: () => ({ name: 'ProcedureList' }),
    useIsFocused: () => true,
  };
});
jest.mock('../src/navigation/flow', () => ({ useHardwareBack: jest.fn() }));
jest.mock('../src/api/endpoints', () => ({ getPatients: jest.fn() }));

const { getPatients } = require('../src/api/endpoints');

// day 1..n of Oct 2026, ids 1..n; every third one is closed
const make = n =>
  Array.from({ length: n }, (_, i) => ({
    id: String(i + 1),
    patientName: `Patient ${i + 1}`,
    gender: 'Female',
    age: '30',
    procedure: 'Knee',
    hospital: 'Test',
    doctor: '',
    date: `${i + 1} Oct 2026`,
    status: i % 3 === 0 ? 'Closed' : 'Open',
  }));

const textOf = tree =>
  tree.root
    .findAll(n => n.type === 'Text')
    .map(n => n.props.children)
    .flat(3)
    .filter(t => typeof t === 'string')
    .join('|');

describe('procedure list helpers', () => {
  test('filters by text, status and date range', () => {
    const list = make(9);
    expect(filterProcedures(list, { query: 'patient 4' })).toHaveLength(1);
    expect(filterProcedures(list, { status: 'Closed' })).toHaveLength(3);
    expect(
      filterProcedures(list, { from: '2026-10-03', to: '2026-10-05' }),
    ).toHaveLength(3);
    expect(filterProcedures(list)).toHaveLength(9);
  });

  test('newest date first, unreadable dates last', () => {
    const list = [
      { id: 'a', date: '2 Oct 2026' },
      { id: 'b', date: '' },
      { id: 'c', date: '9 Oct 2026' },
    ];
    expect(newestFirst(list).map(p => p.id)).toEqual(['c', 'a', 'b']);
  });
});

describe('Dashboard procedures card', () => {
  const render = procedures => {
    const navigate = jest.fn();
    let tree;
    act(() => {
      tree = renderer.create(
        <ThemeProvider restore={false}>
          <ProceduresCard navigation={{ navigate }} procedures={procedures} />
        </ThemeProvider>,
      );
    });
    return { tree, navigate };
  };

  test('shows only the newest few and a View all button that opens the full list', () => {
    const { tree, navigate } = render(make(12));
    const text = textOf(tree);
    expect(text).toContain(`Showing ${PREVIEW_COUNT} of 12 patients, newest first`);
    expect(text).toContain('Patient 12');
    expect(text).not.toContain('Patient 1|');
    const button = tree.root.findAll(
      n => n.props.title === 'View all 12 procedures',
    )[0];
    act(() => button.props.onPress());
    expect(navigate).toHaveBeenCalledWith(
      'ProcedureList',
      expect.objectContaining({ status: 'All', query: '' }),
    );
  });

  test('a short list shows everything and no View all button', () => {
    const { tree } = render(make(3));
    expect(textOf(tree)).toContain('3 patients');
    expect(textOf(tree)).not.toContain('View all');
  });
});

describe('All Procedures screen', () => {
  test('lists every procedure, newest first, and filters from the dashboard', async () => {
    getPatients.mockResolvedValue(
      make(30).map(p => ({
        ID: p.id,
        PP_Name: p.patientName,
        PP_Sex: 'Female',
        PP_Age: '30',
        PP_DateOfProcedure: `2026-10-${String(Number(p.id) % 28 + 1).padStart(2, '0')}`,
        procedureCompleted: p.status === 'Closed',
      })),
    );
    let tree;
    await act(async () => {
      tree = renderer.create(
        <ThemeProvider restore={false}>
          <ProcedureListScreen
            navigation={{ navigate: jest.fn() }}
            route={{ params: { seed: 1, status: 'Closed' } }}
          />
        </ThemeProvider>,
      );
    });
    await act(async () => {
      await Promise.resolve();
    });
    // every 3rd of 30 is closed: 10 patients
    expect(textOf(tree)).toContain('10 of 30 patients');
    expect(tree.root.findByType(FlatList).props.data).toHaveLength(10);
  });
});

describe('All Procedures while loading', () => {
  test('shows the heart loader until the patient list arrives', async () => {
    getPatients.mockReturnValue(new Promise(() => {}));
    let tree;
    await act(async () => {
      tree = renderer.create(
        <ThemeProvider restore={false}>
          <ProcedureListScreen navigation={{ navigate: jest.fn() }} route={{}} />
        </ThemeProvider>,
      );
    });
    expect(
      tree.root.findAll(n => n.props.accessibilityLabel === 'Loading patients')
        .length,
    ).toBeGreaterThan(0);
    act(() => tree.unmount());
  });
});
