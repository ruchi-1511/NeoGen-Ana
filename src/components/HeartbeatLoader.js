import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, Easing, AccessibilityInfo } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { withAlpha } from '../utils/colors';

const AnimatedPath = Animated.createAnimatedComponent(Path);

// One ECG beat (flat line, P wave, QRS spike, T wave, flat line) in a 100 x 40 box.
const POINTS = [
  [2, 22],
  [22, 22],
  [27, 17],
  [32, 22],
  [40, 22],
  [44, 27],
  [50, 3],
  [56, 38],
  [61, 22],
  [70, 22],
  [77, 14],
  [85, 22],
  [98, 22],
];
const PATH = POINTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
const LENGTH = POINTS.reduce((sum, p, i) => {
  if (i === 0) return 0;
  const [px, py] = POINTS[i - 1];
  return sum + Math.hypot(p[0] - px, p[1] - py);
}, 0);

const HEAD = LENGTH * 0.28; // bright comet
const TAIL = LENGTH * 0.5; // soft trail behind it

// width in px, stroke in viewBox units (so the line looks about the same weight)
const SIZES = {
  sm: { width: 48, stroke: 5 },
  md: { width: 96, stroke: 3.6 },
  lg: { width: 140, stroke: 3 },
};

/**
 * ECG heartbeat loader: a monitor-style trace with a bright comet running along it.
 * Colors come from the theme; with "reduce motion" on it shows a still trace.
 */
export default function HeartbeatLoader({ size = 'md', color }) {
  const { colors } = useTheme();
  const { width, stroke } = SIZES[size] || SIZES.md;
  const line = color || colors.primary;
  const progress = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(false);

  useEffect(() => {
    let alive = true;
    let loop;
    const start = () => {
      loop = Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: false, // SVG props cannot use the native driver
        }),
      );
      loop.start();
    };
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled())
      .then(reduce => {
        if (!alive) return;
        if (reduce) {
          setStill(true);
        } else {
          start();
        }
      })
      .catch(() => alive && start());
    return () => {
      alive = false;
      if (loop) loop.stop();
    };
  }, [progress]);

  // The dash window starts before the line and leaves after its end.
  const headOffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [HEAD, -LENGTH],
  });
  const tailOffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [TAIL, -LENGTH + TAIL - HEAD],
  });

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
      accessibilityState={{ busy: true }}
      style={{ width, height: width * 0.4 }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 40">
        <Path
          d={PATH}
          fill="none"
          stroke={colors.primaryBorder}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {still ? (
          <Path
            d={PATH}
            fill="none"
            stroke={line}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <>
            <AnimatedPath
              d={PATH}
              fill="none"
              stroke={withAlpha(line, 0.3)}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={[TAIL, LENGTH + TAIL]}
              strokeDashoffset={tailOffset}
            />
            <AnimatedPath
              d={PATH}
              fill="none"
              stroke={line}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={[HEAD, LENGTH + HEAD]}
              strokeDashoffset={headOffset}
            />
          </>
        )}
      </Svg>
    </View>
  );
}
