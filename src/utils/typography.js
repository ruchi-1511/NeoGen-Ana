import Fonts from './Fonts';

// Type scale: 11 / 12 / 14 / 16 / 18 / 22 / 28 only.
const FAMILY_BY_WEIGHT = {
  400: Fonts.regular,
  500: Fonts.medium,
  600: Fonts.semiBold,
  700: Fonts.bold,
};

// Small text is drawn 1 px larger on every device (font scaling is off, so some phones, e.g. the
// vivo V27, showed 11-13 px text too small). Change SMALL_LIMIT / SMALL_BOOST here to retune the
// whole app; screens keep writing the design size.
export const SMALL_LIMIT = 13;
export const SMALL_BOOST = 1;

// Text size chosen in Profile > Appearance (the phone's own font size is ignored, see App.js). Every
// size drawn through font() and `typography` is multiplied by it; ThemeContext sets it before the
// screens draw again, so a change shows at once.
export const TEXT_SIZES = { small: 0.9, normal: 1, large: 1.15 };
let textScale = 1;
export const setTextScale = name => {
  textScale = TEXT_SIZES[name] || 1;
};
const scaled = size => (textScale === 1 ? size : Math.round(size * textScale * 2) / 2);

export const readable = size =>
  scaled(size <= SMALL_LIMIT ? size + SMALL_BOOST : size);

/**
 * font(size, weight) -> { fontSize, fontFamily, fontWeight }
 * Keeps the exact size and sets the Inter family for weights 400-700.
 */
export const font = (fontSize, fontWeight = '400') => ({
  fontSize: readable(fontSize),
  fontFamily: FAMILY_BY_WEIGHT[fontWeight] || Fonts.regular,
  fontWeight,
});

const baseTypography = {
  h1: {
    fontSize: 28,
    lineHeight: 36,
    fontFamily: Fonts.bold,
    fontWeight: '700',
  },
  h2: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: Fonts.bold,
    fontWeight: '700',
  },
  h3: {
    fontSize: 18,
    lineHeight: 24,
    fontFamily: Fonts.semiBold,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: Fonts.semiBold,
    fontWeight: '600',
  },
  button: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: Fonts.bold,
    fontWeight: '700',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: Fonts.regular,
    fontWeight: '400',
  },
  bodyBold: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: Fonts.semiBold,
    fontWeight: '600',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.bold,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.regular,
    fontWeight: '400',
  },
  tiny: {
    fontSize: 11,
    lineHeight: 14,
    fontFamily: Fonts.medium,
    fontWeight: '500',
  },
};

// Getters, so each read follows the current text size.
export const typography = {};
Object.entries(baseTypography).forEach(([name, style]) => {
  Object.defineProperty(typography, name, {
    enumerable: true,
    get: () => ({
      ...style,
      fontSize: readable(style.fontSize),
      lineHeight: scaled(style.lineHeight),
    }),
  });
});

export default typography;
