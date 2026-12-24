import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { View, Animated, Easing, AccessibilityInfo } from 'react-native';
import Svg, { Defs, RadialGradient, Stop } from 'react-native-svg';

// Soft "clay 3D" artwork for the Tutorial (approved style). Every piece is its own
// layer: it floats up into place when its slide becomes active, then may bob or
// run a small loop (beat, spin, drip). Only transforms and opacity are animated,
// all on the native driver. Fixed artwork colours (illustrations are exempt).

export const VB_W = 320;
export const VB_H = 240;

const SceneCtx = createContext({ k: 1, run: 0, still: false, active: false });

/** Mixes a hex colour toward white (f > 0) or black (f < 0). */
export function mix(hex, f) {
  const t = f < 0 ? 0 : 255;
  const p = Math.abs(f);
  return (
    '#' +
    [1, 3, 5]
      .map(i => parseInt(hex.slice(i, i + 2), 16))
      .map(v => Math.round((t - v) * p + v).toString(16).padStart(2, '0'))
      .join('')
  );
}

/** Fill reference for the clay gradient of a colour (declare it in `paint`). */
export const u = hex => `url(#c${hex.slice(1)})`;

function Grads({ paint }) {
  return (
    <Defs>
      {paint.map(hex => (
        <RadialGradient key={hex} id={`c${hex.slice(1)}`} cx="32%" cy="28%" r="80%">
          <Stop offset="0" stopColor={mix(hex, 0.55)} />
          <Stop offset="0.55" stopColor={hex} />
          <Stop offset="1" stopColor={mix(hex, -0.22)} />
        </RadialGradient>
      ))}
    </Defs>
  );
}

function useReduceMotion() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    let alive = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then(r => alive && r && setStill(true))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return still;
}

/**
 * Frame of one clay scene. `width` sets the size (height is 3/4 of it);
 * `active` (the slide is showing) plays the build, and it replays each time
 * the slide comes back.
 */
export function ClayScene({ width, active, children }) {
  const still = useReduceMotion();
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (active) setRun(r => r + 1);
  }, [active]);
  const k = width / VB_W;
  return (
    <SceneCtx.Provider value={{ k, run, still, active }}>
      <View style={{ width, height: width * (VB_H / VB_W) }}>{children}</View>
    </SceneCtx.Provider>
  );
}

export const useScene = () => useContext(SceneCtx);

const ABS = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
const POP = Easing.bezier(0.34, 1.5, 0.64, 1);

/** 0 -> 1 once per activation of the slide, after `at` seconds (1 with reduce motion). */
function useEnter(at, enabled, ms = 700, easing = POP) {
  const { run, still, active } = useScene();
  const v = useRef(new Animated.Value(enabled ? 0 : 1)).current;
  useEffect(() => {
    if (!enabled || still) {
      v.setValue(1);
      return undefined;
    }
    if (!active) {
      const id = setTimeout(() => v.setValue(0), 600); // after it slides away
      return () => clearTimeout(id);
    }
    v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration: ms, delay: at * 1000, easing, useNativeDriver: true });
    a.start();
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, active, still, enabled]);
  return v;
}

/** A value that runs `make(value)` as a loop while the slide is active. */
function useLoop(make, enabled) {
  const { active, still } = useScene();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled || !active || still) {
      v.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(make(v));
    loop.start();
    return () => loop.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, active, still]);
  return v;
}

const timing = (v, to, ms, easing = Easing.inOut(Easing.quad)) =>
  Animated.timing(v, { toValue: to, duration: ms, easing, useNativeDriver: true });

const FX = {
  beat: v =>
    Animated.sequence([
      timing(v, 1, 160),
      timing(v, 0, 160),
      timing(v, 0.5, 140),
      timing(v, 0, 140),
      Animated.delay(500),
    ]),
  spin: v => timing(v, 1, 2600, Easing.linear),
  drip: v => Animated.sequence([timing(v, 1, 1500, Easing.in(Easing.quad)), timing(v, 0, 0)]),
  ring: v => Animated.sequence([timing(v, 1, 1800, Easing.out(Easing.quad)), timing(v, 0, 0)]),
  float: v => Animated.sequence([timing(v, 1, 1600), timing(v, 0, 1600)]),
  floatSlow: v => Animated.sequence([timing(v, 1, 1900), timing(v, 0, 1900)]),
};

function fxStyle(fx, v, k) {
  switch (fx) {
    case 'beat':
      return { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }] };
    case 'spin':
      return { transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] };
    case 'drip':
      return {
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 16 * k] }) }],
      };
    case 'ring':
      return {
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.5] }) }],
      };
    default:
      return null;
  }
}

