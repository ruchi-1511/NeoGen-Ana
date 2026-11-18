import { fullNameOf, initialsOf, roleLabel, countLabel, firstNameOf } from '../src/utils/names';

describe('names', () => {
  test('full name from a user record', () => {
    expect(fullNameOf({ firstName: 'Test', lastName: '2019' })).toBe('Test 2019');
    expect(fullNameOf({ firstName: 'Meera' })).toBe('Meera');
    expect(fullNameOf({})).toBe('');
    expect(fullNameOf(null)).toBe('');
  });

  test('initials', () => {
    expect(initialsOf('Test 2019')).toBe('T2');
    expect(initialsOf('meera nair rao')).toBe('MN');
    expect(initialsOf('Admin')).toBe('A');
    expect(initialsOf('')).toBe('');
    expect(initialsOf(undefined)).toBe('');
  });

  test('role label', () => {
    expect(roleLabel('doctor')).toBe('Doctor');
    expect(roleLabel('')).toBe('');
    expect(roleLabel(undefined)).toBe('');
  });

  test('count label', () => {
    expect(countLabel(1, 'top-up')).toBe('1 top-up');
    expect(countLabel(0, 'top-up')).toBe('0 top-ups');
    expect(countLabel(3, 'top-up')).toBe('3 top-ups');
  });
});

test('first name for the greeting', () => {
  expect(firstNameOf('Meera Nair')).toBe('Meera');
  expect(firstNameOf('  Test 2019 ')).toBe('Test');
  expect(firstNameOf('Admin')).toBe('Admin');
  expect(firstNameOf('')).toBe('');
  expect(firstNameOf(undefined)).toBe('');
});
