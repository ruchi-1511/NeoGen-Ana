import {
  formatDate,
  formatDecimal,
  formatName,
  formatFrequency,
  checkRange,
  checkAbove,
  checkBP,
  splitBP,
  joinBP,
  resolveKind,
} from '../src/utils/inputFormat';

describe('formatters', () => {
  test('date gets slashes while typing', () => {
    expect(formatDate('25')).toBe('25');
    expect(formatDate('2512')).toBe('25/12');
    expect(formatDate('25122024999')).toBe('25/12/2024');
  });

  test('decimal keeps one point and limits decimals', () => {
    expect(formatDecimal('12.345.6', 2)).toBe('12.34');
    expect(formatDecimal('abc7.5')).toBe('7.5');
  });

  test('name drops digits and symbols', () => {
    expect(formatName('  Meera 2  Nair!')).toBe('Meera Nair');
  });

  test('frequency keeps digits, dots and single hyphens', () => {
    expect(formatFrequency('1--0-x1')).toBe('1-0-1');
  });

  test('frequency adds the hyphens itself', () => {
    expect(formatFrequency('1')).toBe('1');
    expect(formatFrequency('10')).toBe('1-0');
    expect(formatFrequency('101')).toBe('1-0-1');
    expect(formatFrequency('0.51')).toBe('0.5-1');
    expect(formatFrequency('1-0-1')).toBe('1-0-1');
    expect(formatFrequency('1-0')).toBe('1-0');
    expect(formatFrequency('10101')).toBe('1-0-1-0');
  });
});

describe('checks', () => {
  test('range', () => {
    expect(checkRange('', { min: 1, max: 10 })).toBe('');
    expect(checkRange('5', { min: 1, max: 10 })).toBe('');
    expect(checkRange('11', { min: 1, max: 10 })).toMatch(/1 to 10/);
    expect(checkRange('0', { min: 1 })).toMatch(/Minimum/);
  });

  test('resolveKind applies field limits and max length', () => {
    const rule = resolveKind('int', { min: 1, max: 10 });
    expect(rule.maxLength).toBe(2);
    expect(resolveKind('nope')).toBeNull();
  });
});

describe('blood pressure', () => {
  test('split and join', () => {
    expect(splitBP('120/80')).toEqual({ sys: '120', dia: '80' });
    expect(joinBP('120', '80')).toBe('120/80');
    expect(joinBP('', '')).toBe('');
  });

  test('messages', () => {
    expect(checkBP('')).toBe('');
    expect(checkBP('120/')).toBe('Enter diastolic');
    expect(checkBP('/80')).toBe('Enter systolic');
    expect(checkBP('120/80')).toBe('');
    expect(checkBP('80/120')).toMatch(/higher/);
    expect(checkBP('400/80')).toMatch(/50 to 300/);
  });
});

test('while typing, only a value above the maximum is flagged', () => {
  expect(checkAbove('999', { min: 0, max: 120 })).toMatch(/0 to 120/);
  expect(checkAbove('12', { min: 20, max: 250 })).toBe(''); // height 12 may become 120
  expect(checkAbove('', { max: 120 })).toBe('');
  expect(checkAbove('80', { max: 120 })).toBe('');
});
