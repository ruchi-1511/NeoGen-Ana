import React from 'react';
import { TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

/**
 * A TouchableOpacity that shrinks a little while pressed (to `scaleTo`, 96% by default) and springs
 * back on release, on the native thread. Same props as TouchableOpacity; use `style`, not
 * `className` (layout classes are not passed through the animated wrapper).
 */
export default function PressScale({
  style,
  onPressIn,
  onPressOut,
  scaleTo = 0.96,
  disabled,
  ...rest
}) {
  const scale = useSharedValue(1);
  const pressed = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedTouchable
      {...rest}
      disabled={disabled}
      style={[style, pressed]}
      onPressIn={event => {
        if (!disabled) scale.value = withTiming(scaleTo, { duration: 90 });
        if (onPressIn) onPressIn(event);
      }}
      onPressOut={event => {
        scale.value = withTiming(1, { duration: 140 });
        if (onPressOut) onPressOut(event);
      }}
    />
  );
}
