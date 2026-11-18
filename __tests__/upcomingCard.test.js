import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { ScrollView } from 'react-native';
import { ThemeProvider } from '../src/context/ThemeContext';
import UpcomingCard from '../src/screens/dashboard/UpcomingCard';
import { LIST_HEIGHT } from '../src/screens/dashboard/dashboardHelpers';
import { toDateKey } from '../src/components/form/CalendarPicker';

const today = toDateKey(new Date());
const make = count =>
  Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    status: 'Active',
    date: today,
    from: '09:00 AM',
    to: '10:00 AM',
    hours: '1',
    patientName: `Patient ${i + 1}`,
    title: 'Procedure',
    hospitalName: 'Test',
    associatedDoctor: i % 2 ? 'Dr. A' : '',
  }));

const render = appointments => {
  let tree;
  act(() => {
    tree = renderer.create(
      <ThemeProvider restore={false}>
        <UpcomingCard
          navigation={{ navigate: jest.fn() }}
          appointments={appointments}
          openAppointmentEditor={jest.fn()}
          onCancelAppointment={jest.fn()}
        />
      </ThemeProvider>,
    );
  });
  return tree;
};

const textOf = tree =>
  tree.root
    .findAll(n => typeof n.type === 'string' && n.type === 'Text')
    .map(n => n.props.children)
    .flat(3)
    .filter(t => typeof t === 'string')
    .join('|');

test('a long list scrolls inside a fixed-height box and shows its count', () => {
  const tree = render(make(12));
  const list = tree.root.findByType(ScrollView);
  expect(list.props.style.maxHeight).toBe(LIST_HEIGHT);
  expect(list.props.nestedScrollEnabled).toBe(true);
  expect(textOf(tree)).toContain('12 appointments');
});

test('one appointment is counted in the singular, and a missing surgeon leaves no label', () => {
  const tree = render(make(1));
  const text = textOf(tree);
  expect(text).toContain('1 appointment');
  expect(text).not.toContain('Surgeon:');
});

test('no appointments shows the empty message and no list', () => {
  const tree = render([]);
  expect(tree.root.findAllByType(ScrollView)).toHaveLength(0);
  expect(textOf(tree)).toContain('No matching upcoming appointments');
});
