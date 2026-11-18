import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { CircleAlert } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';

/**
 * Stays under the step tabs after a save failed ("Not saved") until a save works. What was typed is still
 * on the screen (and kept on the phone), `Retry` saves it again.
 */
export default function SaveRetryBar({ onRetry }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        marginTop: 8,
        paddingLeft: 12,
        paddingRight: 6,
        minHeight: 44,
        borderRadius: radius.sm,
        borderWidth: 1,
        borderColor: colors.errorBorder,
        backgroundColor: colors.errorSoft,
      }}
    >
      <CircleAlert size={16} color={colors.error} strokeWidth={2.4} />
      <Text
        style={[
          font(12, '600'),
          { flex: 1, marginLeft: 8, marginRight: 12, color: colors.textPrimary },
        ]}
      >
        Not saved yet. Your entries are kept on this phone.
      </Text>
      <TouchableOpacity
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Retry saving"
        activeOpacity={0.7}
        style={{
          minHeight: 36,
          justifyContent: 'center',
          paddingHorizontal: 14,
          borderRadius: radius.sm,
          borderWidth: 1,
          borderColor: colors.error,
          backgroundColor: colors.surface,
        }}
      >
        <Text style={[font(12, '700'), { color: colors.error }]}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
}
