import { useTheme } from '../../context/ThemeContext';

// Pastel backdrop colors of the artwork and their deep-navy dark-mode counterparts.
// Object fills and ink outlines of the illustrations stay as drawn.
const DARK = {
  '#E0F4FC': '#1B3550',
  '#EAF6FB': '#18304A',
  '#F8FAFC': '#152A42',
  '#F0F8FF': '#17304A',
  '#EDE9FE': '#2A2A55',
  '#DCFCE7': '#1D3A31',
  '#D4F0FC': '#1B3A56',
  '#E5F4FB': '#18334D',
  '#F5FAFD': '#152B43',
  '#EDF7FC': '#152B43',
  '#FFFFFF': '#2A3F5E',
  // Navy ink that sits straight on the backdrop (stethoscope tubes, monitor foot) would vanish on navy.
  '#142249': '#7F9CC4',
};

/** Returns a mapper for backdrop colors: identity in light mode, navy tones in dark mode. */
export default function useBackdrop() {
  const { isDark } = useTheme();
  return color => (isDark && DARK[color]) || color;
}
