import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, shadow } from '../../utils/theme';
import { withAlpha } from '../../utils/colors';

/**
 * Hero banner for form screens (Create / Update User...). Same look as the
 * Dashboard and Appointment banners: soft primary fill, green badge, dashed
 * avatar ring with an icon or initials.
 */
export default function FormHero({
  icon: Icon,
  initials,
  title,
  subtitle,
  badge,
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
      {badge ? (
        <View
          className="flex-row items-center self-start"
          style={{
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
            style={{
              ...font(10.5, '700'),
              color: colors.closed,
              letterSpacing: 0.3,
            }}
          >
            {badge}
          </Text>
        </View>
      ) : null}

      <View className="flex-row items-center justify-between">
        <View className="flex-1" style={{ paddingRight: 12 }}>
          <Text
            numberOfLines={1}
            style={{
              ...font(22, '700'),
              color: colors.textPrimary,
              letterSpacing: -0.3,
            }}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={2}
              style={{
                ...font(12.5, '400'),
                color: colors.textSecondary,
                marginTop: 4,
              }}
            >
              {subtitle}
            </Text>
          ) : null}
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
            {initials ? (
              <Text style={{ ...font(16, '700'), color: colors.textOnPrimary }}>
                {initials}
              </Text>
            ) : Icon ? (
              <Icon size={20} color={colors.textOnPrimary} strokeWidth={2.6} />
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}