/**
 * One clay layer. `at` = entrance delay (s), `origin` = [x, y] in the 320 x 240
 * box (centre for the pop and for `fx`), `float` = 'a' | 'b' gentle bob,
 * `fx` = 'beat' | 'spin' | 'drip' | 'ring', `paint` = colours used through u().
 * `show` = a function of the scene timeline (0..1) for timed pieces instead of
 * the entrance (see OfflineClay).
 */
export function Piece({ at = 0, origin = [160, 120], float, fx, paint = [], show, children }) {
  const { k } = useScene();
  const enter = useEnter(at, !show);

  const bob = useLoop(float === 'b' ? FX.floatSlow : FX.float, !!float);
  const loop = useLoop(FX[fx] || FX.float, !!fx);

  const o = { transformOrigin: `${origin[0] * k}px ${origin[1] * k}px` };
  const entrance = show
    ? show
    : {
        opacity: enter.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
        transform: [
          { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [26 * k, 0] }) },
          { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) },
        ],
      };
  const bobStyle = float
    ? { transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -6 * k] }) }] }
    : null;

  return (
    <Animated.View pointerEvents="none" style={[ABS, o, entrance]}>
      <Animated.View style={[ABS, bobStyle]}>
        <Animated.View style={[ABS, o, fx ? fxStyle(fx, loop, k) : null]}>
          <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`}>
            {paint.length ? <Grads paint={paint} /> : null}
            {children}
          </Svg>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

/**
 * A window onto part of the scene (`rect` = [x, y, w, h] in box units) whose
 * content either scrolls sideways forever (`scroll` = period, e.g. an ECG trace)
 * or is wiped in from the left once (`reveal`, e.g. a signature). Children use
 * the scene's own coordinates.
 */
export function Window({ rect, scroll, reveal, at = 0, paint = [], children }) {
  const { k } = useScene();
  const [x, y, w, h] = rect;
  const wipe = useEnter(at, !!reveal, 1100, Easing.inOut(Easing.quad));
  const fadeIn = useEnter(at, !reveal);
  const move = useLoop(v => timing(v, 1, 2000, Easing.linear), !!scroll);

  const outer = reveal
    ? { transform: [{ translateX: wipe.interpolate({ inputRange: [0, 1], outputRange: [-w * k, 0] }) }] }
    : { opacity: fadeIn.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }) };
  const inner = reveal
    ? { transform: [{ translateX: wipe.interpolate({ inputRange: [0, 1], outputRange: [w * k, 0] }) }] }
    : scroll
    ? { transform: [{ translateX: move.interpolate({ inputRange: [0, 1], outputRange: [0, -scroll * k] }) }] }
    : null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: x * k, top: y * k, width: w * k, height: h * k, overflow: 'hidden' }, outer]}
    >
      <Animated.View style={inner}>
        <View style={{ position: 'absolute', left: -x * k, top: -y * k, width: VB_W * k, height: VB_H * k }}>
          <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`}>
            {paint.length ? <Grads paint={paint} /> : null}
            {children}
          </Svg>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

/**
 * Timeline of a scene: a value that runs 0 -> 1 over `ms` again and again while
 * the slide is active (1 with reduce motion, so timed pieces show their end).
 */
export function useTimeline(ms) {
  const { active, still } = useScene();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) {
      t.setValue(1);
      return undefined;
    }
    if (!active) {
      t.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([timing(t, 1, ms, Easing.linear), timing(t, 0, 0)]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, still, ms, t]);
  return t;
}

/** Visible from a to b of the timeline (pops in, and out again unless b is left out). */
export function between(t, a, b) {
  const inputRange = b == null ? [0, a, a + 0.05, 1] : [0, a, a + 0.05, b, b + 0.05, 1];
  const outputRange = b == null ? [0, 0, 1, 1] : [0, 0, 1, 1, 0, 0];
  const v = t.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  return { opacity: v, transform: [{ scale: v }] };
}

/** Travels by (dx, dy) box units between a and b of the timeline, then fades. */
export function travel(t, a, b, dx, dy, k) {
  const inputRange = [0, a, a + 0.03, b, b + 0.04, 1];
  return {
    opacity: t.interpolate({ inputRange, outputRange: [0, 0, 1, 1, 0, 0], extrapolate: 'clamp' }),
    transform: [
      { translateX: t.interpolate({ inputRange, outputRange: [0, 0, 0, dx * k, dx * k, dx * k], extrapolate: 'clamp' }) },
      { translateY: t.interpolate({ inputRange, outputRange: [0, 0, 0, dy * k, dy * k, dy * k], extrapolate: 'clamp' }) },
    ],
  };
}
