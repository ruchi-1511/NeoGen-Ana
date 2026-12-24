import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

const DURATION = 700;
const easeOut = t => 1 - Math.pow(1 - t, 3);

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  .then(value => {
    reduceMotion = Boolean(value);
  })
  .catch(() => {});

/**
 * The number to show for `value`: when a number arrives (after a dash while loading) or changes, it
 * rolls from the previous number (0 after a dash) to the new one in 0.7 s. A number that is there from
 * the first draw, and anything that is not a number, shows as it is.
 */
export default function useCountUp(value) {
  const isNumber = typeof value === 'number' && Number.isFinite(value);
  const [shown, setShown] = useState(value);
  const last = useRef(isNumber ? value : null);

  useEffect(() => {
    if (!isNumber) {
      last.current = null;
      setShown(value);
      return undefined;
    }
    const from = last.current == null ? 0 : last.current;
    last.current = value;
    if (from === value || reduceMotion) {
      setShown(value);
      return undefined;
    }
    let frame;
    const start = Date.now();
    const step = () => {
      const t = Math.min((Date.now() - start) / DURATION, 1);
      setShown(Math.round(from + (value - from) * easeOut(t)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, isNumber]);

  return shown;
}
