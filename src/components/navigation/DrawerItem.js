import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ChevronDown, ChevronRight } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';

/** Top-level row (Dashboard, Appointment...). */
export function DrawerRow({ label, icon: Icon, active, onPress, style }) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      className="flex-row items-center"
      style={[
        {
          marginHorizontal: 12,
          marginBottom: 2,
          paddingVertical: 10,
          paddingHorizontal: 10,
          borderRadius: radius.sm,
          backgroundColor: active ? colors.primarySoft : 'transparent',
          borderWidth: 1,
          borderColor: active ? colors.primaryBorder : 'transparent',
        },
        style,
      ]}
    >
      <Icon
        size={18}
        color={active ? colors.primaryDark : colors.textSecondary}
        strokeWidth={2.2}
        style={{ marginRight: 12 }}
      />
      <Text
        style={{
          ...font(13.5, active ? '700' : '600'),
          color: active ? colors.primaryDark : colors.textPrimary,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/**
 * Collapsible header. `level` 1 = main group (Procedure, Team),
 * level 2 = nested group (Pre-Operative Procedure).
 */
export function DrawerGroupHeader({
  label,
  icon: Icon,
  open,
  onPress,
  level = 1,
  active = false,
}) {
  const { colors } = useTheme();
  const nested = level === 2;
  const highlighted = active && !open;
  const tone = open || highlighted ? colors.primaryDark : colors.textSecondary;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      className="flex-row items-center justify-between"
      style={[
        nested
          ? { paddingVertical: 10, paddingLeft: 37, paddingRight: 23 }
          : { paddingVertical: 11, paddingHorizontal: 23 },
        highlighted
          ? {
              marginHorizontal: 12,
              paddingHorizontal: nested ? 24 : 10,
              paddingLeft: nested ? 24 : 10,
              paddingRight: 10,
              borderRadius: radius.sm,
              backgroundColor: colors.primarySoft,
              borderWidth: 1,
              borderColor: colors.primaryBorder,
            }
          : null,
      ]}
    >
      <View className="flex-row items-center flex-1">
        <Icon
          size={nested ? 15 : 18}
          color={tone}
          strokeWidth={2.2}
          style={{ marginRight: nested ? 10 : 12 }}
        />
        <Text
          style={{
            ...font(nested ? 12.5 : 13.5, open || highlighted ? '700' : '600'),
            color:
              open || highlighted ? colors.primaryDark : colors.textPrimary,
          }}
        >
          {label}
        </Text>
      </View>
      {open ? (
        <ChevronDown
          size={nested ? 13 : 15}
          color={colors.primaryDark}
          strokeWidth={2.4}
        />
      ) : (
        <ChevronRight
          size={nested ? 13 : 15}
          color={colors.textMuted}
          strokeWidth={2.2}
        />
      )}
    </TouchableOpacity>
  );
}

/**
 * Child item. `variant` 'list' = full-width row with left bar,
 * 'compact' = small rounded row inside the Pre-Operative group.
 */
export function DrawerSubItem({
  label,
  icon: Icon,
  active,
  onPress,
  variant = 'list',
  iconSize,
}) {
  const { colors } = useTheme();
  const compact = variant === 'compact';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      className="flex-row items-center"
      style={
        compact
          ? {
              paddingVertical: 7,
              paddingHorizontal: 8,
              borderRadius: 6,
              backgroundColor: active ? colors.primarySoft : 'transparent',
              marginBottom: 2,
            }
          : {
              marginLeft: 25,
              marginRight: 12,
              marginBottom: 2,
              paddingVertical: 9,
              paddingHorizontal: 10,
              borderRadius: radius.sm,
              backgroundColor: active ? colors.primarySoft : 'transparent',
              borderWidth: 1,
              borderColor: active ? colors.primaryBorder : 'transparent',
            }
      }
    >
      <Icon
        size={iconSize || (compact ? 13 : 14)}
        color={active ? colors.primaryDark : colors.textSecondary}
        strokeWidth={2.2}
        style={{ marginRight: compact ? 8 : 10 }}
      />
      <Text
        style={{
          ...font(compact ? 12 : 12.5, active ? '700' : '500'),
          color: active
            ? colors.primaryDark
            : compact
            ? colors.textSecondary
            : colors.textPrimary,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}
