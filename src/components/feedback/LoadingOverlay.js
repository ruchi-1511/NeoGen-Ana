import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import HeartbeatLoader from './HeartbeatLoader';
import SuccessBurst from './SuccessBurst';
import { radius, shadow } from '../../utils/theme';

// Once shown, the loader stays at least this long, so a very quick request does not flash it.
const MIN_SHOWN_MS = 450;

/**
 * Full-screen "please wait" layer: a dimmed backdrop with one centered card
 * holding the heart-and-ECG loader (no text). Blocks touches and the Android
 * back button while visible. Use it for API calls (Signing in, Saving).
 * `message` is only read aloud by screen readers. `done` swaps the heart for the green
 * `SuccessBurst` check (with `doneLabel` under it) in the same card, for a success moment
 * before the screen moves on (Preview's Close; keep it shown `SUCCESS_BURST_MS`).
 *
 * A native `Modal` kept mounted and toggled with `visible` (and a fade animation) could stay on screen
 * on Android when switched off quickly, which left the loader stuck. So the Modal is mounted only
 * while the loader shows (unmounting always removes it), uses no native animation (the fade-in is
 * done inside), and stays at least 450 ms so it never flashes.
 */
export default function LoadingOverlay({
  visible,
  message = 'Loading',
  done = false,
  doneLabel,
}) {
  const { colors } = useTheme();
  // `on` follows `visible` at once when it turns on; when it turns off it waits out the minimum time.
  const [on, setOn] = useState(visible);
  const since = useRef(visible ? Date.now() : 0);
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      since.current = Date.now();
      setOn(true);
      return undefined;
    }
    const left = Math.max(0, MIN_SHOWN_MS - (Date.now() - since.current));
    const timer = setTimeout(() => setOn(false), left);
    return () => clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    if (on) {
      fade.setValue(0);
      Animated.timing(fade, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }).start();
    }
  }, [on, fade]);

  if (!visible && !on) return null;

  return (
    <Modal
      transparent
      visible
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {}}
    >
      <Animated.View
        accessibilityViewIsModal
        accessibilityLabel={message}
        accessibilityLiveRegion="polite"
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.overlay,
          opacity: fade,
        }}
      >
        <View
          className="items-center justify-center"
          style={[
            {
              padding: 24,
              borderRadius: radius.lg,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
            },
            shadow(colors.textPrimary, 'lg'),
          ]}
        >
          {done ? (
            <SuccessBurst size={112} label={doneLabel} />
          ) : (
            <HeartbeatLoader size={112} />
          )}
        </View>
      </Animated.View>
    </Modal>
  );
}
