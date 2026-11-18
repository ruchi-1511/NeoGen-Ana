import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { shadow } from '../../utils/theme';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = n => String(n).padStart(2, '0');

/** 'YYYY-MM-DD' key for a Date (local time). */
export const toDateKey = date =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const SHORT_MONTHS = MONTHS.map(m => m.slice(0, 3));

/** '21 Oct 2026' from a Date or a 'YYYY-MM-DD' key. */
export const formatDateLabel = value => {
  const d = typeof value === 'string' ? new Date(`${value}T00:00:00`) : value;
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

const FULL_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** 'Wednesday, 21 Oct 2026' from a 'YYYY-MM-DD' key. */
export const formatLongDate = key => {
  const d = new Date(`${key}T00:00:00`);
  return `${FULL_WEEKDAYS[d.getDay()]}, ${formatDateLabel(d)}`;
};

/**
 * Month calendar. `selectedKey` / `onSelect` use 'YYYY-MM-DD' keys.
 * `markedKeys` is an array of keys that show a dot (days with appointments).
 * `yearButtons` adds jump-a-year arrows (for far dates such as a date of birth).
 * `minKey` / `maxKey` ('YYYY-MM-DD') grey out and block the days before / after them.
 */
export default function CalendarPicker({
  selectedKey,
  onSelect,
  markedKeys = [],
  yearButtons = false,
  minKey,
  maxKey,
}) {
  const { colors } = useTheme();
  const today = new Date();
  const todayKey = toDateKey(today);

  const initial = selectedKey ? new Date(`${selectedKey}T00:00:00`) : today;
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  React.useEffect(() => {
    if (!selectedKey) return;
    const d = new Date(`${selectedKey}T00:00:00`);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }, [selectedKey]);

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

  const goMonth = delta => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const navButton = (Icon, label, delta) => (
    <TouchableOpacity
      onPress={() => goMonth(delta)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
      className="items-center justify-center"
      style={{
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: colors.infoSoft,
        borderWidth: 1,
        borderColor: colors.infoBorder,
      }}
    >
      <Icon size={16} color={colors.primaryDark} strokeWidth={2.4} />
    </TouchableOpacity>
  );

  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
      <View
        className="flex-row items-center justify-between"
        style={{ marginBottom: 10 }}
      >
        <View className="flex-row" style={{ gap: 6 }}>
          {yearButtons ? navButton(ChevronsLeft, 'Previous year', -12) : null}
          {navButton(ChevronLeft, 'Previous month', -1)}
        </View>
        <Text style={{ ...font(16, '700'), color: colors.textPrimary }}>
          {MONTHS[viewMonth]} {viewYear}
        </Text>
        <View className="flex-row" style={{ gap: 6 }}>
          {navButton(ChevronRight, 'Next month', 1)}
          {yearButtons ? navButton(ChevronsRight, 'Next year', 12) : null}
        </View>
      </View>

      <View
        className="flex-row"
        style={{
          backgroundColor: colors.surfaceAlt,
          borderRadius: 8,
          marginBottom: 4,
        }}
      >
        {WEEKDAYS.map(day => (
          <View
            key={day}
            className="flex-1 items-center"
            style={{ paddingVertical: 8 }}
          >
            <Text style={{ ...font(12, '600'), color: colors.textSecondary }}>
              {day}
            </Text>
          </View>
        ))}
      </View>

      {rows.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} className="flex-row">
          {row.map((day, colIndex) => {
            if (!day) {
              return (
                <View
                  key={`empty-${rowIndex}-${colIndex}`}
                  className="flex-1"
                  style={{ height: 42 }}
                />
              );
            }
            const key = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
            const isSelected = key === selectedKey;
            const isToday = key === todayKey;
            const hasItems = markedKeys.includes(key);
            const blocked = Boolean(
              (minKey && key < minKey) || (maxKey && key > maxKey),
            );

            return (
              <TouchableOpacity
                key={key}
                onPress={() => onSelect(key)}
                disabled={blocked}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected, disabled: blocked }}
                accessibilityLabel={`${day} ${MONTHS[viewMonth]} ${viewYear}${
                  isToday ? ', today' : ''
                }${hasItems ? ', has appointments' : ''}`}
                className="flex-1 items-center justify-center"
                style={{ height: 42, opacity: blocked ? 0.3 : 1 }}
              >
                <View
                  className="items-center justify-center"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: isSelected
                      ? colors.primaryLight
                      : isToday
                      ? colors.infoSoft
                      : 'transparent',
                    borderWidth: isSelected ? 1.5 : isToday ? 1 : 0,
                    borderColor: isSelected
                      ? colors.primary
                      : colors.infoBorder,
                    ...(isSelected ? shadow(colors.primary, 'sm') : null),
                  }}
                >
                  <Text
                    style={{
                      ...font(14, isSelected || isToday ? '700' : '600'),
                      color: isSelected
                        ? colors.primaryDark
                        : isToday
                        ? colors.primaryDark
                        : colors.textPrimary,
                    }}
                  >
                    {day}
                  </Text>
                </View>
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    marginTop: 1,
                    backgroundColor: hasItems
                      ? isSelected
                        ? colors.primaryDark
                        : colors.accent
                      : 'transparent',
                  }}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}
