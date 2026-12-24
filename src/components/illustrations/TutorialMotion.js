import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg from 'react-native-svg';

/**
 * Motion kit for the Tutorial pictures ("living pictures").
 * Each picture runs one looping progress value p (0 to 1 per cycle). Moving pieces are drawn in their own
 * full-size SVG layer (same 320 x 250 viewBox) inside an Animated.View, so scale, slide, turn and fade all
 * run on the native thread. A line that "draws" is revealed by a sliding window (Wipe), also native.
 * When the slide is not shown, or Reduce motion is on, p rests at HOLD, where every piece is in place.
 */
export const HOLD = 0.62;
const VB_W = 320;
const VB_H = 250;
const ABS = { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 };

/** Size of one viewBox unit and the offset of the drawing inside the box (SVG "meet" fit). */
export function frame(width, height) {
  const s = Math.min(width / VB_W, height / VB_H);
  return {
    s,
    ox: (width - VB_W * s) / 2,
    oy: (height - VB_H * s) / 2,
    w: width,
    h: height,
  };
}

function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then(on => alive && setStill(!!on))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      on => setStill(!!on),
    );
    return () => {
      alive = false;
      sub?.remove?.();
    };
  }, []);
  return still;
}

/** Looping progress value; `native: false` for SVG props (the score ring). */
export function useCycle(active, ms, native = true) {
  const still = useStill();
  const p = useRef(new Animated.Value(HOLD)).current;
  useEffect(() => {
    if (!active || still) {
      p.stopAnimation();
      p.setValue(HOLD);
      return undefined;
    }
    p.setValue(0);
    const loop = Animated.loop(
      Animated.timing(p, {
        toValue: 1,
        duration: ms,
        easing: Easing.linear,
        useNativeDriver: native,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [active, still, ms, native, p]);
  return p;
}

/** A moving piece: its own SVG layer; `origin` is the turn / scale centre in viewBox units. */
export function Layer({ f, origin = [160, 125], style, children }) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        ABS,
        {
          transformOrigin: [f.ox + origin[0] * f.s, f.oy + origin[1] * f.s, 0],
        },
        style,
      ]}
    >
      <Svg width={f.w} height={f.h} viewBox="0 0 320 250" fill="none">
        {children}
      </Svg>
    </Animated.View>
  );
}

/** Reveals the drawing between x0 and x1 from left to right during [a, b], hides it again from `out`. */
export function Wipe({ f, p, x0, x1, a, b, out = 0.92, children }) {
  const W = (x1 - x0) * f.s;
  const left = f.ox + x0 * f.s;
  const outer = p.interpolate({
    inputRange: [0, a, b, 1],
    outputRange: [-W, -W, 0, 0],
  });
  const inner = p.interpolate({
    inputRange: [0, a, b, 1],
    outputRange: [W, W, 0, 0],
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        left,
        width: W,
        height: f.h,
        overflow: 'hidden',
        opacity: fadeOut(p, out),
        transform: [{ translateX: outer }],
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          left: -left,
          width: f.w,
          height: f.h,
          transform: [{ translateX: inner }],
        }}
      >
        <Svg width={f.w} height={f.h} viewBox="0 0 320 250" fill="none">
          {children}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

/** Opacity 1 until `out`, then fades to 0 so the next cycle can build again. */
export function fadeOut(p, out = 0.92) {
  return p.interpolate({
    inputRange: [0, out, Math.min(out + 0.05, 1), 1],
    outputRange: [1, 1, 0, 0],
  });
}

/** Pops in at `at` (small overshoot) and shrinks away at `out`. */
export function pop(p, at, out = 0.92) {
  return {
    opacity: p.interpolate({
      inputRange: [0, at, at + 0.02, out, out + 0.04, 1],
      outputRange: [0, 0, 1, 1, 0, 0],
    }),
    transform: [
      {
        scale: p.interpolate({
          inputRange: [0, at, at + 0.05, at + 0.08, out, out + 0.04, 1],
          outputRange: [0.2, 0.2, 1.18, 1, 1, 0.2, 0.2],
        }),
      },
    ],
  };
}

/** `n` lub-dub heartbeats per cycle. */
export function beats(p, n, big = 1.16) {
  const input = [];
  const output = [];
  for (let i = 0; i < n; i += 1) {
    const b = i / n;
    const d = 1 / n;
    input.push(b, b + d * 0.1, b + d * 0.2, b + d * 0.3, b + d * 0.45);
    output.push(1, big, 1, 1 + (big - 1) * 0.6, 1);
  }
  input.push(1);
  output.push(1);
  return {
    transform: [
      { scale: p.interpolate({ inputRange: input, outputRange: output }) },
    ],
  };
}

/** Gentle up-and-down float, `n` times per cycle. */
export function bob(p, n, amp = 3) {
  const input = [];
  const output = [];
  for (let i = 0; i <= n * 2; i += 1) {
    input.push(i / (n * 2));
    output.push(i % 2 ? -amp : 0);
  }
  return {
    transform: [
      { translateY: p.interpolate({ inputRange: input, outputRange: output }) },
    ],
  };
}

/** Whole turns per cycle (seamless loop). */
export function spin(p, turns) {
  return {
    transform: [
      {
        rotate: p.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${360 * turns}deg`],
        }),
      },
    ],
  };
}

/** `n` trips per cycle from `from` to `to` (viewBox units), fading in and out. */
export function trips(p, f, n, from, to) {
  const input = [];
  const x = [];
  const y = [];
  const o = [];
  for (let i = 0; i < n; i += 1) {
    const b = i / n;
    const d = 1 / n;
    input.push(b, b + d * 0.15, b + d * 0.85, b + d * 0.999);
    x.push(
      0,
      (to[0] - from[0]) * f.s * 0.15,
      (to[0] - from[0]) * f.s * 0.85,
      (to[0] - from[0]) * f.s,
    );
    y.push(
      0,
      (to[1] - from[1]) * f.s * 0.15,
      (to[1] - from[1]) * f.s * 0.85,
      (to[1] - from[1]) * f.s,
    );
    o.push(0, 1, 1, 0);
  }
  input.push(1);
  x.push(0);
  y.push(0);
  o.push(0);
  return {
    opacity: p.interpolate({ inputRange: input, outputRange: o }),
    transform: [
      { translateX: p.interpolate({ inputRange: input, outputRange: x }) },
      { translateY: p.interpolate({ inputRange: input, outputRange: y }) },
    ],
  };
}

/** Moves by (dx, dy) viewBox units over the given keyframes. */
export function slide(p, f, inputRange, dxs, dys) {
  return {
    transform: [
      {
        translateX: p.interpolate({
          inputRange,
          outputRange: dxs.map(v => v * f.s),
        }),
      },
      {
        translateY: p.interpolate({
          inputRange,
          outputRange: dys.map(v => v * f.s),
        }),
      },
    ],
  };
}
