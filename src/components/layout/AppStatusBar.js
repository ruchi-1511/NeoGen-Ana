import React from 'react';
import { StatusBar } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

/**
 * Status bar that follows the theme: dark icons on light screens, light icons in dark mode.
 * `background` defaults to the surface color; pass `colors.background` for tinted screens.
 */
const AppStatusBar = ({ background }) => {
  const { colors, isDark } = useTheme();
  return (
    <StatusBar
      barStyle={isDark ? 'light-content' : 'dark-content'}
      backgroundColor={background || colors.surface}
    />
  );
};

export default AppStatusBar;
