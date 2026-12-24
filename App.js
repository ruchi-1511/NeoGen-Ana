import React, { useCallback, useState } from 'react';
import { Text, TextInput, LogBox } from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  initialWindowMetrics,
} from 'react-native-safe-area-context';

// Dev-only warnings from libraries: SafeAreaView / ImageBackground deprecations, and NativeWind's
// css-interop passing a dependency list to Reanimated 4 (not our code; harmless, nothing to fix here).
LogBox.ignoreLogs([
  'SafeAreaView has been deprecated',
  'ImageBackground is deprecated',
  '[Reanimated] Dependencies should only be used on the web',
]);
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { ToastProvider } from './src/context/ToastContext';
import { AuthProvider } from './src/context/AuthContext';
import { CaseProvider } from './src/context/CaseContext';
import { SyncProvider } from './src/context/SyncContext';
import AppNavigator from './src/navigation/AppNavigator';
import AppStatusBar from './src/components/layout/AppStatusBar';

// Lock font scaling globally to ensure consistent UI layouts
if (Text.defaultProps == null) {
  Text.defaultProps = {};
}
Text.defaultProps.allowFontScaling = false;

if (TextInput.defaultProps == null) {
  TextInput.defaultProps = {};
}
TextInput.defaultProps.allowFontScaling = false;

function RootApp() {
  const { colors } = useTheme();
  // Nothing is painted until the first screen is up, so the splash behind stays visible instead of white.
  const [shown, setShown] = useState(false);
  const onShown = useCallback(() => setShown(true), []);

  return (
    <SafeAreaView
      edges={['bottom']}
      style={{ flex: 1, backgroundColor: shown ? colors.background : 'transparent' }}
    >
      <AppStatusBar background={colors.background} />
      <ToastProvider>
        <AuthProvider>
          <SyncProvider>
            <CaseProvider>
              <AppNavigator onShown={onShown} />
            </CaseProvider>
          </SyncProvider>
        </AuthProvider>
      </ToastProvider>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <ThemeProvider>
          <RootApp />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
