import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { ThemeProvider } from '../src/context/ThemeContext';
import { CaseProvider, useCase } from '../src/context/CaseContext';
import useLeaveGuard from '../src/hooks/useLeaveGuard';

let guard;
let ctx;
const Probe = () => {
  ctx = useCase();
  const g = useLeaveGuard();
  guard = g.guard;
  return g.dialog;
};
const mount = () =>
  act(() => {
    renderer.create(
      <ThemeProvider restore={false}>
        <CaseProvider>
          <Probe />
        </CaseProvider>
      </ThemeProvider>,
    );
  });

test('leaves at once when nothing is unsaved', () => {
  mount();
  const go = jest.fn();
  act(() => guard(go));
  expect(go).toHaveBeenCalledTimes(1);
});

test('asks first when a step holds unsaved entries', () => {
  mount();
  act(() => ctx.setStageUnsaved('Duration', true));
  const go = jest.fn();
  act(() => guard(go));
  expect(go).not.toHaveBeenCalled();
});

test('after Leave it does not ask again, until something new is typed or a case screen is back', () => {
  mount();
  act(() => ctx.setStageUnsaved('Monitoring:lost', true));
  act(() => ctx.acceptLeave());
  const go = jest.fn();
  act(() => guard(go));
  expect(go).toHaveBeenCalledTimes(1);

  act(() => ctx.resumeCase());
  act(() => guard(go));
  expect(go).toHaveBeenCalledTimes(1);

  act(() => ctx.acceptLeave());
  act(() => ctx.setStageUnsaved('Duration', true));
  act(() => guard(go));
  expect(go).toHaveBeenCalledTimes(1);
});
