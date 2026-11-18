import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../src/context/ThemeContext';
import MarkNormalButton, { SYSTEMIC_NORMAL, GENERAL_NORMAL } from '../src/screens/procedure/preop/MarkNormalButton';

const press = (data, answers) => {
  const set = jest.fn();
  let tree;
  act(() => {
    tree = renderer.create(
      <ThemeProvider restore={false}>
        <MarkNormalButton data={data} set={set} answers={answers} />
      </ThemeProvider>,
    );
  });
  const button = tree.root.findByProps({ accessibilityRole: 'button' });
  act(() => button.props.onPress());
  return set;
};

test('Mark all normal fills only the unanswered questions', () => {
  const set = press({ CVC_Cvs: 'Abnormal' }, SYSTEMIC_NORMAL);
  const keys = set.mock.calls.map(call => call[0]);
  expect(keys).not.toContain('CVC_Cvs');
  expect(keys).toEqual(expect.arrayContaining(['RS_RespiratorySystem', 'AS_Abdomen', 'CNS_Cns']));
  expect(press({}, GENERAL_NORMAL).mock.calls.length).toBe(Object.keys(GENERAL_NORMAL).length);
});
