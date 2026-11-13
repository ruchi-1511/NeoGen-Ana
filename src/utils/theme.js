// Constant (non-color) design tokens. Colors come from ThemeContext.

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

// Minimum comfortable touch target (iOS HIG / Material)
export const TOUCH_TARGET = 44;

// Returns a React Native shadow style. `color` should come from theme colors.
export const shadow = (color, level = 'md') => {
  const levels = {
    sm: { height: 2, opacity: 0.06, radius: 4, elevation: 1 },
    md: { height: 4, opacity: 0.08, radius: 10, elevation: 2 },
    lg: { height: 8, opacity: 0.12, radius: 16, elevation: 4 },
  };
  const l = levels[level] || levels.md;
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: l.height },
    shadowOpacity: l.opacity,
    shadowRadius: l.radius,
    elevation: l.elevation,
  };
};

/** Border width of procedure form fields (a little thinner than the default 1). */
export const FIELD_BORDER = 0.8;
