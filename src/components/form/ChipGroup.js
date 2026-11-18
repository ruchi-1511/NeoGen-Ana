import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Check, Plus } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import { toneColors, TONE_CYCLE } from '../../utils/toneColors';
import { severityTone } from '../../utils/severity';

/**
 * Wrapping multi-select chips. `selected` is an array of option strings.
 * `severity` is 'good' | 'warn' | 'bad' for every chip, or a rule map (utils/severity.js) per option;
 * a selected chip with a severity is green / amber / red instead of its cycle tone.
 */
export default function ChipGroup({ options, selected, onToggle, severity }) {
  const { colors } = useTheme();

  return (
    <View className="flex-row flex-wrap" style={{ gap: 8 }}>
      {options.map((option, index) => {
        const isOn = selected.includes(option);
        const sevName =
          typeof severity === 'string'
            ? severityTone({ [option]: severity }, option)
            : severityTone(severity, option);
        const tone = toneColors(
          colors,
          sevName || TONE_CYCLE[index % TONE_CYCLE.length],
        );
        const Icon = isOn ? Check : Plus;
        return (
          <TouchableOpacity
            key={option}
            onPress={() => onToggle(option)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={option}
            accessibilityState={{ selected: isOn }}
            hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
            className="flex-row items-center"
            style={{
              height: 36,
              paddingLeft: 10,
              paddingRight: 12,
              borderRadius: radius.pill,
              borderWidth: 1,
              borderColor: isOn ? tone.border : colors.border,
              backgroundColor: isOn ? tone.bg : colors.surface,
            }}
          >
            <Icon
              size={14}
              color={isOn ? tone.color : colors.textMuted}
              strokeWidth={2.6}
              style={{ marginRight: 6 }}
            />
            <Text
              style={{
                ...font(12.5, isOn ? '700' : '600'),
                color: isOn ? tone.color : colors.textPrimary,
              }}
            >
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
