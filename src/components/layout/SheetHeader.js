import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { Plus } from 'lucide-react-native';
import { DecorLayer, FloatingIcon } from '../ui/MedicalDecor';

/** The two-tone accent bar (primary + accent) used under every heading. */
export function AccentBar({ marginTop = 6, marginBottom = 14 }) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center" style={{ marginTop, marginBottom }}>
      <View
        style={{
          width: 32,
          height: 4,
          borderRadius: 2,
          marginRight: 4,
          backgroundColor: colors.primary,
        }}
      />
      <View
        style={{
          width: 14,
          height: 4,
          borderRadius: 2,
          backgroundColor: colors.accent,
        }}
      />
    </View>
  );
}

/** Title with the accent bar under it, shared by every bottom sheet. */
export default function SheetHeader({ title, marginBottom = 14 }) {
  const { colors } = useTheme();
  return (
    <>
      <Text style={{ ...font(18, '700'), color: colors.textPrimary }}>
        {title}
      </Text>
      <AccentBar marginBottom={marginBottom} />
    </>
  );
}

/**
 * Two faint icons (a plus sign and `icon`) drifting near the top right of a bottom sheet, beside its
 * title. Put it first inside the sheet's container; `right` keeps clear of a close button.
 */
export function SheetDecor({ icon, right = 24 }) {
  const { colors } = useTheme();
  return (
    <DecorLayer style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
      <FloatingIcon icon={Plus} size={13} color={colors.primary} place={{ right, top: 16 }} />
      <FloatingIcon
        icon={icon}
        size={17}
        color={colors.primary}
        place={{ right: right + 28, top: 24 }}
        delay={2000}
      />
    </DecorLayer>
  );
}

/** Invisible layer behind a bottom sheet: tapping outside the sheet calls `onPress` (close). */
export function SheetBackdrop({ onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={StyleSheet.absoluteFill}
      accessibilityRole="button"
      accessibilityLabel="Close"
    />
  );
}

/**
 * Bottom padding for a bottom sheet: 24 px, or more when the phone has on-screen buttons or a
 * gesture bar, so the sheet's buttons never sit behind them.
 */
export function useSheetBottom() {
  const { bottom } = useSafeAreaInsets();
  return Math.max(24, bottom + 16);
}
