import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../src/context/ThemeContext';
import { ToastProvider } from '../src/context/ToastContext';
import AppointmentFormModal from '../src/components/appointment/AppointmentFormModal';
import { getUsers } from '../src/api/endpoints';
import { useAuth } from '../src/context/AuthContext';

jest.mock('../src/api/endpoints', () => ({ getUsers: jest.fn() }));
jest.mock('../src/context/AuthContext', () => ({ useAuth: jest.fn() }));

const USERS = [
  { userName: 'admin1', firstName: 'Test', lastName: '2019', role: 'Admin' },
  { userName: 'doc1', firstName: 'Meera', lastName: 'Nair', role: 'Doctor' },
  { userName: 'doc2', firstName: '', lastName: '', role: 'Doctor' },
];

const mount = async onSave => {
  let tree;
  await act(async () => {
    tree = renderer.create(
      <ThemeProvider restore={false}>
        <ToastProvider>
          <AppointmentFormModal visible onClose={jest.fn()} onSave={onSave} dateLabel="Today" />
        </ToastProvider>
      </ThemeProvider>,
    );
  });
  return tree;
};

const labels = tree =>
  tree.root
    .findAll(n => n.props && typeof n.props.accessibilityLabel === 'string')
    .map(n => n.props.accessibilityLabel);

beforeEach(() => {
  getUsers.mockReset();
  getUsers.mockResolvedValue(USERS);
});

test('a Doctor is fixed to themselves and no user list is loaded', async () => {
  useAuth.mockReturnValue({
    user: { role: 'Doctor', userName: 'doc1', hospital: { name: 'Test' } },
    displayName: 'Meera Nair',
  });
  const tree = await mount(jest.fn());
  expect(getUsers).not.toHaveBeenCalled();
  // The Doctor box shows the signed-in name and cannot be edited.
  const doctorBox = tree.root
    .findAll(n => n.props && n.props.value === 'Meera Nair' && n.props.editable === false)
    .map(n => n.props.value);
  expect(doctorBox.length).toBeGreaterThan(0);
});

test('any other role picks from every user of the hospital', async () => {
  useAuth.mockReturnValue({
    user: { role: 'Admin', userName: 'admin1', hospital: { name: 'Test' } },
    displayName: 'Test 2019',
  });
  const tree = await mount(jest.fn());
  expect(getUsers).toHaveBeenCalledTimes(1);
  const select = tree.root.findAll(
    n => n.props && Array.isArray(n.props.options) && n.props.placeholder === 'Select doctor',
  )[0];
  // Everyone is listed (not only doctors), shown by full name, or the user name when there is none.
  expect(select.props.options).toEqual(['Test 2019', 'Meera Nair', 'doc2']);
  expect(labels(tree).length).toBeGreaterThan(0);
});
