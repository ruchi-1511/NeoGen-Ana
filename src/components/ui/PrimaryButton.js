import React from 'react';
import { Text } from 'react-native';
import PressScale from './PressScale';
import { useTheme } from '../../context/ThemeContext';
import HeartbeatLoader from '../feedback/HeartbeatLoader';
import typography, { font } from '../../utils/typography';
import { radius, shadow, TOUCH_TARGET } from '../../utils/theme';

const SIZES = {
  sm: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    text: { ...font(12.5, '700') },
    icon: 14,
  },
  md: {
    minHeight: TOUCH_TARGET,
    paddingHorizontal: 20,
    borderRadius: radius.md,
    text: typography.bodyBold,
    icon: 18,
  },
  lg: {
    minHeight: 52,
    paddingHorizontal: 24,
    borderRadius: radius.lg,
    text: typography.button,
    icon: 18,
  },
};

export default function PrimaryButton({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'soft' | 'secondary' | 'outline' | 'ghost'
  size = 'md', // 'sm' | 'md' | 'lg'
  disabled = false,
  loading = false,
  icon: Icon,
  iconPosition = 'left', // 'left' | 'right'
  accessibilityLabel,
  style,
}) {
  const { colors } = useTheme();
  const sizeStyle = SIZES[size] || SIZES.md;

  const variants = {
    primary: {
      backgroundColor: colors.primary,
      borderWidth: 0,
      borderColor: 'transparent',
      textColor: colors.textOnPrimary,
    },
    soft: {
      backgroundColor: colors.primaryLight,
      borderWidth: 1.5,
      borderColor: colors.primary,
      textColor: colors.primaryDark,
      ...shadow(colors.primary, 'sm'),
    },
    secondary: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      textColor: colors.textPrimary,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: colors.primary,
      textColor: colors.primary,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderWidth: 0,
      borderColor: 'transparent',
      textColor: colors.primaryDark,
    },
  };

  const { textColor, ...variantStyle } = variants[variant] || variants.primary;
  const iconEl = Icon ? (
    <Icon size={sizeStyle.icon} color={textColor} strokeWidth={2.4} />
  ) : null;

  return (
    <PressScale
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: sizeStyle.minHeight,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          borderRadius: sizeStyle.borderRadius,
          opacity: disabled ? 0.5 : 1,
        },
        variantStyle,
        style,
      ]}
    >
      {loading ? (
        <HeartbeatLoader size={36} color={textColor} />
      ) : (
        <>
          {iconPosition === 'left' && iconEl ? (
            <>{React.cloneElement(iconEl, { style: { marginRight: 8 } })}</>
          ) : null}
          <Text
            numberOfLines={1}
            style={[sizeStyle.text, { color: textColor }]}
          >
            {title}
          </Text>
          {iconPosition === 'right' && iconEl ? (
            <>{React.cloneElement(iconEl, { style: { marginLeft: 8 } })}</>
          ) : null}
        </>
      )}
    </PressScale>
  );
}
