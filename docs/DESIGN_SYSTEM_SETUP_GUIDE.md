# React Native CLI Design Architecture & Setup Guide

A comprehensive, self-contained blueprint for setting up any new React Native CLI project to immediately start designing screens with a modern architecture, NativeWind v4 (Tailwind CSS), dynamic light/dark theming, standardized typography, and reusable core UI components.

> [!NOTE]
> All code snippets and implementations in this guide are written in pure JavaScript (`.js`).

---

## 1. Architecture & Folder Structure Overview

Organize all application code inside a root `src/` directory:

```
src/
├── assets/
│   ├── fonts/                   # TTF/OTF custom font files
│   ├── icons/                   # Local SVG or vector assets
│   └── images/                  # App images & illustrations
├── components/                  # Core reusable design components
│   ├── DecorativeBackground.js
│   ├── GradientView.js
│   ├── ModalDropdown.js
│   ├── PrimaryButton.js
│   ├── ScreenHeader.js
│   └── ThemedInput.js
├── context/                     # Global state contexts
│   └── ThemeContext.js
├── navigation/                  # App navigation flows
│   └── AppNavigator.js
├── screens/                     # UI screens
│   └── HomeScreen.js
└── utils/                       # Design tokens, typography & constants
    ├── colors.js
    ├── Fonts.js
    └── typography.js
```

---

## 2. Dependency Installation

Run the following command to install the necessary UI, styling, navigation, and icon libraries:

```bash
npm install nativewind@^4.1.23 tailwindcss@3.4.17 react-native-reanimated react-native-worklets react-native-safe-area-context react-native-screens react-native-gesture-handler @react-navigation/native @react-navigation/native-stack react-native-svg lucide-react-native react-native-linear-gradient --legacy-peer-deps
```

Dev dependencies (if not already installed in your CLI project):
```bash
npm install -D @babel/core @babel/preset-env
```

> [!IMPORTANT]
> - `react-native-worklets` is a required peer dependency for `react-native-reanimated` v4.
> - If you encounter React 19 peer dependency conflicts during installation on newer React Native versions, include `--legacy-peer-deps`.

---

## 3. NativeWind v4 + Tailwind CSS Configuration

### 3.1 `tailwind.config.js`
Create `tailwind.config.js` in the project root:

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

### 3.2 `global.css`
Create `global.css` in the project root:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 3.3 `babel.config.js`
Configure Babel presets and the Reanimated plugin (Reanimated plugin must always be listed last):

```js
module.exports = {
  presets: [
    ['module:@react-native/babel-preset', { jsxImportSource: 'nativewind' }],
    'nativewind/babel',
  ],
  plugins: [
    'react-native-reanimated/plugin',
  ],
};
```

### 3.4 `metro.config.js`
Wrap the Metro configuration with `withNativeWind`:

```js
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = mergeConfig(getDefaultConfig(__dirname), {
  /* your custom metro configuration */
});

module.exports = withNativeWind(config, { input: './global.css' });
```

---

## 4. Typography & Font Asset Setup

### 4.1 Font Asset Placement & `react-native.config.js`
Place custom font files (e.g. `Inter-Regular.ttf`, `Inter-Bold.ttf`, `Inter-SemiBold.ttf`, `Inter-Medium.ttf`) inside `src/assets/fonts/`.

Create `react-native.config.js` in your project root to link the font assets:

```js
module.exports = {
  project: {
    ios: {},
    android: {},
  },
  assets: ['./src/assets/fonts/'],
};
```

Link assets (CLI):
```bash
npx react-native-asset
```

### 4.2 `src/utils/Fonts.js`
Font family mappings for cross-platform reliability:

```js
export const Fonts = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semiBold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
};

export default Fonts;
```

### 4.3 `src/utils/typography.js`
Standardized typography scale:

```js
import Fonts from './Fonts';

export const typography = {
  h1: {
    fontSize: 28,
    lineHeight: 34,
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
    fontFamily: Fonts.medium,
    fontWeight: '500',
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
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.regular,
    fontWeight: '400',
  },
  tiny: {
    fontSize: 10,
    lineHeight: 14,
    fontFamily: Fonts.medium,
    fontWeight: '500',
  },
};

export default typography;
```

---

## 5. Dynamic Theming Engine (Dark / Light Mode)

