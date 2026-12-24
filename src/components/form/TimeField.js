import React, { useContext, useState } from 'react';
import { withRequiredStar, stripStar } from './labelText';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { Clock, ChevronDown } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import ThemedInput from './ThemedInput';
import { ReadOnlyContext, EMPTY_MARK } from './ReadOnlyContext';
import PrimaryButton from '../ui/PrimaryButton';
import { font } from '../../utils/typography';
import { AccentBar, SheetBackdrop, SheetDecor, useSheetBottom } from '../layout/SheetHeader';
import { radius, FIELD_BORDER } from '../../utils/theme';
import { placeholderColor } from '../../utils/colors';

const HOURS = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, '0'),
);
const MINUTES = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, '0'),
);
const MERIDIEMS = ['AM', 'PM'];
const ITEM_HEIGHT = 44;

const parseTime = value => {
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(value || '');
  if (!m) return { hour: '09', minute: '00', meridiem: 'AM' };
  const minute = String((Math.round(Number(m[2]) / 5) * 5) % 60).padStart(
    2,
    '0',
  );
  return { hour: m[1].padStart(2, '0'), minute, meridiem: m[3].toUpperCase() };
};

function Column({ items, value, onChange, label, colors }) {
  return (
    <View className="flex-1 items-center">
      <Text
        style={{ ...font(12, '700'), color: colors.textMuted, marginBottom: 6 }}
      >
        {label}
      </Text>
      <ScrollView
        style={{ height: ITEM_HEIGHT * 4 }}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {items.map(item => {
          const selected = item === value;
          return (
            <TouchableOpacity
              key={item}
              onPress={() => onChange(item)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${label} ${item}`}
              className="items-center justify-center"
              style={{
                height: ITEM_HEIGHT,
                width: 72,
                borderRadius: 10,
                backgroundColor: selected ? colors.primarySoft : 'transparent',
              }}
            >
              <Text
                style={{
                  ...font(selected ? 18 : 16, selected ? '700' : '500'),
                  color: selected ? colors.primaryDark : colors.textSecondary,
                }}
              >
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

/**
 * Time input that opens a hour / minute / AM-PM picker sheet.
 * `value` and `onChange` use the 'hh:mm AM' text format.
 */
export default function TimeField({
  label,
  value,
  onChange,
  error,
  placeholder = 'Select time',
  compact = false,
  plainLabel = false,
  strongIcon = false,
  iconTone,
}) {
  const { colors } = useTheme();
  const sheetBottom = useSheetBottom();
  const readOnly = useContext(ReadOnlyContext);
  const hint = readOnly ? EMPTY_MARK : placeholder;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(parseTime(value));

  const openPicker = () => {
    setDraft(parseTime(value));
    setOpen(true);
  };

  const confirm = () => {
    onChange(`${draft.hour}:${draft.minute} ${draft.meridiem}`);
    setOpen(false);
  };

  return (
    <>
      <TouchableOpacity
        onPress={openPicker}
        activeOpacity={compact ? 0.8 : 1}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${
          value || 'not set'
        }. Tap to choose time`}
      >
        {compact ? (
          <View>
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
            <View
              className="justify-center"
              style={{
                minHeight: 44,
                paddingHorizontal: 12,
                borderWidth: FIELD_BORDER,
                borderColor: colors.border,
                borderRadius: radius.md,
                backgroundColor: colors.surface,
              }}
            >
              <Text
                style={{
                  ...font(13.5, '400'),
                  color: value ? colors.textPrimary : placeholderColor(colors),
                }}
              >
                {value || hint}
              </Text>
            </View>
          </View>
        ) : (
          <View pointerEvents="none">
            <ThemedInput
              label={label}
              uppercaseLabel={!plainLabel}
              plainLabel={plainLabel}
              strongIcon={strongIcon}
              iconTone={iconTone}
              leftIcon={Clock}
              rightIcon={readOnly ? undefined : ChevronDown}
              value={value}
              placeholder={hint}
              editable={false}
              error={error}
            />
          </View>
        )}
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View
          className="flex-1 justify-end"
          style={{ backgroundColor: colors.overlay }}
        >
          <SheetBackdrop onPress={() => setOpen(false)} />
          <View
            style={{
              backgroundColor: colors.surface,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingHorizontal: 24,
              paddingTop: 18,
              paddingBottom: sheetBottom,
            }}
          >
            <SheetDecor icon={Clock} />
            <Text style={{ ...font(18, '700'), color: colors.textPrimary }}>
              {stripStar(label)}
            </Text>
            <AccentBar marginTop={6} marginBottom={14} />

            <View className="flex-row" style={{ gap: 8 }}>
              <Column
                label="Hour"
                items={HOURS}
                value={draft.hour}
                onChange={hour => setDraft(prev => ({ ...prev, hour }))}
                colors={colors}
              />
              <Column
                label="Minute"
                items={MINUTES}
                value={draft.minute}
                onChange={minute => setDraft(prev => ({ ...prev, minute }))}
                colors={colors}
              />
              <Column
                label="AM / PM"
                items={MERIDIEMS}
                value={draft.meridiem}
                onChange={meridiem => setDraft(prev => ({ ...prev, meridiem }))}
                colors={colors}
              />
            </View>

            <View className="flex-row" style={{ gap: 10, marginTop: 20 }}>
              <PrimaryButton
                title="Cancel"
                variant="secondary"
                size="md"
                onPress={() => setOpen(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Set Time"
                variant="soft"
                size="md"
                onPress={confirm}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
