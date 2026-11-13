import {
  lightBase,
  darkBase,
  buildColors,
  mergeTheme,
  contrastRatio,
  tint,
} from '../src/utils/colors';

describe('dark palette', () => {
  const dark = buildColors(darkBase, 'dark');
  const light = buildColors(lightBase, 'light');

  it('has the same keys as the light palette', () => {
    expect(Object.keys(darkBase).sort()).toEqual(Object.keys(lightBase).sort());
  });

  it('keeps body text readable on surfaces (AA)', () => {
    [dark, light].forEach(c => {
      expect(contrastRatio(c.textPrimary, c.surface)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(c.textSecondary, c.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(c.textMuted, c.surface)).toBeGreaterThanOrEqual(4);
      expect(contrastRatio(c.textPrimary, c.background)).toBeGreaterThanOrEqual(7);
    });
    expect(contrastRatio(dark.textMuted, dark.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps tone text readable on its soft fill in dark mode', () => {
    ['primary', 'error', 'warning', 'secondary', 'info', 'success'].forEach(
      tone => {
        const fill = dark.tint(dark[tone], 0.1);
        expect(contrastRatio(dark.shade(dark[tone], 0.25), fill)).toBeGreaterThanOrEqual(4.5);
      },
    );
    expect(contrastRatio(dark.primaryDark, dark.primaryLight)).toBeGreaterThanOrEqual(4.5);
  });

  it('mixes soft fills into the surface, not white', () => {
    expect(dark.primarySoft).not.toBe(tint(dark.primary, 0.08));
    expect(contrastRatio(dark.primarySoft, dark.surface)).toBeLessThan(1.6);
    expect(dark.isDark).toBe(true);
    expect(light.isDark).toBe(false);
  });

  it('applies API colors per mode and ignores invalid ones', () => {
    const api = { primary: '#E53935', dark: { primary: '#FF8A80' }, surface: 'nope' };
    expect(mergeTheme(api, 'light').primary).toBe('#E53935');
    expect(mergeTheme(api, 'dark').primary).toBe('#FF8A80');
    expect(mergeTheme(api, 'light').surface).toBe(lightBase.surface);
    expect(mergeTheme(null, 'dark').surface).toBe(darkBase.surface);
  });
});
