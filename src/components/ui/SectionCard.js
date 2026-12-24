import React from 'react';
import { View, Text } from 'react-native';
import { Plus, Inbox, Pill } from 'lucide-react-native';
import useScreenFocused from '../../hooks/useScreenFocused';
import { DecorLayer, FloatingSet, Bob } from './MedicalDecor';

// Around the empty-state icon (the icon is 44 px, centered): plus left, pill right, small plus lower right.
const EMPTY_DECOR = [
  { icon: Plus, size: 12, place: { left: '32%', top: 22 }, delay: 0 },
  { icon: Pill, size: 14, place: { right: '30%', top: 30 }, delay: 2000 },
  { icon: Plus, size: 10, place: { right: '35%', top: 58 }, delay: 4000 },
];
import { useTheme } from '../../context/ThemeContext';
import PrimaryButton from './PrimaryButton';
import typography, { font } from '../../utils/typography';
import { radius, shadow } from '../../utils/theme';

/**
 * Card with a tinted header (title, subtitle, optional action button),
 * an optional toolbar slot (search / filters) and a body. `actionLoading` shows the loader in
 * the action button while its work runs. `notice` is a slot between the header and the toolbar
 * (a full-width status strip).
 */
export default function SectionCard({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  actionLoading = false,
  actionStyle,
  headerRight,
  notice,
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
            loading={actionLoading}
            onPress={onActionPress}
          />
        ) : null}
        {headerRight}
      </View>

      {notice}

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
  const focused = useScreenFocused();
  return (
    <View className="items-center" style={{ paddingVertical: 24 }}>
      {/* Faint plus signs and a pill float around the icon, which gently bobs. */}
      <DecorLayer>
        <FloatingSet items={EMPTY_DECOR} color={colors.primary} active={focused} />
      </DecorLayer>
      <Bob
        active={focused}
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          marginBottom: 10,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.tint(colors.primary, 0.12),
        }}
      >
        <Icon size={20} color={colors.primary} strokeWidth={2.2} />
      </Bob>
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
