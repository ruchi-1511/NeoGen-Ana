import React, { useState, useCallback } from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import {
  Trash2,
  LogOut,
  Lock,
  TriangleAlert,
  CircleHelp,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, shadow } from '../../utils/theme';
import { SheetBackdrop } from '../layout/SheetHeader';
import KeyboardAvoider from '../layout/KeyboardAvoider';

const ICONS = {
  delete: Trash2,
  signout: LogOut,
  lock: Lock,
  warning: TriangleAlert,
  question: CircleHelp,
};

// Only a dialog with an input has to move out of the keyboard's way.
const Lift = ({ on, children }) =>
  on ? <KeyboardAvoider style={FULL}>{children}</KeyboardAvoider> : children;
const FULL = { flex: 1 };

/**
 * "Are you sure?" dialog: centered soft round icon, title, message, then Cancel and a soft confirm
 * button (same look as the Add Appointment button). `tone` is `danger` (red: delete, sign out) or
 * `primary` (blue). `icon` is `delete | signout | lock | warning | question`. Tapping outside or
 * Cancel closes it. `children` (an input, say) sit under the message, and the card then stays
 * above the keyboard.
 */
export default function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  icon,
  onConfirm,
  onCancel,
  children,
}) {
  const { colors } = useTheme();
  const danger = tone === 'danger';
  const accent = danger ? colors.error : colors.primary;
  const Icon = ICONS[icon] || (danger ? TriangleAlert : CircleHelp);

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Lift on={Boolean(children)}>
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.overlay, paddingHorizontal: 28 }}
      >
        <SheetBackdrop onPress={onCancel} />
        <View
          style={[
            {
              width: '100%',
              maxWidth: 340,
              padding: 20,
              borderRadius: radius.xl,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
            },
            shadow(colors.shadow, 'lg'),
          ]}
        >
          <View
            style={{
              alignSelf: 'center',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: 24,
              marginBottom: 14,
              backgroundColor: colors.tint(accent, 0.14),
            }}
          >
            <Icon size={24} color={accent} strokeWidth={2.4} />
          </View>
          <Text
            style={{
              ...font(18, '700'),
              textAlign: 'center',
              color: colors.textPrimary,
            }}
          >
            {title}
          </Text>
          {message ? (
            <Text
              style={{
                ...font(14, '400'),
                lineHeight: 20,
                marginTop: 6,
                textAlign: 'center',
                color: colors.textSecondary,
              }}
            >
              {message}
            </Text>
          ) : null}
          {children ? <View style={{ marginTop: 16 }}>{children}</View> : null}
          <View className="flex-row" style={{ gap: 10, marginTop: 22 }}>
            <TouchableOpacity
              onPress={onCancel}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              className="flex-1 items-center justify-center"
              style={{
                minHeight: 46,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.surface,
              }}
            >
              <Text style={{ ...font(14, '700'), color: colors.textPrimary }}>
                {cancelLabel}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              className="flex-1 items-center justify-center"
              style={[
                {
                  minHeight: 46,
                  borderRadius: radius.md,
                  borderWidth: 1.5,
                  borderColor: accent,
                  backgroundColor: danger
                    ? colors.errorSoft
                    : colors.primaryLight,
                },
                shadow(accent, 'sm'),
              ]}
            >
              <Text
                numberOfLines={1}
                style={{
                  ...font(14, '700'),
                  color: danger ? colors.error : colors.primaryDark,
                }}
              >
                {confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      </Lift>
    </Modal>
  );
}

/**
 * `const { confirm, dialog } = useConfirm();` render `{dialog}` once in the screen, then
 * `confirm({ title, message, confirmLabel, tone, icon, onConfirm })` opens it.
 */
export function useConfirm() {
  const [options, setOptions] = useState(null);
  const close = useCallback(() => setOptions(null), []);
  const confirm = useCallback(next => setOptions(next), []);
  const dialog = (
    <ConfirmDialog
      visible={Boolean(options)}
      {...options}
      onCancel={close}
      onConfirm={() => {
        const run = options?.onConfirm;
        close();
        run?.();
      }}
    />
  );
  return { confirm, dialog };
}
