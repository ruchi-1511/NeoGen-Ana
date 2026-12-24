import React, { useContext, useRef } from 'react';
import { withRequiredStar } from './labelText';
import { useScrollToError } from '../layout/ScrollToError';
import { View, Text, TouchableOpacity } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import { toneColors } from '../../utils/toneColors';
import { severityTone } from '../../utils/severity';
import { OnTintContext } from '../ui/OnTintContext';
import { ReadOnlyContext, FADED } from './ReadOnlyContext';

// Inside a tinted card the selected pill takes the card's tone (white with a tone border); in
// `Panel large` each option has its own tone by position, shown only when selected, on a light fill.
export { OnTintContext };

const OPTION_TONES = ['info', 'secondary', 'closed', 'warning'];

/**
 * Single-select choices (the old panel's radio buttons) as soft pills.
 * `options` are strings or `{ value, label }`; tapping the selected one clears it.
 * `compact` tightens the pills so a short two-option group fits in half a row.
 * `severity` (see utils/severity.js) colours the selected answer green (good), amber (warn) or red (bad);
 * answers without a rule keep the normal look. `error` shows a red message under the pills.
 */
export default function OptionGroup({
  label,
  options,
  value,
  onChange,
  marginBottom = 12,
  compact = false,
  severity,
  error,
}) {
  const { colors } = useTheme();
  const onTint = useContext(OnTintContext);
  const readOnly = useContext(ReadOnlyContext);
  const colorful = Boolean(onTint && onTint.colorful);
  const rootRef = useRef(null);
  useScrollToError(error, rootRef);

  return (
    <View ref={rootRef} collapsable={false} style={{ marginBottom }}>
      {label ? (
        <Text
          style={{
            ...font(12, '700'),
            color: colors.textPrimary,
            marginBottom: 6,
          }}
        >
          {withRequiredStar(label, colors.error)}
        </Text>
      ) : null}
      <View className="flex-row flex-wrap" style={{ gap: 8 }}>
        {options.map((option, index) => {
          const optValue = typeof option === 'string' ? option : option.value;
          const optLabel = typeof option === 'string' ? option : option.label;
          // A record may hold the number 2 where the option is "2".
          const isOn = value != null && value !== '' && String(value) === String(optValue);
          // This option's own tone (colorful cards only), used when it is selected.
          const sevName = severityTone(severity, optValue);
          const optTone = sevName
            ? toneColors(colors, sevName)
            : colorful
            ? toneColors(colors, OPTION_TONES[index % OPTION_TONES.length])
            : null;
          // Text and check color of the selected pill.
          const onColor = optTone
            ? colors.shade(optTone.color, 0.25)
            : onTint
            ? onTint.color
            : colors.primaryDark;
          return (
            <TouchableOpacity
              key={optValue}
              onPress={() => onChange(isOn ? '' : optValue)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={label ? `${label}: ${optLabel}` : optLabel}
              accessibilityState={{ selected: isOn }}
              hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
              className="flex-row items-center justify-center"
              style={{
                opacity: readOnly && !isOn ? FADED : 1,
                minHeight: 36,
                paddingHorizontal: compact ? 10 : 14,
                borderRadius: radius.sm,
                borderWidth: 1,
                borderColor: isOn
                  ? optTone
                    ? optTone.color
                    : onTint
                    ? onTint.color
                    : colors.primaryBorder
                  : colors.border,
                backgroundColor: isOn
                  ? optTone
                    ? optTone.bg
                    : onTint
                    ? colors.surface
                    : colors.primarySoft
                  : colors.surface,
              }}
            >
              {isOn ? (
                <Check
                  size={13}
                  color={onColor}
                  strokeWidth={2.8}
                  style={{ marginRight: compact ? 4 : 6 }}
                />
              ) : null}
              <Text
                style={{
                  ...font(12.5, isOn ? '700' : '600'),
                  color: isOn ? onColor : colors.textPrimary,
                }}
              >
                {optLabel}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {error ? (
        <Text
          style={{ ...font(11, '500'), color: colors.error, marginTop: 4 }}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
