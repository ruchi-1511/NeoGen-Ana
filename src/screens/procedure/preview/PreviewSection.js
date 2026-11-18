import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import { toneColors, TONE_CYCLE } from '../../../utils/toneColors';

// Rough text widths (px per character) used to decide how many fields fit in one line.
// Deliberately generous so a label never wraps to more than one line in a shared column.
const LABEL_CHAR = 7;
const VALUE_CHAR = 7.8;
// A label or value longer than this always gets a line of its own.
const SOLO_LABEL = 24;
const SOLO_VALUE = 24;
const CELL_PAD = 12;
const MAX_PER_LINE = 3;

const textOf = value => (value === '' || value == null ? '—' : String(value));
const isSolo = ([label, value]) =>
  String(label).length > SOLO_LABEL || textOf(value).length > SOLO_VALUE;

const cellWidth = ([label, value]) =>
  Math.max(
    String(label).length * LABEL_CHAR,
    textOf(value).length * VALUE_CHAR,
  );

/**
 * Splits rows into lines of up to three fields. A line of k fields has equal columns, so it is used
 * only when every field's estimated width fits one column; fields with a long label or value take a
 * line of their own. Returns lines as { cells, count } so every cell can get a fixed column width.
 */
export function packRows(rows, room) {
  const fits = (cells, k) => {
    const col = (room - CELL_PAD * (k - 1)) / k;
    return cells.every(r => !isSolo(r) && cellWidth(r) <= col);
  };
  const lines = [];
  let i = 0;
  while (i < rows.length) {
    let take = 1;
    for (let k = Math.min(MAX_PER_LINE, rows.length - i); k > 1; k--) {
      if (fits(rows.slice(i, i + k), k)) {
        take = k;
        break;
      }
    }
    lines.push(rows.slice(i, i + take));
    i += take;
  }
  return lines;
}

/**
 * One label-over-value field. The label is measured, and a short value is centered across the
 * label's width (a value wider than the label simply starts at the left edge, like the label).
 */
function Cell({ label, value, width, center }) {
  const { colors } = useTheme();
  const [labelWidth, setLabelWidth] = useState(0);
  const empty = value === '' || value == null;
  return (
    <View style={{ width }}>
      <View style={{ alignSelf: 'flex-start' }}>
        <Text
          onLayout={e => setLabelWidth(e.nativeEvent.layout.width)}
          style={{ ...font(12.5, '600'), color: colors.textSecondary }}
        >
          {label}
        </Text>
        <Text
          style={{
            ...font(13, '700'),
            marginTop: 3,
            alignSelf: 'flex-start',
            minWidth: center ? labelWidth : 0,
            textAlign: center ? 'center' : 'left',
            color: empty ? colors.textMuted : colors.textPrimary,
          }}
        >
          {empty ? '—' : value}
        </Text>
      </View>
    </View>
  );
}

/**
 * One step of the case as a collapsible card. `open` / `onToggle` are controlled by the screen
 * (so Expand all works). A section has `rows` or `groups` (`{ title, rows }`); a row is [label, value].
 * Fields are plain label-over-value cells, up to three per line when they fit, with a divider
 * between lines; a long value gets a line of its own. Empty values show a dash.
 */
export default function PreviewSection({ section, index, open, onToggle }) {
  const { colors } = useTheme();
  const tone = toneColors(colors, TONE_CYCLE[index % TONE_CYCLE.length]);
  const Icon = section.icon;
  const { width } = useWindowDimensions();
  // Card width minus its margins and the row padding.
  const room = width - 32 - 28;
  const groups = section.groups || [{ rows: section.rows }];

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginTop: 12,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        overflow: 'hidden',
      }}
    >
      <TouchableOpacity
        onPress={onToggle}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`${section.title}, ${open ? 'collapse' : 'expand'}`}
        accessibilityState={{ expanded: open }}
        className="flex-row items-center justify-between"
        style={{
          paddingHorizontal: 14,
          paddingVertical: 12,
          backgroundColor: colors.surfaceAlt,
          borderBottomWidth: open ? 1 : 0,
          borderBottomColor: colors.divider,
        }}
      >
        <View className="flex-row items-center flex-1">
          <View
            className="items-center justify-center"
            style={{
              width: 32,
              height: 32,
              borderRadius: radius.sm,
              marginRight: 10,
              borderWidth: 1,
              borderColor: tone.border,
              backgroundColor: tone.bg,
            }}
          >
            <Icon size={16} color={tone.color} strokeWidth={2.4} />
          </View>
          <Text
            numberOfLines={1}
            style={{ ...font(14, '700'), flex: 1, color: colors.textPrimary }}
          >
            {section.title}
          </Text>
        </View>
        <ChevronDown
          size={16}
          color={colors.textMuted}
          strokeWidth={2.4}
          style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}
        />
      </TouchableOpacity>

      {open
        ? groups.map((group, groupIndex) => (
            <View key={group.title || groupIndex}>
              {group.title ? (
                <View
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 6,
                    backgroundColor: tone.bg,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.divider,
                    borderTopWidth: groupIndex === 0 ? 0 : 1,
                    borderTopColor: colors.divider,
                  }}
                >
                  <Text style={{ ...font(12.5, '700'), color: tone.color }}>
                    {group.title}
                  </Text>
                </View>
              ) : null}
              {packRows(group.rows, room).map((line, lineIndex, lines) => (
                <View
                  key={line[0][0] + lineIndex}
                  className="flex-row"
                  style={{
                    columnGap: CELL_PAD,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderBottomWidth: lineIndex === lines.length - 1 ? 0 : 1,
                    borderBottomColor: colors.divider,
                  }}
                >
                  {line.map(([label, value], cellIndex) => {
                    // Notes and other long text stay left-aligned; the value of a short field is centered under its label.
                    const center = !isSolo([label, value]);
                    return (
                      <Cell
                        key={label + cellIndex}
                        label={label}
                        value={value}
                        center={center}
                        width={
                          (room - CELL_PAD * (line.length - 1)) / line.length
                        }
                      />
                    );
                  })}
                </View>
              ))}
            </View>
          ))
        : null}
    </View>
  );
}
