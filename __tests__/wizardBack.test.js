/**
 * @format
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import WizardShell from '../src/components/layout/WizardShell';
import { ThemeProvider } from '../src/context/ThemeContext';

let mockBack;
let mockRoute;
const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: () => true,
  setParams: jest.fn(),
};
// Holds the leave question open, as when entries are not saved.
const mockGuard = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => mockNavigation,
  useRoute: () => mockRoute,
  useFocusEffect: () => {},
}));
jest.mock('../src/navigation/flow', () => ({
  ...jest.requireActual('../src/navigation/flow'),
  useHardwareBack: handler => {
    mockBack = handler;
  },
}));
jest.mock('../src/hooks/useLeaveGuard', () => () => ({ guard: mockGuard, dialog: null }));
jest.mock('../src/context/CaseContext', () => ({
  useCase: () => ({
    patientName: '',
    plan: '',
    doneStages: {},
    canOpen: () => true,
    resumeCase: () => {},
    reached: {},
    readOnly: false,
    restoredStages: {},
    saveFailedStage: null,
  }),
}));
jest.mock('../src/context/ToastContext', () => ({
  useToast: () => ({ success: jest.fn(), error: jest.fn(), info: jest.fn() }),
}));

const press = async params => {
  mockRoute = { name: 'PreOperative', params };
  await act(async () => {
    ReactTestRenderer.create(
      <ThemeProvider restore={false}>
        <WizardShell title="Pre-Operative" onPrevFromFirst={jest.fn()}>
          <Text>form</Text>
        </WizardShell>
      </ThemeProvider>,
    );
  });
  let handled;
  act(() => {
    handled = mockBack();
  });
  return handled;
};

beforeEach(() => {
  jest.clearAllMocks();
});

test.each([
  ['opened from the Dashboard', { from: 'Dashboard' }],
  ['opened from the menu', {}],
])('Android back on a case %s asks before leaving', async (_, params) => {
  expect(await press(params)).toBe(true);
  expect(mockGuard).toHaveBeenCalledTimes(1);
  expect(mockNavigation.navigate).not.toHaveBeenCalled();
  expect(mockNavigation.goBack).not.toHaveBeenCalled();
});
