/**
 * Color system
 *
 * The API only needs to send the BASE roles below (see `lightBase`).
 * Every other color (soft backgrounds, tints, legacy aliases) is derived here,
 * so a partial / invalid API payload can never break the UI.
 * There are two palettes, light and dark (deep navy); `buildColors(base, mode)` derives either.
 *
 * Usage in components:  const { colors } = useTheme();
 */

// ─── Base roles (these are the keys the API may override) ─────────────────────
export const lightBase = {
  // Brand
  primary: '#159FD8',
  primaryDark: '#087EAF',
  primaryLight: '#DDF4FC',
  accent: '#8DCC20',
  accentLight: '#D9F2CB',
  secondary: '#7C5CD6',

  // Surfaces
  background: '#F0F8FF',
  surface: '#FFFFFF',
  surfaceAlt: '#F6FAFD',
  border: '#CFE2EC',
  divider: '#E2EDF3',

  // Text
  textPrimary: '#142249',
  textSecondary: '#5C6580',
  textMuted: '#737B91',
  textOnPrimary: '#FFFFFF',

  // Status
  success: '#4F8B2F',
  warning: '#D97706',
  error: '#E53935',
  info: '#159FD8',

  // Closed procedures (dashboard "Closed" tile): light green fill, green text
  closed: '#6DB33F',
  closedBg: 'rgba(125, 194, 66, 0.1)',
};

/** Back-compat name: the light palette is the default one. */
export const baseColors = lightBase;

// Deep navy dark palette. Same keys as `lightBase`.
export const darkBase = {
  primary: '#2FB4EA',
  primaryDark: '#7FD3F5',
  primaryLight: '#12384D',
  accent: '#9BD93A',
  accentLight: '#25381A',
  secondary: '#A48BF0',

  background: '#0B1220',
  surface: '#121B2E',
  surfaceAlt: '#18233A',
  border: '#2A3855',
  divider: '#223049',

  textPrimary: '#E8EEF9',
  textSecondary: '#A4B0C8',
  textMuted: '#8591AB',
  textOnPrimary: '#FFFFFF',

  success: '#7CC65A',
  warning: '#F0A030',
  error: '#FF6B66',
  info: '#2FB4EA',

  closed: '#8CCB5C',
  closedBg: 'rgba(140, 203, 92, 0.16)',
};

export const baseFor = mode => (mode === 'dark' ? darkBase : lightBase);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGBA_RE =
  /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(0|1|0?\.\d+)\s*)?\)$/i;
const RGB_RE = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i;

export const isValidColor = value => {
  if (typeof value !== 'string') return false;
  const v = value.trim();
  return HEX_RE.test(v) || RGBA_RE.test(v);
};

const parseColor = value => {
  const v = value.trim();
  if (HEX_RE.test(v)) {
    let h = v.slice(1);
    if (h.length === 3)
      h = h
        .split('')
        .map(c => c + c)
        .join('');
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a,
    };
  }
  const m = v.match(RGBA_RE) || v.match(RGB_RE);
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
};

const clamp = n => Math.max(0, Math.min(255, Math.round(n)));

/** withAlpha('#159FD8', 0.1) -> 'rgba(21,159,216,0.1)' */
export const withAlpha = (color, alpha) => {
  const { r, g, b } = parseColor(color);
  return `rgba(${r},${g},${b},${alpha})`;
};

/**
 * Mix `color` into a background (white by default). amount 0 = background, 1 = original color.
 * Good for soft backgrounds. In dark mode use `colors.tint` from useTheme(), which mixes into the surface.
 */
export const tint = (color, amount = 0.1, bg = '#FFFFFF') => {
  const { r, g, b } = parseColor(color);
  const base = parseColor(bg);
  const mix = (c, k) => clamp(k + (c - k) * amount);
  return `rgb(${mix(r, base.r)},${mix(g, base.g)},${mix(b, base.b)})`;
};

/** Mix `color` toward black. amount 0 = original, 1 = black. */
export const shade = (color, amount = 0.2) => {
  const { r, g, b } = parseColor(color);
  const mix = c => clamp(c * (1 - amount));
  return `rgb(${mix(r)},${mix(g)},${mix(b)})`;
};

