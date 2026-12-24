import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import CommentAndCloseScreen from '../src/screens/procedure/commentClose/CommentAndCloseScreen';
import SignaturePad from '../src/components/ui/SignaturePad';
import { ThemeProvider } from '../src/context/ThemeContext';
import { hasUnnamedRow } from '../src/screens/procedure/drugs/apiMap';
import { signerName } from '../src/utils/names';
import { buildPreview } from '../src/screens/procedure/preview/previewData';

let mockCase;
const mockUnsaved = jest.fn();

jest.mock('../src/context/CaseContext', () => ({
  useCase: () => ({ setStageUnsaved: mockUnsaved, ...mockCase }),
}));
jest.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({ doctorName: 'Dr. Meera Nair', user: { userName: 'meera' }, users: [] }),
}));
jest.mock('../src/context/ToastContext', () => ({
  useToast: () => ({ success: jest.fn(), error: jest.fn(), info: jest.fn() }),
}));
jest.mock('../src/screens/procedure/common/useStageForm', () => () => ({
  data: { comments: [] },
  set: jest.fn(),
  save: jest.fn(),
}));
jest.mock('../src/components/layout/WizardShell', () => ({ children }) => children);

const users = [{ userName: 'hospital', firstName: 'Suriya', lastName: 'Thakor' }];

const screen = () => (
  <ThemeProvider restore={false}>
    <CommentAndCloseScreen navigation={{}} route={{}} />
  </ThemeProvider>
);

test('a signature drawn for one case is gone when another case is opened', () => {
  mockCase = { caseKey: 1, record: {}, readOnly: false, savePatient: jest.fn() };
  let tree;
  ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(screen());
  });
  const pad = () => tree.root.findByType(SignaturePad);
  ReactTestRenderer.act(() => pad().props.onChange([[{ x: 1, y: 2 }]]));
  expect(pad().props.strokes).toHaveLength(1);

  mockCase = { ...mockCase, caseKey: 2 };
  ReactTestRenderer.act(() => tree.update(screen()));
  expect(pad().props.strokes).toHaveLength(0);
});

test('a signature that is not submitted counts as unsaved, and stops counting when cleared', () => {
  mockCase = { caseKey: 1, record: {}, readOnly: false, savePatient: jest.fn() };
  let tree;
  ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(screen());
  });
  const pad = () => tree.root.findByType(SignaturePad);
  const last = () => mockUnsaved.mock.calls[mockUnsaved.mock.calls.length - 1];
  expect(last()).toEqual(['CommentAndClose:lost', false]);
  ReactTestRenderer.act(() => pad().props.onChange([[{ x: 1, y: 2 }]]));
  expect(last()).toEqual(['CommentAndClose:lost', true]);
  ReactTestRenderer.act(() => pad().props.onChange([]));
  expect(last()).toEqual(['CommentAndClose:lost', false]);
});

test('a closed, unsigned case offers no signing', () => {
  mockCase = { caseKey: 1, record: {}, readOnly: true, savePatient: jest.fn() };
  let tree;
  ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(screen());
  });
  expect(tree.root.findAllByType(SignaturePad)).toHaveLength(0);
});

test('a stroke that leaves the pad keeps going the same way', () => {
  const onChange = jest.fn();
  let tree;
  ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <ThemeProvider restore={false}>
        <SignaturePad onChange={onChange} />
      </ThemeProvider>,
    );
  });
  const pad = tree.root.find(n => n.props.accessibilityLabel === 'Signature pad' && n.props.onResponderGrant);
  const touch = (pageX, pageY, locationX, locationY) => ({
    nativeEvent: { pageX, pageY, locationX, locationY, touches: [] },
    touchHistory: { touchBank: [], numberActiveTouches: 0, indexOfSingleActiveTouch: -1, mostRecentTimeStamp: 0 },
  });
  ReactTestRenderer.act(() => {
    pad.props.onResponderGrant(touch(110, 220, 10, 20));
    // Below the pad: locationX/Y now belong to the button under the finger.
    pad.props.onResponderMove(touch(150, 400, 5, 2));
    pad.props.onResponderRelease(touch(150, 400, 5, 2));
  });
  expect(onChange.mock.calls[0][0][0][0]).toEqual({ x: 10, y: 20 });
});

test('a drug row with details but no name is caught, an empty row is not', () => {
  expect(hasUnnamedRow({ antibiotic: [{ name: '', unit: 'Gm' }] })).toBe(true);
  expect(hasUnnamedRow({ aneDrugs: [{ name: '  ', Dosage: '5' }] })).toBe(true);
  expect(hasUnnamedRow({ antibiotic: [{ name: '', Dosage: '', unit: '', Frequency: '' }] })).toBe(false);
  expect(hasUnnamedRow({ others: [{ name: 'Lasix', Dosage: '5' }] })).toBe(false);
});

test('Signed By shows the doctor name for the saved login name', () => {
  expect(signerName('Hospital', users)).toBe('Dr. Suriya Thakor');
  expect(signerName('someone', users)).toBe('someone');
  expect(signerName('', users)).toBe('');
  const { SECTIONS } = buildPreview({ Name: 'hospital' }, { users });
  expect(JSON.stringify(SECTIONS)).toContain('Dr. Suriya Thakor');
});