### 5.1 `src/utils/colors.js`
Define design tokens for both light and dark themes:

```js
export const lightColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  cardBg: '#FFFFFF',
  cardBorder: '#E2E8F0',
  
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#DBEAFE',
  
  accent: '#7C3AED',
  accentLight: '#EDE9FE',
  
  border: '#CBD5E1',
  divider: '#E2E8F0',
  
  statusSuccess: '#16A34A',
  statusApprovedBg: '#DCFCE7',
  
  statusPending: '#D97706',
  statusPendingBg: '#FEF3C7',
  
  statusCancelled: '#64748B',
  statusCancelledBg: '#F1F5F9',
  
  statusError: '#DC2626',
  statusErrorBg: '#FEE2E2',
};

export const darkColors = {
  background: '#0B0F19',
  surface: '#111827',
  cardBg: '#1E293B',
  cardBorder: '#334155',
  
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  
  primary: '#3B82F6',
  primaryDark: '#2563EB',
  primaryLight: '#1E3A8A',
  
  accent: '#8B5CF6',
  accentLight: '#2E1065',
  
  border: '#475569',
  divider: '#334155',
  
  statusSuccess: '#22C55E',
  statusApprovedBg: '#064E3B',
  
  statusPending: '#F59E0B',
  statusPendingBg: '#78350F',
  
  statusCancelled: '#94A3B8',
  statusCancelledBg: '#1E293B',
  
  statusError: '#EF4444',
  statusErrorBg: '#7F1D1D',
};

export const colors = lightColors;
export default colors;
```

### 5.2 `src/context/ThemeContext.js`
The context provides theme state, toggle actions, and the active token palette:

```js
import React, { createContext, useContext, useState, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { lightColors, darkColors } from '../utils/colors';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(systemColorScheme === 'dark');

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const colors = useMemo(() => {
    return isDarkMode ? darkColors : lightColors;
  }, [isDarkMode]);

  const value = useMemo(() => ({
    isDarkMode,
    toggleTheme,
    colors,
  }), [isDarkMode, colors]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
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
```

---

## 6. App Entry & Global Layout Rules

### 6.1 `App.js`
Sets up providers, disables device font-scaling overrides, and mounts the root navigator:

```js
import React from 'react';
import { Text, TextInput, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';

// Lock font scaling globally to ensure consistent Figma-matched UI
if (Text.defaultProps == null) {
  Text.defaultProps = {};
}
Text.defaultProps.allowFontScaling = false;

if (TextInput.defaultProps == null) {
  TextInput.defaultProps = {};
}
TextInput.defaultProps.allowFontScaling = false;

function RootApp() {
  const { isDarkMode, colors } = useTheme();

  return (
    <>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <AppNavigator />
    </>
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
```

### 6.2 `index.js`
Ensure `global.css` is imported at the top of your app entry point:

```js
import './global.css';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
```

---

## 7. Core Reusable Design Components

### 7.1 `src/components/ScreenHeader.js`
Standard screen header with back navigation, logo/title, and optional right actions:

```js
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import typography from '../utils/typography';

export default function ScreenHeader({
  title,
  showBack = true,
  onBack,
  rightComponent,
}) {
  const navigation = useNavigation();
  const { colors } = useTheme();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View
      className="flex-row items-center justify-between px-4 py-3 border-b"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.divider,
      }}
    >
      <View className="flex-row items-center flex-1">
        {showBack && (
          <TouchableOpacity
            onPress={handleBack}
            className="mr-3 p-1 rounded-full"
            accessibilityLabel="Go back"
            activeOpacity={0.7}
          >
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        )}
        <Text
          style={[
            typography.h3,
            { color: colors.textPrimary },
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
      </View>
      {rightComponent && (
        <View className="flex-row items-center">
          {rightComponent}
        </View>
      )}
    </View>
  );
}
```

### 7.2 `src/components/PrimaryButton.js`
Interactive themed button with variants, loading state, and icons:

