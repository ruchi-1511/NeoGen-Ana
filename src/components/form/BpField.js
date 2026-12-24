import React, { useContext, useEffect, useRef, useState } from 'react';
import { withRequiredStar } from './labelText';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import typography, { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import { placeholderColor } from '../../utils/colors';
import { splitBP, joinBP, checkBP } from '../../utils/inputFormat';
import ThemedInput from './ThemedInput';
import { ReadOnlyContext, EMPTY_MARK } from './ReadOnlyContext';

/**
 * Blood pressure as two number boxes with a fixed "/" between them (no slash key needed).
 * `value` / `onChangeText` use the text "120/80", so stored data keeps its shape.
 *
 * The boxes are the same compact inputs as every other field (same size). ONE real input sits over
 * the active box and shows its digits natively (same typing feel as other fields); the other box
 * is a plain display. After the third systolic digit the input simply slides over the diastolic
 * box, so the focus never changes and the keyboard stays up. Tap a box to type in it.
 * Shows a short red message once the field is left with a missing or impossible value.
 */
export default function BpField({
  label = 'BP (mm Hg)',
  value,
  onChangeText,
  onBlur,
  error,
}) {
  const { colors } = useTheme();
  const inputRef = useRef(null);
  const readOnly = useContext(ReadOnlyContext);
  const { sys, dia } = splitBP(value);
  const [active, setActive] = useState(dia ? 'dia' : 'sys');
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [spots, setSpots] = useState({});
  const message = error || (touched && !focused ? checkBP(value) : '');

  // Closing the keyboard (tap outside, back key) ends the edit, so the check shows even when no blur event arrives.
  useEffect(() => {
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      setFocused(false);
      setTouched(true);
    });
    return () => hide.remove();
  }, []);

  // An emptied value (the parent cleared it after Add) starts over in systolic.
  useEffect(() => {
    if (!value) setActive('sys');
  }, [value]);

  const handleChange = text => {
    const digits = text.replace(/\D/g, '').slice(0, 3);
    if (active === 'sys') {
      onChangeText(joinBP(digits, dia));
      // Three digits is a full systolic value: the input moves over the diastolic box.
      if (digits.length === 3) setActive('dia');
    } else {
      onChangeText(joinBP(sys, digits));
    }
  };

  // Backspace in an empty diastolic box steps back into systolic.
  const handleKeyPress = event => {
    if (
      event.nativeEvent.key === 'Backspace' &&
      active === 'dia' &&
      dia === ''
    ) {
      setActive('sys');
    }
  };

  const handleSubmit = () => {
    if (active === 'sys') setActive('dia');
  };

  // Tapping a box edits just that box: the other one keeps its digits, and the tapped box's
  // digits are selected so typing replaces them.
  const choose = box => {
    if (box !== active) setActive(box);
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    const length = (box === 'sys' ? sys : dia).length;
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.setNativeProps({ selection: { start: 0, end: length } });
      }
    }, 60);
  };

  const remember = box => event => {
    const { x, width } = event.nativeEvent.layout;
    setSpots(prev =>
      prev[box] && prev[box].x === x && prev[box].width === width
        ? prev
        : { ...prev, [box]: { x, width } },
    );
  };

  const boxStyle = box => [
    { backgroundColor: colors.surface, borderRadius: radius.md },
    {
      borderColor:
        message && !focused
          ? colors.error
          : focused && active === box
          ? colors.primary
          : colors.border,
    },
  ];

  const renderBox = (box, text, placeholder, name) => (
    <TouchableOpacity
      className="flex-1"
      activeOpacity={0.8}
      onPress={() => choose(box)}
      onLayout={remember(box)}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${name}`}
    >
      <View pointerEvents="none">
        <ThemedInput
          compact
          // The active box is drawn by the input above it, so no text here (never doubled).
          placeholder={active === box ? '' : placeholder}
          value={active === box ? '' : text}
          editable={false}
          inputStyle={boxStyle(box)}
        />
      </View>
    </TouchableOpacity>
  );

  const spot = spots[active];

  return (
    <View>
      {label ? (
        <Text
          style={{
            ...font(12, '700'),
            color: message ? colors.error : colors.textPrimary,
            marginBottom: 5,
          }}
        >
          {withRequiredStar(label, colors.error)}
        </Text>
      ) : null}
      <View className="flex-row items-center" style={{ gap: 6 }}>
        {renderBox('sys', sys, 'Sys', 'systolic')}
        <Text style={{ ...font(18, '600'), color: colors.textSecondary }}>
          /
        </Text>
        {renderBox('dia', dia, 'Dia', 'diastolic')}

        {spot ? (
          <TextInput
            ref={inputRef}
            value={active === 'sys' ? sys : dia}
            onChangeText={handleChange}
            onKeyPress={handleKeyPress}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              setTouched(true);
              if (onBlur) onBlur();
            }}
            placeholder={readOnly ? EMPTY_MARK : active === 'sys' ? 'Sys' : 'Dia'}
            placeholderTextColor={placeholderColor(colors)}
            keyboardType="number-pad"
            // The keyboard's action key: arrow (Next) in systolic moves to diastolic with the keyboard still up.
            returnKeyType={active === 'sys' ? 'next' : 'done'}
            submitBehavior={active === 'sys' ? 'submit' : 'blurAndSubmit'}
            onSubmitEditing={handleSubmit}
            maxLength={3}
            selectTextOnFocus
            contextMenuHidden
            accessibilityLabel={`${label} ${
              active === 'sys' ? 'systolic' : 'diastolic'
            }`}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: spot.x,
              width: spot.width,
              paddingHorizontal: 12,
              paddingVertical: 0,
              color: colors.textPrimary,
              ...font(13.5, '400'),
            }}
          />
        ) : null}
      </View>

      {message ? (
        <Text
          style={[
            typography.tiny,
            { color: colors.error, marginTop: 3, marginLeft: 2 },
          ]}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}
