import React, { useContext, useRef, useState } from 'react';
import { withRequiredStar, stripStar } from './labelText';
import { useScrollToError } from '../layout/ScrollToError';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { CalendarDays, ChevronDown } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import ThemedInput from './ThemedInput';
import { ReadOnlyContext, EMPTY_MARK } from './ReadOnlyContext';
import PrimaryButton from '../ui/PrimaryButton';
import CalendarPicker, { formatDateLabel, toDateKey } from './CalendarPicker';
import { font } from '../../utils/typography';
import { AccentBar, SheetBackdrop, SheetDecor, useSheetBottom } from '../layout/SheetHeader';
import { radius } from '../../utils/theme';
import { placeholderColor } from '../../utils/colors';

// 'DD/MM/YYYY' <-> 'YYYY-MM-DD' (the typed date fields keep the slash text).
const slashToKey = text => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text || '');
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
};
const keyToSlash = key => {
  const [y, m, d] = String(key || '').split('-');
  return y && m && d ? `${d}/${m}/${y}` : '';
};

/**
 * Date input that opens a calendar sheet. By default `value` / `onChange` use 'YYYY-MM-DD' keys
 * (same as `CalendarPicker`) and the field shows '21 Oct 2026'. `slash` keeps the typed
 * 'DD/MM/YYYY' text instead (birth and past dates). `notFuture` refuses days after today and
 * `yearButtons` adds jump-a-year arrows. `compact` is the small field without icon for dense forms.
 */
export default function DateField({
  label,
  value,
  onChange,
  error,
  placeholder = 'Select date',
  plainLabel = false,
  strongIcon = false,
  iconTone,
  slash = false,
  notFuture = false,
  notPast = false,
  minKey: minProp,
  maxKey: maxProp,
  yearButtons = false,
  compact = false,
  fieldHeight = 44,
  marginBottom,
}) {
  const { colors } = useTheme();
  const sheetBottom = useSheetBottom();
  const readOnly = useContext(ReadOnlyContext);
  const hint = readOnly ? EMPTY_MARK : placeholder;
  const [open, setOpen] = useState(false);
  const toKey = v => (slash ? slashToKey(v) : v);
  const shown = slash ? value : value ? formatDateLabel(value) : '';
  const rootRef = useRef(null);
  useScrollToError(error, rootRef);
  // Days outside these limits are greyed out in the calendar and refused.
  const todayKey = toDateKey(new Date());
  const minKey = notPast ? (minProp && minProp > todayKey ? minProp : todayKey) : minProp;
  const maxKey = notFuture ? (maxProp && maxProp < todayKey ? maxProp : todayKey) : maxProp;
  // With no date yet the sheet starts on today (or the nearest allowed day), so Set Date picks it.
  const startKey = () => {
    const own = toKey(value);
    if (own) return own;
    if (maxKey && todayKey > maxKey) return maxKey;
    if (minKey && todayKey < minKey) return minKey;
    return todayKey;
  };
  const [draft, setDraft] = useState(startKey());
  const [problem, setProblem] = useState('');

  const openPicker = () => {
    setDraft(startKey());
    setProblem('');
    setOpen(true);
  };

  const confirm = () => {
    if (draft && maxKey && draft > maxKey) {
      setProblem(
        maxKey === todayKey ? 'Date cannot be in the future' : 'That date is too late',
      );
      return;
    }
    if (draft && minKey && draft < minKey) {
      setProblem(
        minKey === todayKey ? 'Date cannot be in the past' : 'That date is too early',
      );
      return;
    }
    if (draft) onChange(slash ? keyToSlash(draft) : draft);
    setOpen(false);
  };

  return (
    <>
      <View ref={rootRef} collapsable={false}>
      <TouchableOpacity
        onPress={openPicker}
        activeOpacity={compact ? 0.8 : 1}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${
          shown || 'not set'
        }. Tap to choose date`}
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
              className="flex-row items-center justify-between"
              style={{
                minHeight: fieldHeight,
                paddingHorizontal: 10,
                borderWidth: 1,
                borderColor: error ? colors.error : colors.border,
                borderRadius: radius.sm,
                backgroundColor: colors.surface,
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  ...font(12, '600'),
                  flex: 1,
                  color: shown ? colors.textPrimary : placeholderColor(colors),
                }}
              >
                {shown || hint}
              </Text>
              {readOnly ? null : (
                <CalendarDays
                  size={16}
                  color={placeholderColor(colors)}
                  style={{ marginLeft: 6 }}
                />
              )}
            </View>
            {error ? (
              <Text
                style={{
                  ...font(11, '500'),
                  color: colors.error,
                  marginTop: 3,
                  marginLeft: 2,
                }}
              >
                {error}
              </Text>
            ) : null}
          </View>
        ) : (
          <View pointerEvents="none">
            <ThemedInput
              label={label}
              uppercaseLabel={!plainLabel}
              plainLabel={plainLabel}
              strongIcon={strongIcon}
              iconTone={iconTone}
              leftIcon={CalendarDays}
              rightIcon={readOnly ? undefined : ChevronDown}
              value={shown}
              placeholder={hint}
              editable={false}
              error={error}
              {...(marginBottom != null ? { marginBottom } : null)}
            />
          </View>
        )}
      </TouchableOpacity>
      </View>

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
            <SheetDecor icon={CalendarDays} />
            <Text style={{ ...font(18, '700'), color: colors.textPrimary }}>
              {stripStar(label)}
            </Text>
            <AccentBar marginTop={6} marginBottom={14} />

            <CalendarPicker
              selectedKey={draft}
              onSelect={key => {
                setDraft(key);
                setProblem('');
              }}
              yearButtons={yearButtons}
              minKey={minKey}
              maxKey={maxKey}
            />
            {problem ? (
              <Text
                style={{
                  ...font(12, '500'),
                  color: colors.error,
                  marginTop: 6,
                  marginLeft: 2,
                }}
              >
                {problem}
              </Text>
            ) : null}

            <View className="flex-row" style={{ gap: 10, marginTop: 20 }}>
              <PrimaryButton
                title="Cancel"
                variant="secondary"
                size="md"
                onPress={() => setOpen(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Set Date"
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
