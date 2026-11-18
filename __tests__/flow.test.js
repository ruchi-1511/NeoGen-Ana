import { stageApplies, afterIntraOp, nextStageRoute } from '../src/navigation/flow';

test('GA skips Regional, MAC skips Regional and General', () => {
  expect(stageApplies('RegionalAnesthesia', 'GA')).toBe(false);
  expect(stageApplies('GeneralAnesthesia', 'GA')).toBe(true);
  expect(stageApplies('RegionalAnesthesia', 'Regional')).toBe(true);
  expect(stageApplies('GeneralAnesthesia', 'Regional')).toBe(true);
  expect(stageApplies('RegionalAnesthesia', 'MAC')).toBe(false);
  expect(stageApplies('GeneralAnesthesia', 'MAC')).toBe(false);
  expect(stageApplies('RegionalAnesthesia', '')).toBe(true);
  expect(stageApplies('IntraOperativeDrugGiven', 'MAC')).toBe(true);
});

test('Intra-Op leads to the stage of the chosen plan', () => {
  const go = plan => {
    const navigation = { navigate: jest.fn() };
    afterIntraOp(navigation, plan);
    return navigation.navigate.mock.calls[0];
  };
  expect(go('GA')[0]).toBe('GeneralAnesthesia');
  expect(go('GA')[1].prev).toBe('IntraOperative');
  expect(go('Regional')[0]).toBe('RegionalAnesthesia');
  expect(go('MAC')[0]).toBe('IntraOperativeDrugGiven');
  expect(go('MAC')[1].prev).toBe('IntraOperative');
});

test('the next stage skips the ones the plan does not use', () => {
  expect(nextStageRoute('PreOperative', '')).toBe('IntraOperative');
  expect(nextStageRoute('IntraOperative', 'GA')).toBe('GeneralAnesthesia');
  expect(nextStageRoute('IntraOperative', 'Regional')).toBe('RegionalAnesthesia');
  expect(nextStageRoute('IntraOperative', 'MAC')).toBe('IntraOperativeDrugGiven');
  expect(nextStageRoute('Preview', '')).toBeNull();
});
