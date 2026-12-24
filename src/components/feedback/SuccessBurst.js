import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { Check, Plus } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';

/** How long the success moment plays before the screen moves on. */
export const SUCCESS_BURST_MS = 900;

// Six plus signs fly out from the check (angles in degrees, distance as a share of `size`).
const SPARKS = [-90, -30, 30, 90, 150, 210];

function Spark({ angle, reach, progress, color }) {
  const rad = (angle * Math.PI) / 180;
  const style = useAnimatedStyle(() => ({
    opacity: progress.value < 0.2 ? progress.value * 5 : 1 - (progress.value - 0.2) / 0.8,
    transform: [
      { translateX: Math.cos(rad) * reach * progress.value },
      { translateY: Math.sin(rad) * reach * progress.value },
      { scale: 0.4 + 0.6 * progress.value },
    ],
  }));
  return (
    <Animated.View style={[{ position: 'absolute' }, style]}>
      <Plus size={12} color={color} strokeWidth={2.8} />
    </Animated.View>
  );
}

/**
 * One-time success moment: a green check pops in (0 to 115% to 100%) and six green plus signs burst
 * out and fade (about 0.8 s), with an optional `label` under it. Used by `LoadingOverlay done`.
 */
export default function SuccessBurst({ size = 112, label }) {
  const { colors } = useTheme();
  const pop = useSharedValue(0);
  const burst = useSharedValue(0);
  useEffect(() => {
    pop.value = withSequence(
      withTiming(1.15, { duration: 220, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 120 }),
    );
    burst.value = withDelay(120, withTiming(1, { duration: 650, easing: Easing.out(Easing.quad) }));
  }, [pop, burst]);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const circle = Math.round(size * 0.5);
  return (
    <View className="items-center">
      <View
        className="items-center justify-center"
        style={{ width: size, height: size }}
      >
        {SPARKS.map(angle => (
          <Spark
            key={angle}
            angle={angle}
            reach={size * 0.46}
            progress={burst}
            color={colors.closed}
          />
        ))}
        <Animated.View
          style={[
            {
              width: circle,
              height: circle,
              borderRadius: circle / 2,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.closedBg,
              borderWidth: 1.5,
              borderColor: colors.closedBorder,
            },
            popStyle,
          ]}
        >
          <Check size={Math.round(circle * 0.5)} color={colors.closed} strokeWidth={3} />
        </Animated.View>
      </View>
      {label ? (
        <Text style={{ ...font(13.5, '700'), color: colors.closed, marginTop: 2 }}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}
