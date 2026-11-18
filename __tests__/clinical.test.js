import { bmiInfo, agRatio } from '../src/utils/clinical';

test('BMI from weight and height', () => {
  expect(bmiInfo('70', '170')).toEqual({ value: '24.2', label: 'Normal' });
  expect(bmiInfo('50', '170').label).toBe('Underweight');
  expect(bmiInfo('85', '170').label).toBe('Overweight');
  expect(bmiInfo('110', '170').label).toBe('Obese');
  expect(bmiInfo('', '170')).toBeNull();
  expect(bmiInfo('70', '0')).toBeNull();
});

test('A/G ratio', () => {
  expect(agRatio('4', '2')).toBe('2.00');
  expect(agRatio('4', '')).toBe('');
  expect(agRatio('4', '0')).toBe('');
});
