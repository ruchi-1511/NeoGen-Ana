import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';

let latest;
const Probe = () => {
  latest = useTheme();
  return null;
};

const mount = async () => {
  let tree;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
  });
  return tree;
};

describe('theme preference', () => {
  beforeEach(async () => {
    latest = undefined;
    await AsyncStorage.clear();
  });

  test('a saved Dark choice is restored on launch', async () => {
    await AsyncStorage.setItem('themePreference', 'dark');
    await mount();
    expect(latest.preference).toBe('dark');
    expect(latest.isDark).toBe(true);
  });

  test('an unknown saved value is ignored', async () => {
    await AsyncStorage.setItem('themePreference', 'purple');
    await mount();
    expect(latest.preference).toBe('system');
  });

  test('choosing a mode saves it', async () => {
    await mount();
    await ReactTestRenderer.act(async () => {
      latest.setPreference('dark');
    });
    expect(await AsyncStorage.getItem('themePreference')).toBe('dark');
  });
});
