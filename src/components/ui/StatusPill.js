import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';

/**
 * Small status badge. `tone` picks a theme role:
 * 'info' | 'success' | 'warning' | 'error' | 'secondary' | 'neutral'. `compact` is the slim version used in headers.
 */
export default function StatusPill({
  label,
  tone = 'info',
  dot = false,
  bordered = false,
  compact = false,
}) {
  const { colors } = useTheme();

  const tones = {
    info: {
      fg: colors.primaryDark,
      bg: colors.infoSoft,
      border: colors.infoBorder,
    },
    success: {
      fg: colors.closed,
      bg: colors.closedBg,
      border: colors.closedBorder,
    },
    warning: {
      fg: colors.warning,
      bg: colors.warningSoft,
      border: colors.warningBorder,
    },
    error: {
      fg: colors.error,
      bg: colors.errorSoft,
      border: colors.errorBorder,
    },
    secondary: {
      fg: colors.secondary,
      bg: colors.secondarySoft,
      border: colors.secondaryBorder,
    },
    neutral: {
      fg: colors.textSecondary,
      bg: colors.divider,
      border: colors.border,
    },
  };
  const t = tones[tone] || tones.info;

  return (
    <View
      className="flex-row items-center self-start"
      style={{
        paddingHorizontal: 8,
        paddingVertical: compact ? 1 : 3,
        borderRadius: radius.pill,
        backgroundColor: t.bg,
        borderWidth: bordered ? 1 : 0,
        borderColor: t.border,
      }}
    >
      {dot ? (
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            marginRight: 5,
            backgroundColor: t.fg,
          }}
        />
      ) : null}
      <Text style={{ ...font(11, '700'), color: t.fg, letterSpacing: 0.2 }}>
        {label}
      </Text>
    </View>
  );
}