```js
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import typography from '../utils/typography';

export default function PrimaryButton({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost'
  size = 'md',        // 'sm' | 'md' | 'lg'
  disabled = false,
  loading = false,
  icon: Icon,
  className = '',
  style,
}) {
  const { colors } = useTheme();

  const sizeClasses = {
    sm: 'py-2 px-3 rounded-lg',
    md: 'py-3.5 px-5 rounded-xl',
    lg: 'py-4 px-6 rounded-2xl',
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          textColor: colors.textPrimary,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: colors.primary,
          textColor: colors.primary,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderWidth: 0,
          textColor: colors.primary,
        };
      case 'primary':
      default:
        return {
          backgroundColor: colors.primary,
          borderWidth: 0,
          textColor: '#FFFFFF',
        };
    }
  };

  const variantStyle = getVariantStyles();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      className={`flex-row items-center justify-center ${sizeClasses[size]} ${className}`}
      style={[
        {
          backgroundColor: variantStyle.backgroundColor,
          borderWidth: variantStyle.borderWidth,
          borderColor: variantStyle.borderColor,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantStyle.textColor} />
      ) : (
        <>
          {Icon && (
            <Icon
              size={18}
              color={variantStyle.textColor}
              style={{ marginRight: 8 }}
            />
          )}
          <Text
            style={[
              typography.bodyBold,
              { color: variantStyle.textColor },
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}
```

### 7.3 `src/components/ThemedInput.js`
Form input with floating label or standard label, error text, and left/right icon slots:

```js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import typography from '../utils/typography';

export default function ThemedInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  onRightIconPress,
  secureTextEntry = false,
  className = '',
  containerStyle,
  ...props
}) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const getBorderColor = () => {
    if (error) return colors.statusError;
    if (isFocused) return colors.primary;
    return colors.border;
  };

  return (
    <View className={`w-full mb-4 ${className}`} style={containerStyle}>
      {label && (
        <Text
          style={[
            typography.caption,
            { color: error ? colors.statusError : colors.textSecondary, marginBottom: 6 },
          ]}
        >
          {label}
        </Text>
      )}
      <View
        className="flex-row items-center px-3.5 py-2.5 rounded-xl border"
        style={{
          backgroundColor: colors.surface,
          borderColor: getBorderColor(),
        }}
      >
        {LeftIcon && (
          <View className="mr-2.5">
            <LeftIcon size={18} color={colors.textMuted} />
          </View>
        )}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="flex-1 py-1"
          style={[
            typography.body,
            { color: colors.textPrimary },
          ]}
          {...props}
        />
        {RightIcon && (
          <TouchableOpacity
            onPress={onRightIconPress}
            disabled={!onRightIconPress}
            className="ml-2.5 p-1"
          >
            <RightIcon size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text
          style={[
            typography.tiny,
            { color: colors.statusError, marginTop: 4, marginLeft: 2 },
          ]}
        >
          {error}
        </Text>
      )}
    </View>
  );
}
```

### 7.4 `src/components/DecorativeBackground.js`
Subtle ambient background gradient blob decorations for modern screens:

```js
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function DecorativeBackground({ children }) {
  const { isDarkMode, colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background ambient blobs */}
      <View
        style={[
          styles.blob,
          styles.topRightBlob,
          {
            backgroundColor: isDarkMode ? 'rgba(59, 130, 246, 0.08)' : 'rgba(37, 99, 235, 0.05)',
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          styles.bottomLeftBlob,
          {
            backgroundColor: isDarkMode ? 'rgba(139, 92, 246, 0.06)' : 'rgba(124, 58, 237, 0.04)',
          },
        ]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  blob: {
    position: 'absolute',
    borderRadius: 9999,
  },
  topRightBlob: {
    width: 280,
    height: 280,
    top: -60,
    right: -80,
  },
  bottomLeftBlob: {
    width: 320,
    height: 320,
    bottom: -80,
    left: -100,
  },
});
```

### 7.5 `src/components/GradientView.js`
Cross-platform linear gradient container component:

```js
import React from 'react';
import LinearGradient from 'react-native-linear-gradient';

export default function GradientView({
  colors = ['#2563EB', '#7C3AED'],
  start = { x: 0, y: 0 },
  end = { x: 1, y: 1 },
  style,
  className = '',
  children,
  ...props
}) {
  return (
    <LinearGradient
      colors={colors}
      start={start}
      end={end}
      style={style}
      className={className}
      {...props}
    >
      {children}
    </LinearGradient>
  );
}
```

### 7.6 `src/components/ModalDropdown.js`
Anchored popover / modal dropdown component:

