// Small calculations shown on the procedure forms.

/** BMI from weight (kg) and height (cm): { value: '24.2', label: 'Normal' }, or null when either is missing. */
export const bmiInfo = (weight, height) => {
  const kg = parseFloat(weight);
  const m = parseFloat(height) / 100;
  if (!(kg > 0) || !(m > 0)) return null;
  const bmi = kg / (m * m);
  if (!Number.isFinite(bmi) || bmi > 100) return null;
  let label = 'Obese';
  if (bmi < 18.5) label = 'Underweight';
  else if (bmi < 25) label = 'Normal';
  else if (bmi < 30) label = 'Overweight';
  return { value: bmi.toFixed(1), label };
};

/** Albumin / Globulin ratio to 2 decimals, or '' when either value is missing or the globulin is 0. */
export const agRatio = (albumin, globulin) => {
  const a = parseFloat(albumin);
  const g = parseFloat(globulin);
  return a >= 0 && g > 0 ? (a / g).toFixed(2) : '';
};
