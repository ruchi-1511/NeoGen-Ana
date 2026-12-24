import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import typography, { font } from '../../utils/typography';

/** One tutorial page: illustration, tone badge, title and description. */
export default function TutorialSlide({ item, width, active }) {
  const { colors } = useTheme();
  const SlideIcon = item.icon;
  const isGreen = item.tone === 'success';
  const toneColor = isGreen ? colors.closed : colors[item.tone];
  const toneBg = isGreen ? colors.closedBg : colors.tint(toneColor, 0.12);
  return (
    <View
      style={{
        width,
        paddingHorizontal: 32,
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingVertical: 8,
      }}
    >
      {/* Hero Illustration */}
      <View
        style={{
          width: width - 32,
          height: 260,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {item.renderIllustration(width, active)}
      </View>

      {/* Editorial Features */}
      <View style={{ alignItems: 'center', paddingHorizontal: 4 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: toneBg,
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderRadius: 20,
            marginBottom: 16,
          }}
        >
          <SlideIcon
            size={14}
            color={toneColor}
            strokeWidth={2.6}
            style={{ marginRight: 6 }}
          />
          <Text
            style={{
              ...typography.label,
              color: toneColor,
              letterSpacing: 0.8,
            }}
          >
            {item.badge}
          </Text>
        </View>

        <Text
          style={{
            ...typography.h1,
            color: colors.textPrimary,
            textAlign: 'center',
            marginBottom: 12,
          }}
        >
          {item.title}
        </Text>

        <Text
          style={{
            ...typography.subtitle,
            ...font(15, '400'),
            lineHeight: 22,
            color: colors.textSecondary,
            textAlign: 'center',
            paddingHorizontal: 8,
          }}
        >
          {item.description}
        </Text>
      </View>

      <View style={{ height: 10 }} />
    </View>
  );
}
