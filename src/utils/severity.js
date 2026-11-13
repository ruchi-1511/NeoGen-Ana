// Good / bad answer colouring for procedure options.
// A rule is a map of answer -> 'good' | 'warn' | 'bad' (matched case-insensitively, because stored
// values differ: Yes/yes, Normal/AbNormal/Abnormal). Only the selected answer is coloured.

export const SEVERITY_TONE = { good: 'closed', warn: 'warning', bad: 'error' };

/** severityOf({ yes: 'bad', no: 'good' }, 'Yes') -> 'bad'; null when the answer has no rule. */
export const severityOf = (rule, value) => {
  if (!rule || typeof value !== 'string' || !value) return null;
  const key = value.trim().toLowerCase();
  const hit = Object.keys(rule).find(k => k.trim().toLowerCase() === key);
  return hit ? rule[hit] : null;
};

/** Tone name for a stat-card recipe, or null when the answer is neutral. */
export const severityTone = (rule, value) => {
  const level = severityOf(rule, value);
  return level ? SEVERITY_TONE[level] : null;
};

// Shared rules
export const YES_BAD = { Yes: 'bad', No: 'good' }; // a problem when present
export const YES_GOOD = { Yes: 'good', No: 'bad' }; // done / achieved is good
export const NORMAL_ABNORMAL = {
  Normal: 'good',
  Abnormal: 'bad',
  AbNormal: 'bad',
};
export const CONSCIOUS = {
  'Conscious Oriented': 'good',
  Drowsy: 'warn',
  Unconscious: 'bad',
};
