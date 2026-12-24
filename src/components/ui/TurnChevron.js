import React, { useEffect } from 'react';
import { ChevronDown } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

/** A down chevron that turns to point up when `open` (0.22 s), for collapsible sections. */
export default function TurnChevron({ open, size = 14, color, strokeWidth = 2.6 }) {
  const turn = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    turn.value = withTiming(open ? 1 : 0, { duration: 220 });
  }, [open, turn]);
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.value * 180}deg` }],
  }));
  return (
    <Animated.View style={style}>
      <ChevronDown size={size} color={color} strokeWidth={strokeWidth} />
    </Animated.View>
  );
}
