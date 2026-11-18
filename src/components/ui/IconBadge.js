import React, { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { shadow } from '../../utils/theme';
import { toneColors } from '../../utils/toneColors';

/**
 * Round icon badge from the stat cards: radial gradient (a tint of the tone in the center fading to
 * a stronger tint at the edge), tone border and shadow. `tone` is any stat card tone.
 */
export default function IconBadge({
  icon: Icon,
  tone = 'info',
  size = 26,
  iconSize = 14,
}) {
  const { colors } = useTheme();
  const gradientId = `badgeGlow${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { color, border } = toneColors(colors, tone);
  const center = colors.tint(color, 0.16);
  const edge = colors.tint(color, 0.32);
  const half = size / 2;

  return (
    <View
      className="items-center justify-center"
      style={[
        {
          width: size,
          height: size,
          borderRadius: half,
          backgroundColor: center,
        },
        shadow(color, 'sm'),
      ]}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id={gradientId} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={center} stopOpacity="1" />
            <Stop offset="0.45" stopColor={center} stopOpacity="1" />
            <Stop offset="1" stopColor={edge} stopOpacity="1" />
          </RadialGradient>
        </Defs>
        <Circle
          cx={half}
          cy={half}
          r={half - 0.5}
          fill={`url(#${gradientId})`}
          stroke={border}
          strokeWidth="1"
        />
      </Svg>
      {Icon ? <Icon size={iconSize} color={color} strokeWidth={2.6} /> : null}
    </View>
  );
}
