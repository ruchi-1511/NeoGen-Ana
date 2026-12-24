// Input formats and checks for doctors. A field names its `kind` (see KINDS); `ThemedInput` / `Field`
// then pick the right keyboard, limit and shape the text while typing, and show a short red message
// under the field once it is left with a wrong value. Nothing blocks navigation (design only).

const digitsOf = text => String(text || '').replace(/\D/g, '');

// ─── Formatters (raw text in, text to store out) ─────────────────────────────

/** 25122024 -> 25/12/2024 */
export const formatDate = text => {
  const d = digitsOf(text).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

/** Whole numbers only. */
export const formatDigits = text => digitsOf(text);

/** Numbers with one decimal point and at most `decimals` decimals. */
export const formatDecimal = (text, decimals = 2) => {
  const raw = String(text || '').replace(/[^\d.]/g, '');
  const [whole, ...rest] = raw.split('.');
  return rest.length ? `${whole}.${rest.join('').slice(0, decimals)}` : whole;
};

/** Drops digits and symbols (any script's letters stay), no double spaces: person and place names. */
export const formatName = text =>
  String(text || '')
    .replace(/[\d_@#$%^&*()+=<>{}[\]|/~`!?;:",\\]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^\s+/, '');

/** Letters, digits and . _ - only, no spaces. */
export const formatUsername = text =>
  String(text || '').replace(/[^A-Za-z0-9._-]/g, '');

/** Hospital / patient id: letters, digits and - / only, upper case. */
export const formatId = text =>
  String(text || '')
    .replace(/[^A-Za-z0-9/-]/g, '')
    .toUpperCase();

/**
 * Dose frequency such as 1-0-1 or 0.5-0-1: digits, one dot per part and hyphens.
 * Every part is one digit (optionally with one decimal), so a digit typed right after another
 * starts the next part and the hyphen is added for you ("101" becomes "1-0-1"); at most 4 parts.
 */
export const formatFrequency = text =>
  String(text || '')
    .replace(/[^\d.-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/(\d)(?=\d)/g, '$1-')
    .split('-')
    .map(part => part.replace(/(\..*?)\./g, '$1'))
    .slice(0, 4)
    .join('-');

// ─── Checks (return a message, or '' when fine / empty) ──────────────────────

const rangeMessage = (min, max) => {
  if (min != null && max != null) return `Enter a value from ${min} to ${max}`;
  if (max != null) return `Maximum is ${max}`;
  return `Minimum is ${min}`;
};

export const checkRange = (value, { min, max } = {}) => {
  const text = String(value || '').trim();
  if (!text) return '';
  const n = parseFloat(text);
  if (Number.isNaN(n)) return 'Enter a number';
  if ((min != null && n < min) || (max != null && n > max))
    return rangeMessage(min, max);
  return '';
};

/**
 * While typing: only a number already above the maximum is wrong for sure (more digits only make it
 * bigger); one still below the minimum may be half typed, so that waits until the field is left.
 */
export const checkAbove = (value, { min, max } = {}) => {
  const n = parseFloat(String(value || '').trim());
  return max != null && !Number.isNaN(n) && n > max ? rangeMessage(min, max) : '';
};

const parseDate = text => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const date = new Date(year, month - 1, day);
  const real =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  return real && year >= 1900 ? date : null;
};

const checkDate = (value, { notFuture } = {}) => {
  if (!value) return '';
  const date = parseDate(value);
  if (!date) return 'Enter a valid date as DD/MM/YYYY';
  if (notFuture && date > new Date()) return 'Date cannot be in the future';
  return '';
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FREQUENCY_RE = /^\d(\.\d)?(-\d(\.\d)?){1,3}$/;

// ─── Kinds ───────────────────────────────────────────────────────────────────

const numeric = ({ decimals = 0, min, max } = {}) => ({
  keyboardType: decimals ? 'decimal-pad' : 'number-pad',
  decimals,
  min,
  max,
  format: decimals ? t => formatDecimal(t, decimals) : formatDigits,
  validate: (value, limits) => checkRange(value, limits),
  live: (value, limits) => checkAbove(value, limits),
});

/**
 * kind -> field behavior. `min` / `max` are the wide safe limits (impossible values and typos only);
 * a field can override them with its own `min` / `max` props.
 */
export const KINDS = {
  int: numeric(),
  decimal: numeric({ decimals: 2 }),
  age: numeric({ min: 0, max: 120 }),
  weight: numeric({ decimals: 1, min: 0.3, max: 500 }),
  height: numeric({ decimals: 1, min: 20, max: 250 }),
  pulse: numeric({ min: 20, max: 300 }),
  spo2: numeric({ min: 0, max: 100 }),
  gcs: numeric({ min: 3, max: 15 }),
  temperature: numeric({ decimals: 1, min: 80, max: 115 }),
  percent: numeric({ decimals: 1, min: 0, max: 100 }),
  year: numeric({ min: 0, max: 99 }),
  month: numeric({ min: 0, max: 11 }),
  date: {
    keyboardType: 'number-pad',
    maxLength: 10,
    format: formatDate,
    validate: value => checkDate(value),
  },
  pastDate: {
    keyboardType: 'number-pad',
    maxLength: 10,
    format: formatDate,
    validate: value => checkDate(value, { notFuture: true }),
  },
  phone: {
    keyboardType: 'number-pad',
    maxLength: 10,
    format: formatDigits,
    validate: value =>
      !value || value.length === 10 ? '' : 'Enter all 10 digits',
  },
  email: {
    keyboardType: 'email-address',
    autoCapitalize: 'none',
    autoCorrect: false,
    maxLength: 80,
    format: text => String(text || '').replace(/\s/g, ''),
    validate: value =>
      !value || EMAIL_RE.test(value) ? '' : 'Enter a valid email address',
  },
  name: {
    autoCapitalize: 'words',
    maxLength: 60,
    format: formatName,
    validate: () => '',
  },
  username: {
    autoCapitalize: 'none',
    autoCorrect: false,
    maxLength: 30,
    format: formatUsername,
    validate: value =>
      !value || value.length >= 3 ? '' : 'Use at least 3 characters',
  },
  id: {
    autoCapitalize: 'characters',
    autoCorrect: false,
    maxLength: 20,
    format: formatId,
    validate: () => '',
  },
  frequency: {
    // Digits and a decimal point only: the hyphens are added by the format.
    keyboardType: 'decimal-pad',
    maxLength: 15,
    format: formatFrequency,
    validate: value =>
      !value || FREQUENCY_RE.test(value) ? '' : 'Use a pattern like 1-0-1',
  },
};

/** Field behavior for `kind`, with the field's own `min` / `max` applied (and a matching max length). */
export const resolveKind = (kind, { min, max } = {}) => {
  const base = KINDS[kind];
  if (!base) return null;
  const lo = min != null ? min : base.min;
  const hi = max != null ? max : base.max;
  let maxLength = base.maxLength;
  if (maxLength == null && hi != null) {
    const decimals = base.decimals || 0;
    maxLength = String(Math.floor(hi)).length + (decimals ? decimals + 1 : 0);
  }
  return { ...base, min: lo, max: hi, maxLength };
};

// ─── Blood pressure ──────────────────────────────────────────────────────────

/** "120/80" -> { sys: '120', dia: '80' } */
export const splitBP = value => {
  const [sys = '', dia = ''] = String(value || '').split('/');
  return { sys: digitsOf(sys).slice(0, 3), dia: digitsOf(dia).slice(0, 3) };
};

export const joinBP = (sys, dia) => (sys || dia ? `${sys}/${dia}` : '');

/** Message for a BP value ('' when empty or fine). */
export const checkBP = value => {
  const { sys, dia } = splitBP(value);
  if (!sys && !dia) return '';
  if (!sys) return 'Enter systolic';
  if (!dia) return 'Enter diastolic';
  const s = Number(sys);
  const d = Number(dia);
  if (s < 50 || s > 300) return 'Systolic should be 50 to 300';
  if (d < 20 || d > 200) return 'Diastolic should be 20 to 200';
  if (s <= d) return 'Systolic must be higher than diastolic';
  return '';
};
