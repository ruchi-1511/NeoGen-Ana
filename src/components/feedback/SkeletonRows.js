import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

// Widths of the two lines of each placeholder row, so the rows do not look identical.
const SHAPES = [
  ['62%', '40%'],
  ['78%', '52%'],
  ['55%', '35%'],
  ['70%', '46%'],
];

/**
 * Loading placeholder for a list card: `rows` grey lines that softly fade in and out (native thread),
 * shown instead of a "Loading ..." message until the first load finishes. Screen readers hear `label`.
 */
export default function SkeletonRows({ rows = 3, label = 'Loading' }) {
  const { colors } = useTheme();
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
    return () => cancelAnimation(pulse);
  }, [pulse]);
  const fade = useAnimatedStyle(() => ({ opacity: 1 - 0.55 * pulse.value }));
  const bar = width => ({
    width,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.divider,
  });

  return (
    <Animated.View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={fade}
    >
      {Array.from({ length: rows }, (_, index) => {
        const [first, second] = SHAPES[index % SHAPES.length];
        return (
          <View
            key={index}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 14,
              gap: 8,
              borderBottomWidth: index === rows - 1 ? 0 : 1,
              borderBottomColor: colors.divider,
            }}
          >
            <View style={bar(first)} />
            <View style={bar(second)} />
          </View>
        );
      })}
    </Animated.View>
  );
}
