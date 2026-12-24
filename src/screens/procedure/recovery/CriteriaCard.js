import React, { useContext } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import { toneColors } from '../../../utils/toneColors';
import { SCORE_TONE } from './criteria';
import { ReadOnlyContext, FADED } from '../../../components/form/ReadOnlyContext';

export default function CriteriaCard({ index, criterion, value, onChange }) {
  const { colors } = useTheme();
  const readOnly = useContext(ReadOnlyContext);

  return (
    <View
      style={{
        marginBottom: 12,
        padding: 12,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      <View className="flex-row items-center" style={{ marginBottom: 10 }}>
        <View
          className="items-center justify-center"
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            marginRight: 8,
            backgroundColor: colors.primarySoft,
          }}
        >
          <Text style={{ ...font(12, '700'), color: colors.primaryDark }}>
            {index + 1}
          </Text>
        </View>
        <Text style={{ ...font(14, '700'), color: colors.textPrimary }}>
          {criterion.title}
        </Text>
      </View>

      {criterion.options.map(option => {
        // A record may hold the number 2 where the option is "2".
        const selected = value != null && String(value) === option.val;
        const tone = toneColors(colors, SCORE_TONE[option.val]);
        return (
          <TouchableOpacity
            key={option.val}
            onPress={() => onChange(option.val)}
            activeOpacity={0.7}
            accessibilityRole="radio"
            accessibilityLabel={`${option.text}, score ${option.val}`}
            accessibilityState={{ selected }}
            className="flex-row items-center"
            style={{
              opacity: readOnly && !selected ? FADED : 1,
              minHeight: 44,
              marginTop: 6,
              paddingVertical: 8,
              paddingHorizontal: 10,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: selected ? tone.color : colors.border,
              backgroundColor: selected ? tone.bg : colors.surface,
            }}
          >
            <View
              className="items-center justify-center"
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                marginRight: 10,
                borderWidth: 1,
                borderColor: tone.border,
                backgroundColor: selected ? colors.surface : tone.bg,
              }}
            >
              <Text style={{ ...font(13, '700'), color: tone.color }}>
                {option.val}
              </Text>
            </View>
            <View className="flex-1">
              <Text
                style={{
                  ...font(13, selected ? '700' : '600'),
                  color: selected ? tone.color : colors.textPrimary,
                }}
              >
                {option.text}
              </Text>
              {option.note ? (
                <Text
                  style={{
                    ...font(12, '400'),
                    color: colors.textSecondary,
                    marginTop: 1,
                  }}
                >
                  {option.note}
                </Text>
              ) : null}
            </View>
            {selected ? (
              <Check size={16} color={tone.color} strokeWidth={2.6} />
            ) : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
