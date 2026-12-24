import { font, typography, readable } from '../src/utils/typography';

describe('typography', () => {
  test('readable boosts small sizes by 1 px and keeps large ones', () => {
    expect(readable(11)).toBe(12);
    expect(readable(13)).toBe(14);
    expect(readable(14)).toBe(14);
    expect(readable(28)).toBe(28);
  });

  test('font() and the tokens use the boosted size', () => {
    expect(font(12, '600').fontSize).toBe(13);
    expect(typography.tiny.fontSize).toBe(12);
    expect(typography.body.fontSize).toBe(14);
    expect(typography.h1.fontSize).toBe(28);
  });
});

test('text size setting scales font() and the typography tokens', () => {
  const { font: f, typography: t, setTextScale } = require('../src/utils/typography');
  try {
    setTextScale('large');
    expect(f(20).fontSize).toBe(23);
    expect(t.body.fontSize).toBe(16);
    expect(t.body.lineHeight).toBe(23);
    setTextScale('small');
    expect(f(20).fontSize).toBe(18);
  } finally {
    setTextScale('normal');
  }
  expect(f(20).fontSize).toBe(20);
  expect(t.body.lineHeight).toBe(20);
});
