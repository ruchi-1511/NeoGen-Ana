import {
  severityOf,
  severityTone,
  YES_BAD,
  YES_GOOD,
  NORMAL_ABNORMAL,
  CONSCIOUS,
} from '../src/utils/severity';

describe('severityOf', () => {
  it('matches answers case-insensitively', () => {
    expect(severityOf(YES_BAD, 'Yes')).toBe('bad');
    expect(severityOf(YES_BAD, 'yes')).toBe('bad');
    expect(severityOf(YES_BAD, 'no')).toBe('good');
    expect(severityOf(YES_GOOD, 'No')).toBe('bad');
  });

  it('accepts both spellings of abnormal', () => {
    expect(severityOf(NORMAL_ABNORMAL, 'AbNormal')).toBe('bad');
    expect(severityOf(NORMAL_ABNORMAL, 'Abnormal')).toBe('bad');
    expect(severityOf(NORMAL_ABNORMAL, 'normal')).toBe('good');
  });

  it('grades with three levels', () => {
    expect(severityOf(CONSCIOUS, 'Drowsy')).toBe('warn');
    expect(severityOf({ III: 'warn' }, 'iii')).toBe('warn');
  });

  it('returns null for neutral answers and empty input', () => {
    expect(severityOf(YES_BAD, 'Maybe')).toBeNull();
    expect(severityOf(YES_BAD, '')).toBeNull();
    expect(severityOf(undefined, 'Yes')).toBeNull();
  });

  it('maps levels to theme tones', () => {
    expect(severityTone(YES_BAD, 'Yes')).toBe('error');
    expect(severityTone(YES_BAD, 'No')).toBe('closed');
    expect(severityTone(CONSCIOUS, 'Drowsy')).toBe('warning');
    expect(severityTone(YES_BAD, 'x')).toBeNull();
  });
});
