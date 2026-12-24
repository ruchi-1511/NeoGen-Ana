import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Plus } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';

// Faint medical artwork (plus signs, pills, stethoscope...) used behind headers, the Dashboard banner,
// empty states, the drawer header, Login / Forgot Password and bottom sheets. Every piece is
// decoration only: no touches, hidden from screen readers, animated on the UI thread, and still
// when `active` is false (pass the screen's focus so screens out of sight do not keep animating).

const DRIFT_MS = 3000;
const RISE_MS = 4500;

/** Absolute, clipped, untouchable layer to hold decor pieces. Put it first so content sits on top. */
export function DecorLayer({ children, style }) {
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[
        { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/**
 * An icon drawn faintly (`opacity`, default 14%) that slowly floats 4 px up and tilts 8 degrees,
 * 6 s a cycle. `place` = absolute position ({ left, top } ...); `delay` staggers the pieces.
 */
export function FloatingIcon({
  icon: Icon,
  size = 14,
  color,
  place,
  delay = 0,
  opacity = 0.14,
  active = true,
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (!active) {
      cancelAnimation(t);
      return undefined;
    }
    t.value = withDelay(
      delay % DRIFT_MS,
      withRepeat(
        withTiming(1, { duration: DRIFT_MS, easing: Easing.inOut(Easing.quad) }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(t);
  }, [active, delay, t]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -4 * t.value }, { rotate: `${8 * t.value}deg` }],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', opacity }, place, style]}>
      <Icon size={size} color={color} strokeWidth={2.4} />
    </Animated.View>
  );
}

/**
 * A small plus sign (or `icon`) that rises from the bottom like a bubble, growing a little and
 * fading out, 4.5 s a cycle. `distance` = how far it rises, `peak` = its strongest opacity.
 */
export function RisingIcon({
  icon: Icon = Plus,
  size = 10,
  color,
  place,
  delay = 0,
  distance = 58,
  peak = 0.35,
  active = true,
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (!active) {
      cancelAnimation(t);
      t.value = 0;
      return undefined;
    }
    t.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration: RISE_MS, easing: Easing.out(Easing.quad) }), -1, false),
    );
    return () => cancelAnimation(t);
  }, [active, delay, t]);
  const style = useAnimatedStyle(() => ({
    // Fades in over the first 30 %, then out as it reaches the top.
    opacity: t.value < 0.3 ? (t.value / 0.3) * peak : peak * (1 - (t.value - 0.3) / 0.7),
    transform: [
      { translateY: 18 - (distance + 18) * t.value },
      { scale: 0.6 + 0.4 * t.value },
    ],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', bottom: 0, opacity: 0 }, place, style]}>
      <Icon size={size} color={color} strokeWidth={2.6} />
    </Animated.View>
  );
}

/** Wraps `children` and moves them gently up and down by 4 px (3 s a cycle), e.g. an empty-state icon. */
export function Bob({ children, active = true, style }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (!active) {
      cancelAnimation(t);
      return undefined;
    }
    t.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
    return () => cancelAnimation(t);
  }, [active, t]);
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * t.value }] }));
  return <Animated.View style={[style, bob]}>{children}</Animated.View>;
}

/** Draws a list of `{ icon, size, place, delay, opacity }` as FloatingIcons. */
export function FloatingSet({ items, color, active }) {
  return items.map((item, index) => (
    <FloatingIcon key={index} {...item} color={color} active={active} />
  ));
}

/** Draws a list of `{ size, place, delay, icon }` as RisingIcons. */
export function RisingSet({ items, color, active, distance, peak }) {
  return items.map((item, index) => (
    <RisingIcon
      key={index}
      distance={distance}
      peak={peak}
      {...item}
      color={color}
      active={active}
    />
  ));
}
