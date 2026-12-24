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

/**
 * A small dot with a soft ring that spreads out and fades, again and again (native thread).
 * Used for "something needs attention" (the Dashboard sync button). `style` places it (absolute position).
 */
export default function PulseDot({ color, borderColor, size = 7, style }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }),
      -1,
      false,
    );
    return () => cancelAnimation(progress);
  }, [progress]);
  const ring = useAnimatedStyle(() => ({
    opacity: 0.8 * (1 - progress.value),
    transform: [{ scale: 1 + 1.6 * progress.value }],
  }));
  const box = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View pointerEvents="none" style={[box, style]}>
      <Animated.View
        style={[
          box,
          { position: 'absolute', borderWidth: 1.5, borderColor: color },
          ring,
        ]}
      />
      <View
        style={[box, { backgroundColor: color, borderWidth: 1.2, borderColor }]}
      />
    </View>
  );
}
