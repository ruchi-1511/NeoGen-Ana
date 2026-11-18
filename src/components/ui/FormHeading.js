import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';

/** Plain group heading for flat forms: title with the primary/accent bar and an optional note. */
export default function FormHeading({ title, note }) {
  const { colors } = useTheme();

  return (
    <View style={{ marginTop: 4, marginBottom: 10 }}>
      <View className="flex-row items-center justify-between">
        <Text
          style={{
            ...font(16, '700'),
            color: colors.textPrimary,
            letterSpacing: -0.2,
          }}
        >
          {title}
        </Text>
        {note ? (
          <Text style={{ ...font(12, '600'), color: colors.textSecondary }}>
            {note}
          </Text>
        ) : null}
      </View>
      <View className="flex-row items-center" style={{ marginTop: 6 }}>
        <View
          style={{
            width: 32,
            height: 4,
            borderRadius: 2,
            marginRight: 4,
            backgroundColor: colors.primary,
          }}
        />
        <View
          style={{
            width: 14,
            height: 4,
            borderRadius: 2,
            backgroundColor: colors.accent,
          }}
        />
      </View>
    </View>
  );
}
