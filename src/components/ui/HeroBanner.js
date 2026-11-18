import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, shadow } from '../../utils/theme';
import { withAlpha } from '../../utils/colors';

/**
 * Soft-primary banner at the top of Dashboard and Appointment: status `badge`, `title`, `subtitle`,
 * a dashed avatar ring with `icon` and a small `tag` on top of it.
 */
export default function HeroBanner({
  badge,
  title,
  subtitle,
  icon: Icon,
  tag,
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          marginHorizontal: 16,
          marginTop: 16,
          padding: 16,
          borderRadius: radius.xl,
          backgroundColor: colors.primarySoft,
          borderWidth: 1,
          borderColor: colors.primaryBorder,
        },
        shadow(colors.primary, 'md'),
      ]}
    >
      <View
        className="flex-row items-center self-start"
        style={{
          maxWidth: '100%',
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.closedBorder,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: radius.pill,
          marginBottom: 12,
        }}
      >
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            marginRight: 6,
            backgroundColor: colors.closed,
          }}
        />
        <Text
          numberOfLines={1}
          style={{
            ...font(10.5, '700'),
            flexShrink: 1,
            color: colors.closed,
            letterSpacing: 0.3,
          }}
        >
          {badge}
        </Text>
      </View>

      <View className="flex-row items-center justify-between">
        <View className="flex-1" style={{ paddingRight: 12 }}>
          <Text
            numberOfLines={2}
            style={{
              ...font(22, '700'),
              color: colors.textPrimary,
              letterSpacing: -0.3,
            }}
          >
            {title}
          </Text>
          <Text
            style={{
              ...font(12.5, '400'),
              color: colors.textSecondary,
              marginTop: 4,
            }}
          >
            {subtitle}
          </Text>
        </View>

        <View
          className="items-center justify-center"
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            borderWidth: 1,
            borderStyle: 'dashed',
            borderColor: colors.primaryBorder,
            backgroundColor: colors.surface,
          }}
        >
          <View
            className="items-center justify-center"
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.primary,
              borderWidth: 2,
              borderColor: withAlpha(colors.surface, 0.75),
            }}
          >
            <Icon size={20} color={colors.textOnPrimary} strokeWidth={2.6} />
          </View>
          <View
            className="absolute"
            style={{
              top: -8,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.primaryBorder,
              paddingHorizontal: 6,
              borderRadius: radius.sm,
            }}
          >
            <Text style={{ ...font(8.5, '700'), color: colors.primary }}>
              {tag}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
