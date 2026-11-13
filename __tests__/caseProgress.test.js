import { finishStage } from '../src/utils/caseProgress';

describe('caseProgress', () => {
  test('finishing a stage also finishes the ones before it', () => {
    const done = finishStage({}, 'IntraOperativeDrugGiven');
    expect(done.PreOperative).toBe(true);
    expect(done.RegionalAnesthesia).toBe(true);
    expect(done.IntraOperativeDrugGiven).toBe(true);
    expect(done.DurationOfAnesthesia).toBeUndefined();
  });

  test('keeps stages that were already finished', () => {
    const done = finishStage({ Preview: true }, 'PreOperative');
    expect(done.Preview).toBe(true);
    expect(done.PreOperative).toBe(true);
  });
});
