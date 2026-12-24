import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mergeTheme } from '../utils/colors';
import { getItemWithRetry } from '../utils/storage';
import { TEXT_SIZES, setTextScale } from '../utils/typography';

const ThemeContext = createContext(null);
const PREFERENCE_KEY = 'themePreference';
const TEXT_SIZE_KEY = 'textSize';

const PREFERENCES = ['light', 'dark', 'system'];

/**
 * Light + dark theme. The mode follows the phone (`system`) unless the user picks one.
 * Colors can be replaced at runtime from an API:
 *   const { setTheme } = useTheme();
 *   setTheme({ primary: '#E53935', dark: { primary: '#FF8A80' } });
 * Only keys listed in `lightBase` (utils/colors.js) are accepted; `dark` holds the dark mode keys.
 * The preference is saved on the device (AsyncStorage key `themePreference`) and restored on launch.
 */
export const ThemeProvider = ({
  children,
  initialColors,
  initialPreference = 'system',
  restore = true, // false: skip reading the saved choice (tests that render synchronously)
}) => {
  const [apiColors, setApiColors] = useState(initialColors || null);
  const [preference, setPreferenceState] = useState(
    PREFERENCES.includes(initialPreference) ? initialPreference : 'system',
  );
  const systemScheme = useColorScheme();
  const [textSize, setTextSizeState] = useState('normal');

  const setTheme = useCallback(next => setApiColors(next || null), []);
  const [loaded, setLoaded] = useState(!restore);

  // Restore the saved Light / Dark / System choice before the first screen draws (no flash of the wrong theme).
  useEffect(() => {
    if (!restore) return undefined;
    let alive = true;
    Promise.all([
      getItemWithRetry(PREFERENCE_KEY).catch(() => null),
      getItemWithRetry(TEXT_SIZE_KEY).catch(() => null),
    ])
      .then(([saved, size]) => {
        if (!alive) return;
        if (PREFERENCES.includes(saved)) setPreferenceState(saved);
        if (TEXT_SIZES[size]) {
          setTextScale(size);
          setTextSizeState(size);
        }
      })
      .catch(() => {})
      .then(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [restore]);

  const setPreference = useCallback(next => {
    if (!PREFERENCES.includes(next)) return;
    setPreferenceState(next);
    AsyncStorage.setItem(PREFERENCE_KEY, next).catch(() => {
      // Storage unavailable: the choice still applies for this run.
    });
  }, []);

  const setTextSize = useCallback(next => {
    if (!TEXT_SIZES[next]) return;
    setTextScale(next); // before the redraw, so every screen draws with the new size
    setTextSizeState(next);
    AsyncStorage.setItem(TEXT_SIZE_KEY, next).catch(() => {});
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
      textSize,
      setTextSize,
    }),
    [apiColors, mode, preference, setPreference, setTheme, textSize, setTextSize],
  );

  return (
    <ThemeContext.Provider value={value}>
      {loaded ? children : null}
    </ThemeContext.Provider>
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
