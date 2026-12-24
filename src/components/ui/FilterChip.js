import React from 'react';
import { Text } from 'react-native';
import PressScale from './PressScale';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, shadow } from '../../utils/theme';

// `soft` selected look = the soft button (light fill, primary border, dark text); default is solid primary.
export default function FilterChip({
  label,
  selected = false,
  onPress,
  soft = false,
  height = 36,
}) {
  const { colors } = useTheme();

  return (
    <PressScale
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`Filter ${label}`}
      hitSlop={{ top: 5, bottom: 5, left: 2, right: 2 }}
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        height,
        paddingHorizontal: 12,
        borderRadius: radius.sm,
        borderWidth: selected && soft ? 1.5 : 1,
        backgroundColor: selected
          ? soft
            ? colors.primaryLight
            : colors.primary
          : colors.surface,
        borderColor: selected ? colors.primary : colors.border,
        ...(selected && soft ? shadow(colors.primary, 'sm') : null),
      }}
    >
      <Text
        style={{
          ...font(12, selected ? '700' : '600'),
          color: selected
            ? soft
              ? colors.primaryDark
              : colors.textOnPrimary
            : colors.textPrimary,
        }}
      >
        {label}
      </Text>
    </PressScale>
  );
}
