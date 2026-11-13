import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
} from 'react';
import { useColorScheme } from 'react-native';
import { mergeTheme } from '../utils/colors';

const ThemeContext = createContext(null);

const PREFERENCES = ['light', 'dark', 'system'];

/**
 * Light + dark theme. The mode follows the phone (`system`) unless the user picks one.
 * Colors can be replaced at runtime from an API:
 *   const { setTheme } = useTheme();
 *   setTheme({ primary: '#E53935', dark: { primary: '#FF8A80' } });
 * Only keys listed in `lightBase` (utils/colors.js) are accepted; `dark` holds the dark mode keys.
 * The preference is kept in memory (persisting it needs a storage package: ask first).
 */
export const ThemeProvider = ({
  children,
  initialColors,
  initialPreference = 'system',
}) => {
  const [apiColors, setApiColors] = useState(initialColors || null);
  const [preference, setPreferenceState] = useState(
    PREFERENCES.includes(initialPreference) ? initialPreference : 'system',
  );
  const systemScheme = useColorScheme();

  const setTheme = useCallback(next => setApiColors(next || null), []);
  const setPreference = useCallback(next => {
    if (PREFERENCES.includes(next)) setPreferenceState(next);
  }, []);

  let mode = preference;
  if (preference === 'system') {
    mode = systemScheme === 'dark' ? 'dark' : 'light';
  }

  const value = useMemo(
    () => ({
      colors: mergeTheme(apiColors, mode),
      mode,
      isDark: mode === 'dark',
      preference,
      setPreference,
      setTheme,
    }),
    [apiColors, mode, preference, setPreference, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
