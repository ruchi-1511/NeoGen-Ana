import React from 'react';
import { Text } from 'react-native';
import PressScale from './PressScale';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, TOUCH_TARGET } from '../../utils/theme';
import { toneColors } from '../../utils/toneColors';

const SIZES = {
  sm: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    text: font(12.5, '700'),
    icon: 14,
  },
  md: {
    minHeight: TOUCH_TARGET,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    text: font(14, '700'),
    icon: 16,
  },
};

/**
 * Action button for colorful (tone) cards: white fill with the card's tone for border, icon and text,
 * so it matches the card instead of using the blue primary button.
 */
export default function ToneButton({
  title,
  onPress,
  tone = 'info',
  size = 'md',
  icon: Icon,
  accessibilityLabel,
  style,
}) {
  const { colors } = useTheme();
  const toneStyle = toneColors(colors, tone);
  const sizeStyle = SIZES[size] || SIZES.md;

  return (
    <PressScale
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: sizeStyle.minHeight,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          borderRadius: sizeStyle.borderRadius,
          borderWidth: 1,
          borderColor: toneStyle.color,
          backgroundColor: colors.surface,
        },
        style,
      ]}
    >
      {Icon ? (
        <Icon
          size={sizeStyle.icon}
          color={toneStyle.color}
          strokeWidth={2.6}
          style={{ marginRight: 6 }}
        />
      ) : null}
      <Text style={{ ...sizeStyle.text, color: toneStyle.color }}>{title}</Text>
    </PressScale>
  );
}