```js
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TouchableWithoutFeedback,
} from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import typography from '../utils/typography';

export default function ModalDropdown({
  label,
  options = [], // [{ label: 'Option 1', value: '1' }]
  selectedValue,
  onSelect,
  placeholder = 'Select an option',
  className = '',
}) {
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find(opt => opt.value === selectedValue);

  return (
    <View className={`w-full mb-4 ${className}`}>
      {label && (
        <Text
          style={[
            typography.caption,
            { color: colors.textSecondary, marginBottom: 6 },
          ]}
        >
          {label}
        </Text>
      )}

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setIsOpen(true)}
        className="flex-row items-center justify-between px-3.5 py-3 rounded-xl border"
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
        }}
      >
        <Text
          style={[
            typography.body,
            { color: selectedOption ? colors.textPrimary : colors.textMuted },
          ]}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <ChevronDown size={18} color={colors.textMuted} />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
          <View
            className="flex-1 justify-center items-center px-6"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
          >
            <TouchableWithoutFeedback>
              <View
                className="w-full max-h-80 rounded-2xl p-4 shadow-xl border"
                style={{
                  backgroundColor: colors.cardBg,
                  borderColor: colors.cardBorder,
                }}
              >
                {label && (
                  <Text
                    style={[
                      typography.h3,
                      { color: colors.textPrimary, marginBottom: 12 },
                    ]}
                  >
                    {label}
                  </Text>
                )}
                <FlatList
                  data={options}
                  keyExtractor={item => item.value.toString()}
                  renderItem={({ item }) => {
                    const isSelected = item.value === selectedValue;
                    return (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => {
                          onSelect(item.value);
                          setIsOpen(false);
                        }}
                        className="flex-row items-center justify-between py-3 px-2 rounded-lg"
                        style={{
                          backgroundColor: isSelected ? colors.primaryLight : 'transparent',
                        }}
                      >
                        <Text
                          style={[
                            typography.body,
                            {
                              color: isSelected ? colors.primary : colors.textPrimary,
                              fontWeight: isSelected ? '600' : '400',
                            },
                          ]}
                        >
                          {item.label}
                        </Text>
                        {isSelected && <Check size={18} color={colors.primary} />}
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}
```

---

## 8. Design Rules & UI Standards Checklist

### 8.1 How to Combine NativeWind `className` with Dynamic Theme Styles
Always follow this pattern:
- Use **`className`** for layout, spacing, flexbox, border radius, and alignment.
- Use **`style`** for theme-dependent colors (`backgroundColor`, `color`, `borderColor`).

```jsx
// Recommended Pattern:
<View
  className="flex-1 p-4 rounded-2xl border"
  style={{
    backgroundColor: colors.cardBg,
    borderColor: colors.cardBorder,
  }}
>
  <Text
    style={[
      typography.h2,
      { color: colors.textPrimary },
    ]}
  >
    Card Title
  </Text>
</View>
```

### 8.2 Card, Badge & Modal Standards
- **Cards**:
  - `rounded-2xl`
  - Border width `1` with `colors.cardBorder`
  - Background `colors.cardBg`
  - Padding `p-4` or `p-5`
- **Status Badges / Soft Pills**:
  - `px-2.5 py-1 rounded-full flex-row items-center self-start`
  - Approved / Success: `bg: colors.statusApprovedBg`, `text: colors.statusSuccess`
  - Pending: `bg: colors.statusPendingBg`, `text: colors.statusPending`
  - Cancelled: `bg: colors.statusCancelledBg`, `text: colors.statusCancelled`
  - Error: `bg: colors.statusErrorBg`, `text: colors.statusError`

### 8.3 Common Pitfalls and How to Avoid Them
1. **Font Scaling Disruption**:
   Always include `Text.defaultProps.allowFontScaling = false` in your entry file (`App.js`), otherwise system display zoom settings will break tightly aligned designs.
2. **Reanimated Plugin Order**:
   In `babel.config.js`, `'react-native-reanimated/plugin'` **must be the very last item** in the `plugins` array.
3. **Hardcoding Hex Codes**:
   Avoid writing `#FFFFFF` or `#000000` directly in component JSX. Use `colors.surface`, `colors.background`, and `colors.textPrimary` so Dark Mode support works out of the box.
4. **Pure JavaScript Consistency**:
   Keep all project files as `.js`. Avoid mixing `.tsx` files into the source tree.
