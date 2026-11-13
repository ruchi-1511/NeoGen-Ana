import React from 'react';
import { Text, TextInput, LogBox } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

LogBox.ignoreLogs(['SafeAreaView has been deprecated', 'ImageBackground is deprecated']);
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { CaseProvider } from './src/context/CaseContext';
import AppNavigator from './src/navigation/AppNavigator';
import AppStatusBar from './src/components/AppStatusBar';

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

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      <AppStatusBar background={colors.background} />
      <CaseProvider>
        <AppNavigator />
      </CaseProvider>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootApp />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
