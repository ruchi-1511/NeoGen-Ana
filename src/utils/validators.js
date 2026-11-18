// Submit-time checks for forms that talk to the API. Each returns an error message, or '' when fine.
// (Typing shape and blur messages for single inputs live in inputFormat.js.)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const MIN_PASSWORD = 6;

export const required = (value, label = 'This field') =>
  String(value == null ? '' : value).trim() ? '' : `${label} is required`;

export const checkEmail = value => {
  const text = String(value || '').trim();
  if (!text) return 'Email is required';
  return EMAIL_RE.test(text) ? '' : 'Enter a valid email address';
};

export const checkUsername = value => {
  const text = String(value || '').trim();
  if (!text) return 'Username is required';
  return text.length >= 3 ? '' : 'Use at least 3 characters';
};

export const checkPassword = (value, label = 'Password') => {
  const text = String(value || '');
  if (!text) return `${label} is required`;
  return text.length >= MIN_PASSWORD
    ? ''
    : `${label} must be at least ${MIN_PASSWORD} characters`;
};

export const checkMatch = (value, other, message = 'Passwords do not match') =>
  value === other ? '' : message;

export const checkPhone = value => {
  const text = String(value || '');
  return !text || /^\d{10}$/.test(text) ? '' : 'Enter all 10 digits';
};

/** Drop empty messages: { a: '', b: 'x' } -> { b: 'x' }. */
export const compactErrors = errors =>
  Object.keys(errors).reduce((out, key) => {
    if (errors[key]) out[key] = errors[key];
    return out;
  }, {});

export const hasErrors = errors => Object.keys(compactErrors(errors)).length > 0;
