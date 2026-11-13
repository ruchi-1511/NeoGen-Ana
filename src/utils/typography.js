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
export const readable = size =>
  size <= SMALL_LIMIT ? size + SMALL_BOOST : size;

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

export const typography = Object.fromEntries(
  Object.entries(baseTypography).map(([name, style]) => [
    name,
    { ...style, fontSize: readable(style.fontSize) },
  ]),
);

export default typography;
