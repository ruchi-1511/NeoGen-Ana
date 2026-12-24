import React, { useContext, useEffect, useRef, useState } from 'react';
import { withRequiredStar } from './labelText';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Keyboard,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, Check } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, shadow, FIELD_BORDER } from '../../utils/theme';
import { placeholderColor } from '../../utils/colors';
import ThemedInput from './ThemedInput';
import { ReadOnlyContext, EMPTY_MARK } from './ReadOnlyContext';

// Lists longer than this get a search box.
const SEARCH_FROM = 8;
const LIST_MAX = 280;
const GAP = 4;
const EDGE = 8;

/**
 * Dropdown: the options open in a list right under the field (above it when there is no room),
 * tap outside to close. Long lists show a search box (`searchable` forces it on or off). Default
 * look matches the compact `Field`; `tall` matches the tall `ThemedInput` (label, icon chip) used
 * in the appointment form.
 */
export default function SelectField({
  label,
  value: rawValue,
  options,
  onChange,
  placeholder = 'Select',
  searchable,
  tall = false,
  leftIcon,
  strongIcon = false,
  iconTone,
  error,
  marginBottom,
}) {
  // A record may hold a number where the option is text ("2").
  const value = typeof rawValue === 'number' ? String(rawValue) : rawValue;
  const { colors } = useTheme();
  const readOnly = useContext(ReadOnlyContext);
  const hint = readOnly ? EMPTY_MARK : placeholder;
  const { height: windowHeight } = useWindowDimensions();
  const { bottom: navBottom } = useSafeAreaInsets();
  const anchorRef = useRef(null);
  const [anchor, setAnchor] = useState(null);
  const [query, setQuery] = useState('');
  const [keyboard, setKeyboard] = useState(0);
  const open = Boolean(anchor);
  const withSearch = searchable ?? options.length > SEARCH_FROM;
  const q = query.trim().toLowerCase();
  const shown = q
    ? options.filter(option => option.toLowerCase().includes(q))
    : options;

  useEffect(() => {
    if (!open) return undefined;
    const show = Keyboard.addListener('keyboardDidShow', e =>
      setKeyboard(e.endCoordinates.height),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboard(0));
    return () => {
      show.remove();
      hide.remove();
      setKeyboard(0);
    };
  }, [open]);

  const openList = () => {
    if (!anchorRef.current) return;
    anchorRef.current.measureInWindow((x, y, width, h) => {
      // The tall field measures its label and bottom margin too: keep only the input box.
      const gapBelow = tall ? marginBottom ?? 16 : 0;
      const labelHeight = tall && label ? 22 : 0;
      setQuery('');
      setAnchor({
        x,
        width,
        top: y + labelHeight,
        bottom: y + h - gapBelow,
      });
    });
  };
  const close = () => setAnchor(null);

  // Place the list below the field, or above it when there is more room there.
  let place = null;
  if (anchor) {
    const visibleBottom = windowHeight - Math.max(keyboard, navBottom) - EDGE;
    const below = visibleBottom - anchor.bottom - GAP;
    const above = anchor.top - GAP - 40;
    const useBelow = below >= Math.min(LIST_MAX, 200) || below >= above;
    place = useBelow
      ? {
          top: anchor.bottom + GAP,
          maxHeight: Math.max(120, Math.min(LIST_MAX, below)),
        }
      : {
          bottom: windowHeight - anchor.top + GAP,
          maxHeight: Math.max(120, Math.min(LIST_MAX, above)),
        };
  }

  return (
    <View>
      <TouchableOpacity
        onPress={openList}
        activeOpacity={tall ? 1 : 0.8}
        accessibilityRole="button"
        accessibilityLabel={`${label || placeholder}, ${
          value || 'not selected'
        }`}
      >
        <View ref={anchorRef} collapsable={false}>
          {tall ? (
            <View pointerEvents="none">
              <ThemedInput
                label={label}
                uppercaseLabel
                strongIcon={strongIcon}
                iconTone={iconTone}
                leftIcon={leftIcon}
                rightIcon={readOnly ? undefined : ChevronDown}
                value={value}
                placeholder={hint}
                editable={false}
                error={error}
                {...(marginBottom != null ? { marginBottom } : null)}
              />
            </View>
          ) : (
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
                  minHeight: 44,
                  borderWidth: FIELD_BORDER,
                  borderColor: error
                    ? colors.error
                    : open
                    ? colors.primary
                    : colors.border,
                  borderRadius: radius.md,
                  paddingHorizontal: 12,
                  backgroundColor: colors.surface,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    ...font(13.5, '400'),
                    flex: 1,
                    color: value
                      ? colors.textPrimary
                      : placeholderColor(colors),
                  }}
                >
                  {value || hint}
                </Text>
                {readOnly ? null : (
                  <ChevronDown
                    size={16}
                    color={colors.textMuted}
                    strokeWidth={2.4}
                  />
                )}
              </View>
            </View>
          )}
        </View>
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        statusBarTranslucent
        animationType="none"
        onRequestClose={close}
      >
        <Pressable
          onPress={close}
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel="Close list"
        />
        {anchor ? (
          <View
            style={[
              {
                position: 'absolute',
                left: anchor.x,
                width: anchor.width,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.primary,
                borderRadius: radius.md,
                padding: 6,
              },
              shadow(colors.shadow, 'lg'),
              place,
            ]}
          >
            {withSearch ? (
              <ThemedInput
                compact
                placeholder="Search"
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                inputStyle={{ backgroundColor: colors.surface }}
                containerStyle={{ marginBottom: 6 }}
              />
            ) : null}
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
            >
              {shown.length === 0 ? (
                <Text
                  style={{
                    ...font(13, '500'),
                    color: colors.textMuted,
                    paddingVertical: 12,
                    textAlign: 'center',
                  }}
                >
                  No match
                </Text>
              ) : null}
              {shown.map(option => {
                const selected = option === value;
                return (
                  <TouchableOpacity
                    key={option}
                    onPress={() => {
                      onChange(option);
                      close();
                    }}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className="flex-row items-center justify-between"
                    style={{
                      minHeight: 40,
                      paddingHorizontal: 10,
                      borderRadius: radius.sm,
                      backgroundColor: selected
                        ? colors.primarySoft
                        : 'transparent',
                    }}
                  >
                    <Text
                      style={{
                        ...font(13.5, selected ? '700' : '500'),
                        color: selected
                          ? colors.primaryDark
                          : colors.textPrimary,
                      }}
                    >
                      {option}
                    </Text>
                    {selected ? (
                      <Check
                        size={16}
                        color={colors.primaryDark}
                        strokeWidth={2.6}
                      />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        ) : null}
      </Modal>
    </View>
  );
}
