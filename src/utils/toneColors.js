
// Stat card palette, cycled by rows, icons and chips so neighbours differ.
export const TONE_CYCLE = ['warning', 'info', 'secondary', 'closed'];

/** Fill, border and icon/text color for a stat card tone (same recipe as StatCard). */
export function toneColors(colors, tone) {
  // The plain success green is not used after login; 'success' maps to the closed (Diagnosis) green.
  if (tone === 'closed' || tone === 'success') {
    return {
      bg: colors.closedBg,
      border: colors.closedBorder,
      color: colors.closed,
    };
  }
  const accent = colors[tone] || colors.info;
  return { bg: colors.tint(accent, 0.07), border: colors.tint(accent, 0.45), color: accent };
}
