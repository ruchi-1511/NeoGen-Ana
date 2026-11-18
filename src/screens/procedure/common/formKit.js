import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ChevronUp, ChevronDown } from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import { toneColors } from '../../../utils/toneColors';
import ThemedInput from '../../../components/form/ThemedInput';
import IconBadge from '../../../components/ui/IconBadge';
import { OnTintContext } from '../../../components/form/OptionGroup';

export const YES_NO = ['Yes', 'No'];

// Tones cycled by Panels (stat card colors; the plain success green is left out).
export const PANEL_TONES = ['warning', 'info', 'secondary', 'closed'];

/** `t('KEY')` -> text input props, `o('KEY')` -> OptionGroup props, both bound to the screen's data. */
export const bindText = (data, set) => key => ({
  value: data[key] || '',
  onChangeText: value => set(key, value),
});

export const bindOption = (data, set) => key => ({
  value: data[key] || '',
  onChange: value => set(key, value),
});

/** Side-by-side fields; every child gets equal width. */
export function Row({ children, marginBottom = 10, alignEnd = false }) {
  // `alignEnd`: when one label wraps to two lines, the fields still line up at the bottom.
  return (
    <View
      className="flex-row"
      style={{ gap: 10, marginBottom, alignItems: alignEnd ? 'flex-end' : 'stretch' }}
    >
      {React.Children.map(children, child =>
        child ? <View className="flex-1">{child}</View> : null,
      )}
    </View>
  );
}

/** Dense bordered field for numeric and short entries: white fill, same corner as the tall inputs. */
export function Field({ inputStyle, ...props }) {
  const { colors } = useTheme();
  return (
    <ThemedInput
      compact
      inputStyle={[
        { backgroundColor: colors.surface, borderRadius: radius.md },
        inputStyle,
      ]}
      {...props}
    />
  );
}

/**
 * Card on a procedure form: tone header with a divider and a white body. The default size is the
 * item card (under a Yes/No answer or an Add button, optional right-side action).
 * `large` makes it a collapsible section card: stat card style icon badge, bigger title,
 * chevron toggle and a divider under the header.
 */
export function Panel({
  title,
  note,
  icon: Icon,
  tone = 'info',
  right,
  large = false,
  children,
}) {
  const { colors } = useTheme();
  const toneStyle = toneColors(colors, tone);
  const [open, setOpen] = useState(true);

  const body = (
    <OnTintContext.Provider value={{ ...toneStyle, colorful: true }}>
      <View
        style={{
          paddingHorizontal: 12,
          paddingTop: 12,
          paddingBottom: 12,
        }}
      >
        {children}
      </View>
    </OnTintContext.Provider>
  );

  if (large) {
    return (
      <View
        style={{
          marginBottom: 12,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: toneStyle.border,
          // Body is a lighter wash of the tone; only the header carries the full tone fill.
          backgroundColor: colors.surface,
        }}
      >
        <View
          className="flex-row items-center"
          style={{
            paddingHorizontal: 12,
            paddingVertical: 12,
            backgroundColor: toneStyle.bg,
            borderTopLeftRadius: radius.lg - 1,
            borderTopRightRadius: radius.lg - 1,
            borderBottomLeftRadius: open ? 0 : radius.lg - 1,
            borderBottomRightRadius: open ? 0 : radius.lg - 1,
            borderBottomWidth: open ? 1 : 0,
            borderBottomColor: toneStyle.border,
          }}
        >
          {Icon ? (
            <View style={{ marginRight: 12 }}>
              <IconBadge icon={Icon} tone={tone} size={32} iconSize={16} />
            </View>
          ) : null}
          <View className="flex-1" style={{ paddingRight: 8 }}>
            <Text
              numberOfLines={1}
              style={{ ...font(16, '700'), color: colors.textPrimary }}
            >
              {title}
            </Text>
            {note ? (
              <Text
                style={{
                  ...font(11.5, '600'),
                  color: colors.textSecondary,
                  marginTop: 1,
                }}
              >
                {note}
              </Text>
            ) : null}
          </View>
          {right}
          <TouchableOpacity
            onPress={() => setOpen(prev => !prev)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={`${open ? 'Collapse' : 'Expand'} ${title}`}
            accessibilityState={{ expanded: open }}
            hitSlop={{ top: 9, bottom: 9, left: 9, right: 9 }}
            className="items-center justify-center"
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              borderWidth: 1,
              borderColor: toneStyle.border,
              backgroundColor: colors.surface,
            }}
          >
            {open ? (
              <ChevronUp size={14} color={toneStyle.color} strokeWidth={2.6} />
            ) : (
              <ChevronDown
                size={14}
                color={toneStyle.color}
                strokeWidth={2.6}
              />
            )}
          </TouchableOpacity>
        </View>
        {open ? body : null}
      </View>
    );
  }

  // Item card: same recipe as the large card (tone header, divider, white body), smaller and fixed open.
  return (
    <View
      style={{
        marginBottom: 10,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: toneStyle.border,
        backgroundColor: colors.surface,
      }}
    >
      <View
        className="flex-row items-center justify-between"
        style={{
          paddingHorizontal: 12,
          paddingVertical: 10,
          backgroundColor: toneStyle.bg,
          borderTopLeftRadius: radius.md - 1,
          borderTopRightRadius: radius.md - 1,
          borderBottomWidth: 1,
          borderBottomColor: toneStyle.border,
        }}
      >
        <View
          className="flex-row items-center flex-1"
          style={{ paddingRight: 8 }}
        >
          {Icon ? (
            <View style={{ marginRight: 10 }}>
              <IconBadge icon={Icon} tone={tone} size={28} iconSize={15} />
            </View>
          ) : null}
          <Text
            numberOfLines={1}
            style={{ ...font(14, '700'), color: colors.textPrimary }}
          >
            {title}
          </Text>
        </View>
        {right}
      </View>
      {body}
    </View>
  );
}

/** Multi-line note field: same white compact look as Field, taller. */
export function NoteField({ inputStyle, ...props }) {
  return (
    <Field multiline inputStyle={[{ minHeight: 64 }, inputStyle]} {...props} />
  );
}
