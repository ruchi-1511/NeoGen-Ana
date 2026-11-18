import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, shadow, TOUCH_TARGET } from '../../utils/theme';

// One column of the bar: icon over a small label.
function BarAction({
  label,
  icon: Icon,
  color,
  onPress,
  disabled,
  accessibilityLabel,
  weight = 1,
}) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      className="items-center justify-center"
      style={{
        flex: weight,
        minHeight: TOUCH_TARGET,
        paddingHorizontal: 6,
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Icon size={22} color={color} strokeWidth={2.6} />
      <Text
        numberOfLines={1}
        style={[font(13, '600'), { color: colors.textPrimary, marginTop: 2 }]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/**
 * Pinned bottom bar of the procedure screens and Preview: one floating white card with equal
 * columns (icon over a label) and thin dividers. `actions` is
 * `[{ label, icon, color, onPress, disabled, accessibilityLabel, weight }]`; a longer label can
 * ask for a wider column with `weight`.
 */
export default function ActionBar({ actions }) {
  const { colors } = useTheme();
  return (
    <View
      className="flex-row items-center"
      style={{
        marginHorizontal: 16,
        marginTop: 4,
        marginBottom: 12,
        paddingVertical: 8,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.divider,
        backgroundColor: colors.surface,
        ...shadow(colors.primary, 'lg'),
      }}
    >
      {actions.map((action, index) => (
        <React.Fragment key={action.label}>
          {index > 0 ? (
            <View
              style={{ width: 1, height: 36, backgroundColor: colors.divider }}
            />
          ) : null}
          <BarAction {...action} />
        </React.Fragment>
      ))}
    </View>
  );
}
