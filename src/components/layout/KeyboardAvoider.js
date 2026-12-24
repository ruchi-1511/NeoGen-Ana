import React, { useEffect, useRef } from 'react';
import { Animated, Keyboard, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';

const GAP = 12; // space kept above a lifted field
// Space kept under the typed line: the input is measured, not its box, so this covers the box's
// bottom edge and the error message under it.
const GAP_BELOW = 40;

/**
 * Keeps the focused field visible above the keyboard (every screen and bottom
 * sheet wraps its ScrollView with this instead of a bare `KeyboardAvoidingView`).
 *
 * Android (edge-to-edge: the window does not shrink): the content is lifted by
 * exactly what the focused field needs, measured from the field and the
 * keyboard. A field near the top is not lifted at all, and a lifted field never
 * goes above the top of this box, so it cannot scroll out of sight under the
 * header. iOS uses `KeyboardAvoidingView` with `behavior="position"`.
 *
 * `style` applies to the outer box (e.g. a sheet's dim background);
 * `justifyContent` in it is applied to the lifted content box too, so bottom
 * sheets (`justifyContent: 'flex-end'`) keep sitting at the bottom.
 */
export default function KeyboardAvoider({ children, style }) {
  const flat = Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : style || {};
  const boxRef = useRef(null);
  const lift = useRef(new Animated.Value(0)).current;
  const target = useRef(0);
  const kbTop = useRef(null); // screen y where the keyboard starts, null = closed
  const lastInput = useRef(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    let timer = null;

    const setLift = (value) => {
      if (Math.abs(value - target.current) < 1) return;
      target.current = value;
      Animated.timing(lift, { toValue: value, duration: 160, useNativeDriver: true }).start();
    };

    const update = () => {
      const input = TextInput.State.currentlyFocusedInput?.();
      const box = boxRef.current;
      if (kbTop.current == null || !input || !box || !input.measureInWindow) return;
      lastInput.current = input;
      box.measureInWindow((_bx, boxY) => {
        input.measureInWindow((_x, y, _w, h) => {
          // position the field would have without any lift
          const top = y + target.current;
          const bottom = top + h;
          const need = Math.max(0, bottom + GAP_BELOW - kbTop.current);
          const room = Math.max(0, top - boxY - GAP); // never push the field above the box
          setLift(Math.min(need, room));
        });
      });
    };

    const show = Keyboard.addListener('keyboardDidShow', (e) => {
      kbTop.current = e.endCoordinates.screenY;
      lastInput.current = null;
      update();
      // switching fields while the keyboard stays open fires no event
      timer = setInterval(() => {
        const input = TextInput.State.currentlyFocusedInput?.();
        if (input && input !== lastInput.current) update();
      }, 200);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      kbTop.current = null;
      lastInput.current = null;
      if (timer) clearInterval(timer);
      timer = null;
      setLift(0);
    });
    return () => {
      show.remove();
      hide.remove();
      if (timer) clearInterval(timer);
    };
  }, [lift]);

  if (Platform.OS !== 'android') {
    return (
      <KeyboardAvoidingView
        behavior="position"
        keyboardVerticalOffset={0}
        style={[{ flex: 1, overflow: 'hidden' }, style]}
        contentContainerStyle={{ flex: 1, justifyContent: flat.justifyContent }}
      >
        {children}
      </KeyboardAvoidingView>
    );
  }

  return (
    <View ref={boxRef} collapsable={false} style={[{ flex: 1, overflow: 'hidden' }, style]}>
      <Animated.View
        style={{
          flex: 1,
          justifyContent: flat.justifyContent,
          transform: [{ translateY: Animated.multiply(lift, -1) }],
        }}
      >
        {children}
      </Animated.View>
    </View>
  );
}
