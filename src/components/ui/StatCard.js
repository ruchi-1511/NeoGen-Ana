import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, shadow } from '../../utils/theme';
import IconBadge from './IconBadge';

/**
 * Compact metric tile. `tone` picks a theme role:
 * 'warning' | 'info' | 'success' | 'secondary' | 'error' | 'closed'
 */
export default function StatCard({
  value,
  label,
  icon: Icon,
  tone: toneProp = 'info',
  valueSize = 16,
}) {
  const { colors } = useTheme();
  const tone = toneProp === 'success' ? 'closed' : toneProp;
  const accent = colors[tone] || colors.info;

  // 'closed' has its own fill and text colors from the theme.
  const isClosed = tone === 'closed';
  const cardBg = isClosed ? colors.closedBg : colors.tint(accent, 0.07);
  const cardBorder = isClosed ? colors.closedBorder : colors.tint(accent, 0.45);
  const textColor = colors.textPrimary;
  const labelColor = colors.textSecondary;

  return (
    <View
      className="flex-1"
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[
        {
          paddingVertical: 8,
          paddingHorizontal: 8,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: cardBorder,
          backgroundColor: colors.surface,
        },
        shadow(isClosed ? colors.closed : accent, 'sm'),
      ]}
    >
      {/* Tint layer over a solid surface base, so translucent theme colors fill evenly. */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: radius.md - 1,
          backgroundColor: cardBg,
        }}
      />
      <View
        className="flex-row items-center justify-between"
        style={{ marginBottom: 4 }}
      >
        <Text
          numberOfLines={1}
          style={{
            ...font(valueSize, '700'),
            color: textColor,
            letterSpacing: -0.2,
          }}
        >
          {value}
        </Text>
        <IconBadge icon={Icon} tone={tone} />
      </View>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ ...font(12, '700'), color: labelColor }}
      >
        {label}
      </Text>
    </View>
  );
}
