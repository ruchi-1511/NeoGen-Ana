import React from 'react';
import { View, Text } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { toneColors } from '../../utils/toneColors';
import { font } from '../../utils/typography';

/**
 * A "please check this" note under a field: amber, never blocks Next (errors are red and belong to
 * the field's own `error` prop). Renders nothing for an empty message.
 */
export default function InlineWarning({ message, marginBottom = 10 }) {
  const { colors } = useTheme();
  if (!message) return null;
  const tone = toneColors(colors, 'warning');
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom }}
    >
      <TriangleAlert size={14} color={tone.color} strokeWidth={2.4} style={{ marginTop: 1 }} />
      <Text style={[font(12, '600'), { flex: 1, marginLeft: 6, color: tone.color }]}>
        {message}
      </Text>
    </View>
  );
}
