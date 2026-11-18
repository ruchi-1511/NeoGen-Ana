import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, Easing, AccessibilityInfo } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { withAlpha } from '../../utils/colors';

// Heart and ECG line share an 80 x 80 box.
const HEART =
  'M40 64C14 47 12 26 25 20C33 17 38 22 40 27C42 22 47 17 55 20C68 26 66 47 40 64Z';
const POINTS = [
  [2, 42],
  [24, 42],
  [28, 37],
  [32, 42],
  [36, 42],
  [40, 48],
  [45, 24],
  [50, 58],
  [54, 42],
  [58, 42],
  [62, 38],
  [66, 42],
  [78, 42],
];
const LINE = POINTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
const BEAT_MS = 1300;
const REVEAL_MS = 1300; // the ECG line is drawn left to right
const HOLD_MS = 990; // stays drawn
const CLEAR_MS = 310; // then fades out and starts again

/**
 * The app's loader: a soft heart that beats (lub-dub) with an ECG line that
 * draws itself across it, holds, and clears. Colors come from the theme; pass
 * `color` for one flat colour (e.g. inside a button). `size` is the width and
 * height in px. With "reduce motion" on it shows a still heart and full line.
 *
 * Every animation here runs on the native (UI) thread, so the loader keeps moving smoothly while
 * the JS thread is busy saving or rendering the next screen. (An earlier version animated the SVG
 * line from JS and froze or jumped during those moments.) The line is always fully drawn; a
 * card-colored curtain slides away to reveal it, which needs only transforms and opacity.
 * With `color` (inside a button, over an unknown background) the line just pulses instead.
 */
export default function HeartbeatLoader({ size = 120, color }) {
  const { colors } = useTheme();
  const beat = useRef(new Animated.Value(1)).current;
  const reveal = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [still, setStill] = useState(false);
  const flat = Boolean(color);

  useEffect(() => {
    let alive = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled())
      .then(reduce => alive && reduce && setStill(true))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (still) {
      beat.setValue(1);
      reveal.setValue(1);
      fade.setValue(1);
      return undefined;
    }
    const step = (to, ms) =>
      Animated.timing(beat, {
        toValue: to,
        duration: ms,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
    const beatLoop = Animated.loop(
      Animated.sequence([
        step(1.12, BEAT_MS * 0.14),
        step(1, BEAT_MS * 0.14),
        step(1.07, BEAT_MS * 0.14),
        step(1, BEAT_MS * 0.14),
        Animated.delay(BEAT_MS * 0.44),
      ]),
    );
    let lineLoop;
    if (flat) {
      // Over a button: the whole line is shown and softly pulses.
      reveal.setValue(1);
      lineLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(fade, { toValue: 0.45, duration: 650, useNativeDriver: true }),
          Animated.timing(fade, { toValue: 1, duration: 650, useNativeDriver: true }),
        ]),
      );
    } else {
      reveal.setValue(0);
      fade.setValue(1);
      lineLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(reveal, {
            toValue: 1,
            duration: REVEAL_MS,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.delay(HOLD_MS),
          Animated.timing(fade, { toValue: 0, duration: CLEAR_MS, useNativeDriver: true }),
          // Back to the start while the line is invisible.
          Animated.parallel([
            Animated.timing(reveal, { toValue: 0, duration: 0, useNativeDriver: true }),
            Animated.timing(fade, { toValue: 1, duration: 0, useNativeDriver: true }),
          ]),
        ]),
      );
    }
    beatLoop.start();
    lineLoop.start();
    return () => {
      beatLoop.stop();
      lineLoop.stop();
    };
  }, [beat, reveal, fade, still, flat]);

  const line = color || colors.primary;
  const heartFill = withAlpha(color || colors.primary, color ? 0.25 : 0.2);
  const stroke = Math.max(3, 160 / size);
  const box = { position: 'absolute', top: 0, left: 0, width: size, height: size };

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
      accessibilityState={{ busy: true }}
      style={{ width: size, height: size, overflow: 'hidden' }}
    >
      <Animated.View style={[box, { opacity: fade }]}>
        <Svg width="100%" height="100%" viewBox="0 0 80 80">
          <Path
            d={LINE}
            fill="none"
            stroke={line}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>
      {flat ? null : (
        <Animated.View
          style={[
            box,
            {
              backgroundColor: colors.surface,
              transform: [
                {
                  translateX: reveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, size],
                  }),
                },
              ],
            },
          ]}
        />
      )}
      <Animated.View style={[box, { transform: [{ scale: beat }] }]}>
        <Svg width="100%" height="100%" viewBox="0 0 80 80">
          <Path d={HEART} fill={heartFill} />
        </Svg>
      </Animated.View>
    </View>
  );
}
