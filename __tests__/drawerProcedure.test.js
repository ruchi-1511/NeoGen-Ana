import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../src/context/ThemeContext';
import AppDrawerContent from '../src/components/navigation/AppDrawerContent';

const mockStartCase = jest.fn();
const mockCase = { startCase: mockStartCase, hasUnsaved: false, patientId: '7' };
jest.mock('../src/context/CaseContext', () => ({ useCase: () => mockCase }));
jest.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({ user: null, signOut: () => {}, displayName: 'Test', profile: null }),
}));
jest.mock('../src/context/SyncContext', () => ({ useSync: () => ({ items: [] }) }));
jest.mock('../src/context/ToastContext', () => {
  const toast = { success: () => {}, error: () => {}, info: () => {} };
  return { useToast: () => toast };
});
jest.mock('../src/api/endpoints', () => ({ checkCredits: jest.fn() }));
jest.mock('../src/components/navigation/OfflineCard', () => () => null);
jest.mock('../src/components/ui/MedicalDecor', () => ({
  DecorLayer: () => null,
  FloatingSet: () => null,
}));
jest.mock('@react-navigation/drawer', () => ({ useDrawerStatus: () => 'open' }));

const { checkCredits } = require('../src/api/endpoints');

const navigation = { navigate: jest.fn(), closeDrawer: jest.fn() };

const tapProcedure = async () => {
  let tree;
  await act(async () => {
    tree = renderer.create(
      <ThemeProvider restore={false}>
        <AppDrawerContent
          navigation={navigation}
          state={{ index: 0, routes: [{ name: 'CommentAndClose' }] }}
        />
      </ThemeProvider>,
    );
  });
  const row = tree.root.findAll(
    n => n.props.label === 'Procedure' && typeof n.props.onPress === 'function',
  )[0];
  await act(async () => {
    row.props.onPress();
  });
  await act(async () => {
    tree.unmount();
  });
};

beforeEach(() => {
  mockStartCase.mockClear();
  navigation.navigate.mockClear();
});

test('Procedure in the drawer starts a new procedure even with a case open', async () => {
  checkCredits.mockResolvedValue({ sufficient: true, remainingCredits: 5 });
  await tapProcedure();
  expect(mockStartCase).toHaveBeenCalledWith();
  expect(navigation.navigate).toHaveBeenCalledWith('PreOperative', {
    tab: 0,
    from: undefined,
    prev: undefined,
  });
  // The first render loads React Native's components, which takes well over the default 5 s.
}, 60000);

test('out of credits goes to the Dashboard and starts nothing', async () => {
  checkCredits.mockResolvedValue({ sufficient: false, remainingCredits: 0 });
  await tapProcedure();
  expect(mockStartCase).not.toHaveBeenCalled();
  expect(navigation.navigate).toHaveBeenCalledWith('Dashboard');
}, 60000);
