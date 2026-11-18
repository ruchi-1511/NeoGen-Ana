import {
  required,
  checkEmail,
  checkUsername,
  checkPassword,
  checkMatch,
  checkPhone,
  compactErrors,
  hasErrors,
} from '../src/utils/validators';

describe('validators', () => {
  test('required', () => {
    expect(required('  ', 'Name')).toBe('Name is required');
    expect(required('x')).toBe('');
  });

  test('email', () => {
    expect(checkEmail('')).toBe('Email is required');
    expect(checkEmail('a@b')).toBe('Enter a valid email address');
    expect(checkEmail(' doc@hospital.com ')).toBe('');
  });

  test('username and password', () => {
    expect(checkUsername('ab')).toBe('Use at least 3 characters');
    expect(checkUsername('abc')).toBe('');
    expect(checkPassword('')).toBe('Password is required');
    expect(checkPassword('12345', 'New password')).toBe(
      'New password must be at least 6 characters',
    );
    expect(checkPassword('123456')).toBe('');
  });

  test('match and phone', () => {
    expect(checkMatch('a', 'b')).toBe('Passwords do not match');
    expect(checkMatch('a', 'a')).toBe('');
    expect(checkPhone('')).toBe('');
    expect(checkPhone('12345')).toBe('Enter all 10 digits');
    expect(checkPhone('9876543210')).toBe('');
  });

  test('compactErrors and hasErrors', () => {
    expect(compactErrors({ a: '', b: 'x' })).toEqual({ b: 'x' });
    expect(hasErrors({ a: '' })).toBe(false);
    expect(hasErrors({ a: 'x' })).toBe(true);
  });
});