/** Mix `color` toward white (the dark-mode counterpart of `shade`). */
export const lighten = (color, amount = 0.2) => {
  const { r, g, b } = parseColor(color);
  const mix = c => clamp(c + (255 - c) * amount);
  return `rgb(${mix(r)},${mix(g)},${mix(b)})`;
};

/** WCAG contrast ratio between two opaque colors (1 to 21). */
export const contrastRatio = (a, b) => {
  const lum = value => {
    const { r, g, b: bl } = parseColor(value);
    const f = c => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// ─── Derived colors ───────────────────────────────────────────────────────────
/**
 * Derived palette for a mode. `colors.tint(x, a)` / `colors.shade(x, a)` are mode-aware:
 * light mode mixes into white and darkens; dark mode mixes into the surface and lightens,
 * so soft fills stay dark and tone text stays readable.
 */
export const buildColors = (base, mode = 'light') => {
  const dark = mode === 'dark';
  const tintFn = (color, amount = 0.1) =>
    dark
      ? tint(color, Math.min(1, amount * 1.6), base.surface)
      : tint(color, amount);
  const shadeFn = (color, amount = 0.2) =>
    dark ? lighten(color, amount) : shade(color, amount);

  return {
    ...base,
    mode,
    isDark: dark,
    tint: tintFn,
    shade: shadeFn,

    // Soft backgrounds / borders derived from status + brand
    primarySoft: tintFn(base.primary, 0.08),
    primaryBorder: tintFn(base.primary, 0.35),
    successSoft: tintFn(base.success, 0.1),
    successBorder: tintFn(base.success, 0.4),
    warningSoft: tintFn(base.warning, 0.1),
    warningBorder: tintFn(base.warning, 0.4),
    errorSoft: tintFn(base.error, 0.08),
    errorBorder: tintFn(base.error, 0.3),
    infoSoft: tintFn(base.info, 0.1),
    infoBorder: tintFn(base.info, 0.4),
    secondarySoft: tintFn(base.secondary, 0.1),
    secondaryBorder: tintFn(base.secondary, 0.4),
    accentSoft: tintFn(base.accent, 0.12),
    closedBorder: withAlpha(base.closed, 0.45),

    // Overlays / shadows (a light shadow would glow on dark, so dark mode uses black)
    shadow: dark ? 'rgb(0,0,0)' : shade(base.textPrimary, 0.2),
    overlay: dark ? 'rgba(0,0,0,0.7)' : withAlpha(base.textPrimary, 0.55),

    // Legacy / semantic aliases used across existing components
    cardBg: base.surface,
    cardBorder: base.border,
    subtleBg: base.surfaceAlt,
    statusSuccess: base.success,
    statusApprovedBg: tintFn(base.success, 0.1),
    statusPending: base.warning,
    statusPendingBg: tintFn(base.warning, 0.1),
    statusCancelled: base.textSecondary,
    statusCancelledBg: base.divider,
    statusError: base.error,
    statusErrorBg: tintFn(base.error, 0.08),
  };
};

export const defaultColors = buildColors(lightBase);

/**
 * Merge an API palette over the defaults of a mode. Unknown keys and invalid values are
 * ignored, so a partial or malformed payload still yields a complete theme.
 * Top-level keys apply to light mode; `apiColors.dark` (an object) holds the dark mode keys,
 * and a top-level key is used for dark mode too only when `dark` is absent.
 */
export const mergeTheme = (apiColors = {}, mode = 'light') => {
  const defaults = baseFor(mode);
  const merged = { ...defaults };
  if (apiColors && typeof apiColors === 'object') {
    const layer =
      mode === 'dark' && apiColors.dark && typeof apiColors.dark === 'object'
        ? apiColors.dark
        : apiColors;
    Object.keys(defaults).forEach(key => {
      if (isValidColor(layer[key])) {
        merged[key] = layer[key].trim();
      }
    });
  }
  return buildColors(merged, mode);
};

export const lightColors = defaultColors;
export const darkColors = buildColors(darkBase, 'dark');
export default defaultColors;

/** Placeholder text color for form fields: a little lighter than `textMuted` so hints never look like values. */
export const placeholderColor = colors => withAlpha(colors.textMuted, 0.75);
