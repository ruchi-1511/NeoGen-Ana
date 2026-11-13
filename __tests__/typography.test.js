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
