import { needsTallCards } from '../src/components/ui/StatCard';

// Row widths of a 384 and a 360 wide phone (16 px gutters), four cards, 16 px numbers.
const WIDE = 352;
const NARROW = 328;

test('four digits fit on a wider phone but not on a narrow one or with large text', () => {
  expect(needsTallCards([4082, 200, 3882, 500], WIDE, 16)).toBe(false);
  expect(needsTallCards([4082, 200, 3882, 500], NARROW, 16)).toBe(true);
  expect(needsTallCards([4082, 200, 3882, 500], WIDE, 18.4)).toBe(true);
});

test('one five-digit count makes the whole row tall', () => {
  expect(needsTallCards([14084, 688, 500, 0], WIDE, 16)).toBe(true);
});

test('three wider cards have room for five digits', () => {
  expect(needsTallCards([14084, 13396, 688], 318, 16)).toBe(false);
});

test('a colon takes less room than a digit, and nothing is decided before the row is measured', () => {
  expect(needsTallCards(['–', '01:26', '462', '14/14'], WIDE, 14)).toBe(false);
  expect(needsTallCards([140840], 0, 16)).toBe(false);
});
