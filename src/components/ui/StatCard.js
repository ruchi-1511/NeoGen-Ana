import React, { createContext, useContext, useState } from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, shadow } from '../../utils/theme';
import IconBadge from './IconBadge';
import useCountUp from '../../hooks/useCountUp';

const GAP = 8;
// What a card uses beside its number: border (2), side padding (16) and the icon badge (26).
const BESIDE_NUMBER = 44;
// Width of an Inter Bold digit as a share of the font size, measured on a phone.
const DIGIT_EM = 0.56;
// Put in a long label ('Proce\u00ADdures') to say where it may break; unseen while the word fits.
const SOFT_HYPHEN = /\u00AD/g;

/** True when some value of a row cannot sit beside its icon at this row width and font size. */
export function needsTallCards(values, rowWidth, fontSize) {
  if (!rowWidth || !values.length) return false;
  const room = (rowWidth - GAP * (values.length - 1)) / values.length - BESIDE_NUMBER;
  return values.some(value => {
    const text = String(value ?? '');
    const narrow = (text.match(/[:/.]/g) || []).length;
    return (text.length - narrow / 2) * DIGIT_EM * fontSize > room;
  });
}

const TallCards = createContext(false);

/**
 * A row of StatCards. When any of `values` will not fit beside its icon (long count, narrow phone or
 * large text), every card of the row gets a little taller, with the icon in the top right corner.
 */
export function StatRow({ values, valueSize = 16, style, children }) {
  const [width, setWidth] = useState(0);
  const tall = needsTallCards(values, width, font(valueSize, '700').fontSize);
  return (
    <View
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
      style={[{ flexDirection: 'row', gap: GAP }, style]}
    >
      <TallCards.Provider value={tall}>{children}</TallCards.Provider>
    </View>
  );
}

/**
 * Compact metric tile. `tone` picks a theme role:
 * 'warning' | 'info' | 'success' | 'secondary' | 'error' | 'closed'
 * Put the cards of a row inside `StatRow`, which makes them all taller when a value does not fit.
 */
export default function StatCard({
  value,
  label,
  icon: Icon,
  tone: toneProp = 'info',
  valueSize = 16,
}) {
  const { colors } = useTheme();
  const stacked = useContext(TallCards);
  // A number that arrives or changes rolls up to its value (the label for screen readers stays exact).
  const shown = useCountUp(value);
  const tone = toneProp === 'success' ? 'closed' : toneProp;
  const accent = colors[tone] || colors.info;

  // 'closed' has its own fill and text colors from the theme.
  const isClosed = tone === 'closed';
  const cardBg = isClosed ? colors.closedBg : colors.tint(accent, 0.07);
  const cardBorder = isClosed ? colors.closedBorder : colors.tint(accent, 0.45);
  const textColor = colors.textPrimary;
  const labelColor = colors.textSecondary;

  return (
    <View
      className="flex-1"
      accessible
      accessibilityLabel={`${label.replace(SOFT_HYPHEN, '')}: ${value}`}
      style={[
        {
          paddingVertical: 8,
          paddingHorizontal: 8,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: cardBorder,
          backgroundColor: colors.surface,
        },
        shadow(isClosed ? colors.closed : accent, 'sm'),
      ]}
    >
      {/* Tint layer over a solid surface base, so translucent theme colors fill evenly. */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: radius.md - 1,
          backgroundColor: cardBg,
        }}
      />
      <View
        className={stacked ? '' : 'flex-row items-center justify-between'}
        style={{ marginBottom: 4 }}
      >
        {stacked ? (
          <View style={{ alignSelf: 'flex-end' }}>
            <IconBadge icon={Icon} tone={tone} />
          </View>
        ) : null}
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit={stacked}
          style={{
            ...font(valueSize, '700'),
            color: textColor,
            letterSpacing: -0.2,
          }}
        >
          {shown}
        </Text>
        {stacked ? null : <IconBadge icon={Icon} tone={tone} />}
      </View>
      {/* Every label keeps the same size; a long one breaks at its soft hyphen onto a second line. */}
      <Text
        numberOfLines={2}
        android_hyphenationFrequency="full"
        style={{ ...font(12, '700'), color: labelColor }}
      >
        {label}
      </Text>
    </View>
  );
}
