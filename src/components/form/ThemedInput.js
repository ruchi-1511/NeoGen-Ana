import React, { useContext, useRef, useState } from 'react';
import { withRequiredStar } from './labelText';
import { useScrollToError } from '../layout/ScrollToError';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import typography, { font } from '../../utils/typography';
import { radius, shadow, FIELD_BORDER } from '../../utils/theme';
import { placeholderColor } from '../../utils/colors';
import { toneColors } from '../../utils/toneColors';
import { resolveKind } from '../../utils/inputFormat';
import { ReadOnlyContext, EMPTY_MARK } from './ReadOnlyContext';

export default function ThemedInput({
  label,
  value: rawValue,
  onChangeText,
  format,
  kind,
  min,
  max,
  onBlur,
  placeholder,
  error,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  onRightIconPress,
  rightIconLabel,
  uppercaseLabel = false,
  plainLabel = false,
  compact = false,
  inputStyle,
  multiline,
  className = '',
  containerStyle,
  marginBottom = 16,
  strongIcon = false,
  iconTone,
  large = false,
  ...props
}) {
  // Records written by other tools may hold numbers (age 32); a text input shows text only.
  const value = typeof rawValue === 'number' ? String(rawValue) : rawValue;
  const { colors } = useTheme();
  const readOnly = useContext(ReadOnlyContext);
  // In a closed case a long value wraps so all of it can be read (the box cannot be scrolled there).
  const wraps = Boolean(multiline) || readOnly;
  const hint = readOnly ? EMPTY_MARK : placeholder;
  const rootRef = useRef(null);
  useScrollToError(error, rootRef);
  const [isFocused, setIsFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  // `kind` (see utils/inputFormat) sets the keyboard, limit and shaping; `format` overrides the shaping.
  const rule = kind ? resolveKind(kind, { min, max }) : null;
  const shape = format || (rule && rule.format);
  const handleChange = shape
    ? text => onChangeText && onChangeText(shape(text))
    : onChangeText;
  // The kind's message shows once the field is left (a number above its maximum shows at once, while
  // typing); an `error` prop always wins.
  const kindCheck = rule && (touched ? rule.validate : rule.live);
  const kindError = kindCheck ? kindCheck(value, rule) : '';
  const shownError = error || kindError;
  const handleBlur = event => {
    setTouched(true);
    if (onBlur) onBlur(event);
  };
  const kindProps = rule
    ? {
        keyboardType: rule.keyboardType,
        maxLength: rule.maxLength,
        autoCapitalize: rule.autoCapitalize,
        autoCorrect: rule.autoCorrect,
      }
    : null;
  // The keyboard's action key moves to the next field (single-line inputs); callers can override.
  const nextKey = wraps
    ? null
    : { returnKeyType: 'next', submitBehavior: 'submit' };

  // Android leaves a filled box scrolled to the end of a long value ("neral Surgery"): while the box is
  // not being typed in, keep it at the start.
  const restProps =
    !isFocused && !wraps && value ? { selection: { start: 0, end: 0 } } : null;

  if (compact) {
    return (
      <View ref={rootRef} collapsable={false} className={className} style={containerStyle}>
        {label ? (
          <Text
            style={{
              ...font(12, '700'),
              color: colors.textPrimary,
              marginBottom: 5,
            }}
          >
            {withRequiredStar(label, colors.error)}
          </Text>
        ) : null}
        <TextInput
          value={value}
          onChangeText={handleChange}
          placeholder={hint}
          placeholderTextColor={placeholderColor(colors)}
          multiline={wraps}
          accessibilityLabel={label || placeholder}
          style={[
            {
              borderWidth: FIELD_BORDER,
              borderColor: shownError
                ? colors.error
                : isFocused
                ? colors.primary
                : colors.border,
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: multiline ? 8 : 9,
              ...font(13.5, '400'),
              color: colors.textPrimary,
              backgroundColor: colors.surfaceAlt,
              textAlignVertical: multiline ? 'top' : 'center',
            },
            inputStyle,
          ]}
          {...nextKey}
          {...kindProps}
          {...restProps}
          {...props}
          onFocus={event => {
            setIsFocused(true);
            if (props.onFocus) props.onFocus(event);
          }}
          onBlur={event => {
            setIsFocused(false);
            handleBlur(event);
          }}
        />
        {shownError ? (
          <Text
            style={[
              typography.tiny,
              { color: colors.error, marginTop: 3, marginLeft: 2 },
            ]}
          >
            {shownError}
          </Text>
        ) : null}
      </View>
    );
  }

  const borderColor = shownError
    ? colors.error
    : isFocused
    ? colors.primary
    : colors.border;
  const labelColor = colors.primaryDark; // stays as is on errors: only the border and message turn red
  // `strongIcon`: darker icon chip and an icon colored like the label.
  const iconColor = strongIcon
    ? labelColor
    : isFocused
    ? colors.primary
    : colors.textMuted;
  let chipBg = strongIcon
    ? colors.infoSoft
    : isFocused
    ? colors.primaryLight
    : colors.surfaceAlt;
  let leftIconColor = iconColor;
  // `iconTone`: stat card tone ('warning', 'info', ...) for the icon chip, no border.
  if (iconTone) {
    const tone = toneColors(colors, iconTone);
    chipBg = tone.bg;
    leftIconColor = tone.color;
  }

  return (
    <View
      ref={rootRef}
      collapsable={false}
      className={`w-full ${className}`}
      style={[{ marginBottom }, containerStyle]}
    >
      {label ? (
        <Text
          style={[
            // `plainLabel`: the procedure forms' label (12 px bold, dark, normal case), same as Field and OptionGroup.
            plainLabel ? font(12, '700') : typography.label,
            {
              color: plainLabel ? colors.textPrimary : labelColor,
              marginBottom: 6,
              textTransform: uppercaseLabel ? 'uppercase' : 'none',
            },
          ]}
        >
          {withRequiredStar(label, colors.error)}
        </Text>
      ) : null}

      <View
        className="flex-row items-center px-3"
        style={[
          {
            minHeight: large ? 52 : 44,
            backgroundColor: colors.surface,
            borderWidth: plainLabel ? FIELD_BORDER : 1,
            borderColor,
            borderRadius: radius.md,
          },
          // Procedure fields (plainLabel) are flat: no shadow.
          plainLabel ? null : shadow(colors.shadow, 'sm'),
        ]}
      >
        {LeftIcon ? (
          <View
            className="items-center justify-center"
            style={{
              width: large ? 32 : 28,
              height: large ? 32 : 28,
              borderRadius: radius.sm,
              marginRight: 10,
              backgroundColor: chipBg,
            }}
          >
            <LeftIcon size={large ? 18 : 16} color={leftIconColor} />
          </View>
        ) : null}

        <TextInput
          multiline={wraps}
          value={value}
          onChangeText={handleChange}
          placeholder={hint}
          placeholderTextColor={placeholderColor(colors)}
          className="flex-1"
          style={[
            typography.body,
            { color: colors.textPrimary, paddingVertical: multiline ? 10 : 0 },
            wraps && !multiline ? { textAlignVertical: 'center' } : null,
          ]}
          {...nextKey}
          {...kindProps}
          {...restProps}
          {...props}
          onFocus={event => {
            setIsFocused(true);
            if (props.onFocus) props.onFocus(event);
          }}
          onBlur={event => {
            setIsFocused(false);
            handleBlur(event);
          }}
        />

        {RightIcon ? (
          <TouchableOpacity
            onPress={onRightIconPress}
            disabled={!onRightIconPress}
            accessibilityRole="button"
            accessibilityLabel={rightIconLabel}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            className="items-center justify-center"
            style={{ width: 36, height: 36 }}
          >
            <RightIcon size={20} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {shownError ? (
        <Text
          style={[
            typography.tiny,
            { color: colors.error, marginTop: 4, marginLeft: 2 },
          ]}
        >
          {shownError}
        </Text>
      ) : null}
    </View>
  );
}
