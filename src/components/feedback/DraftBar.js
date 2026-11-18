import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { History } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';

/**
 * Stays under the step tabs after unsaved entries were put back from the phone ("restored draft") until
 * they are saved or thrown away. `Discard` is for `onDiscard` (the screen asks before it acts).
 */
export default function DraftBar({ onDiscard }) {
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
        borderColor: colors.infoBorder,
        backgroundColor: colors.infoSoft,
      }}
    >
      <History size={16} color={colors.primary} strokeWidth={2.4} />
      <Text
        style={[
          font(12, '600'),
          { flex: 1, marginLeft: 8, marginRight: 12, color: colors.textPrimary },
        ]}
      >
        Unsaved entries were restored on this step.
      </Text>
      <TouchableOpacity
        onPress={onDiscard}
        accessibilityRole="button"
        accessibilityLabel="Discard the restored entries"
        activeOpacity={0.7}
        style={{
          minHeight: 36,
          justifyContent: 'center',
          paddingHorizontal: 14,
          borderRadius: radius.sm,
          borderWidth: 1,
          borderColor: colors.primary,
          backgroundColor: colors.surface,
        }}
      >
        <Text style={[font(12, '700'), { color: colors.primary }]}>Discard</Text>
      </TouchableOpacity>
    </View>
  );
}
