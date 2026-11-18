import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { CaseProvider, useCase } from '../src/context/CaseContext';
import { openPatient, savePatient } from '../src/api/endpoints';

jest.mock('../src/api/endpoints', () => ({
  openPatient: jest.fn(),
  savePatient: jest.fn(),
}));

let ctx;
const Probe = () => {
  ctx = useCase();
  return null;
};
const mount = () =>
  act(() => {
    renderer.create(
      <CaseProvider>
        <Probe />
      </CaseProvider>,
    );
  });

test('first save creates the record, the next one sends its ID', async () => {
  savePatient.mockResolvedValue('P9');
  mount();
  await act(() => ctx.savePatient({ PP_Name: 'Ravi' }));
  expect(savePatient.mock.calls[0][0]).toEqual({ PP_Name: 'Ravi' });
  expect(ctx.patientId).toBe('P9');
  await act(() => ctx.savePatient({ PP_Age: '45' }));
  expect(savePatient.mock.calls[1][0]).toEqual({
    PP_Name: 'Ravi',
    PP_Age: '45',
    ID: 'P9',
  });
});

test('opens an existing patient and a closed one is read only', async () => {
  openPatient.mockResolvedValue({ ID: 'P1', PP_Name: 'Mira', procedureCompleted: true });
  mount();
  act(() => ctx.startCase('Mira', 'P1'));
  await act(() => ctx.loadPatient());
  expect(openPatient).toHaveBeenCalledWith('P1');
  expect(ctx.record.PP_Name).toBe('Mira');
  expect(ctx.readOnly).toBe(true);
});

test('a new patient opens steps one by one, an existing patient opens everything', () => {
  mount();
  act(() => ctx.startCase('New'));
  expect(ctx.canOpen('PreOperative', 0)).toBe(true);
  expect(ctx.canOpen('PreOperative', 1)).toBe(false);
  expect(ctx.canOpen('IntraOperative', 0)).toBe(false);
  act(() => ctx.advance('PreOperative', 0, 8));
  expect(ctx.canOpen('PreOperative', 1)).toBe(true);
  expect(ctx.canOpen('PreOperative', 2)).toBe(false);
  act(() => ctx.advance('PreOperative', 7, 8));
  expect(ctx.canOpen('IntraOperative', 0)).toBe(true);
  expect(ctx.canOpen('IntraOperative', 1)).toBe(false);
  act(() => ctx.startCase('Old', 'P1'));
  expect(ctx.canOpen('IntraOperative', 3)).toBe(true);
});

test('tracks stages with unsaved entries, and a new case clears them', () => {
  mount();
  expect(ctx.hasUnsaved).toBe(false);
  act(() => ctx.setStageUnsaved('GeneralAnesthesia', true));
  expect(ctx.hasUnsaved).toBe(true);
  act(() => ctx.setStageUnsaved('Duration', true));
  act(() => ctx.setStageUnsaved('GeneralAnesthesia', false));
  expect(ctx.hasUnsaved).toBe(true);
  act(() => ctx.setStageUnsaved('Duration', false));
  expect(ctx.hasUnsaved).toBe(false);
  act(() => ctx.setStageUnsaved('Duration', true));
  act(() => ctx.startCase('Another', '7'));
  expect(ctx.hasUnsaved).toBe(false);
});

test('keeps the Discard function of a restored draft until it is cleared or a new case starts', () => {
  mount();
  const discard = jest.fn();
  act(() => ctx.setRestoredStage('Duration', discard));
  expect(ctx.restoredStages.Duration).toBe(discard);
  act(() => ctx.setRestoredStage('Duration', null));
  expect(ctx.restoredStages.Duration).toBeUndefined();
  act(() => ctx.setRestoredStage('Duration', discard));
  act(() => ctx.startCase('Another', '7'));
  expect(ctx.restoredStages.Duration).toBeUndefined();
});
