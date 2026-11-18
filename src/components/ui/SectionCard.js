import React from 'react';
import { View, Text } from 'react-native';
import { Plus, Inbox } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import PrimaryButton from './PrimaryButton';
import typography, { font } from '../../utils/typography';
import { radius, shadow } from '../../utils/theme';

/**
 * Card with a tinted header (title, subtitle, optional action button),
 * an optional toolbar slot (search / filters) and a body.
 */
export default function SectionCard({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  actionStyle,
  headerRight,
  flat = false,
  toolbar,
  children,
  style,
}) {
  const { colors } = useTheme();

  // `flat` = same header/toolbar look without the card frame (full width, no border or shadow).
  const frame = flat
    ? { marginTop: 16, backgroundColor: colors.surface }
    : [
        {
          marginHorizontal: 16,
          marginTop: 16,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          overflow: 'hidden',
        },
        shadow(colors.shadow, 'md'),
      ];

  return (
    <View style={[frame, style]}>
      <View
        className="flex-row items-center justify-between"
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: colors.surfaceAlt,
          borderBottomWidth: 1,
          borderBottomColor: colors.divider,
        }}
      >
        <View className="flex-1" style={{ paddingRight: 8 }}>
          <Text
            style={{
              ...font(16, '700'),
              color: colors.textPrimary,
              letterSpacing: -0.2,
            }}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={{
                ...font(12.5, '400'),
                color: colors.textSecondary,
                marginTop: 2,
              }}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        {actionLabel ? (
          <PrimaryButton
            title={actionLabel}
            icon={Plus}
            variant="soft"
            size="sm"
            style={[
              { width: 'auto', alignSelf: 'center', flexShrink: 0 },
              actionStyle,
            ]}
            onPress={onActionPress}
          />
        ) : null}
        {headerRight}
      </View>

      {toolbar ? (
        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 8,
            backgroundColor: colors.surfaceAlt,
            borderBottomWidth: 1,
            borderBottomColor: colors.divider,
          }}
        >
          {toolbar}
        </View>
      ) : null}

      {children}
    </View>
  );
}

/** Empty list message: soft round icon (default inbox, or pass any lucide icon) over the text. */
export function EmptyState({ message, icon: Icon = Inbox }) {
  const { colors } = useTheme();
  return (
    <View className="items-center" style={{ paddingVertical: 24 }}>
      <View
        className="items-center justify-center"
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          marginBottom: 10,
          backgroundColor: colors.tint(colors.primary, 0.12),
        }}
      >
        <Icon size={20} color={colors.primary} strokeWidth={2.2} />
      </View>
      <Text
        style={[
          typography.body,
          { color: colors.textSecondary, textAlign: 'center' },
        ]}
      >
        {message}
      </Text>
    </View>
  );
}
