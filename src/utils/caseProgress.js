// Stage order of a procedure case (route names, same order as the stage list).
export const STAGE_ORDER = [
  'PreOperative',
  'IntraOperative',
  'RegionalAnesthesia',
  'GeneralAnesthesia',
  'IntraOperativeDrugGiven',
  'IntraOperativeComplication',
  'DurationOfAnesthesia',
  'PostOpCompManagement',
  'PostOpPainManagement',
  'RecoveryCriteria',
  'CommentAndClose',
  'Preview',
];

/** Finishing a stage also finishes the ones before it (reaching it means they were passed). */
export function finishStage(doneStages, route) {
  const index = STAGE_ORDER.indexOf(route);
  const next = { ...doneStages };
  STAGE_ORDER.slice(0, index + 1).forEach(stage => {
    next[stage] = true;
  });
  return next;
}
