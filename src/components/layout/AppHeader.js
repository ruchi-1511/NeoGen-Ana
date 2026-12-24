import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { Menu, ChevronLeft } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import StatusPill from '../ui/StatusPill';
import SyncBanner from '../feedback/SyncBanner';
import HeaderDecor from './HeaderDecor';

/** 44px square icon button used in the header (menu, notifications...). */
export function HeaderIconButton({ onPress, accessibilityLabel, children }) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      style={{
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: colors.surfaceAlt,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </TouchableOpacity>
  );
}

/**
 * Top bar: menu button (opens the drawer) or, with `onBack`, a back button;
 * centered title with optional subtitle (`badge` = { label, tone } puts a slim status pill to its right), and a right-side slot.
 * `decor`: faint medical artwork behind the title, 'pattern' (default, main screens), 'plus' (case screens) or 'none'.
 */
function HeaderBar({ title, subtitle, right, onBack, badge, decor = 'pattern' }) {
  const { colors } = useTheme();
  const navigation = useNavigation();

  const handleOpenDrawer = () => {
    if (navigation?.dispatch) {
      navigation.dispatch(DrawerActions.openDrawer());
    }
  };

  return (
    <View
      className="flex-row items-center justify-between"
      style={{
        minHeight: 58,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
        backgroundColor: colors.surface,
      }}
    >
      {/* Drawn first so the buttons and the title sit on top of it. */}
      <HeaderDecor kind={decor} />
      {onBack ? (
        <HeaderIconButton onPress={onBack} accessibilityLabel="Go back">
          <ChevronLeft size={22} color={colors.primaryDark} strokeWidth={2.4} />
        </HeaderIconButton>
      ) : (
        <HeaderIconButton
          onPress={handleOpenDrawer}
          accessibilityLabel="Open navigation drawer"
        >
          <Menu size={20} color={colors.primaryDark} strokeWidth={2.4} />
        </HeaderIconButton>
      )}

      {/* Title is centered on the screen regardless of what sits on the right. */}
      <View
        pointerEvents="none"
        className="absolute items-center justify-center"
        style={{ left: 64, right: 64, top: 0, bottom: 0 }}
      >
        <Text
          numberOfLines={1}
          style={{ ...font(17, '700'), color: colors.textPrimary }}
        >
          {title}
        </Text>
        {subtitle || badge ? (
          <View className="flex-row items-center" style={{ gap: 6 }}>
            {subtitle ? (
              <Text
                numberOfLines={1}
                style={{ ...font(11, '500'), color: colors.textSecondary, flexShrink: 1 }}
              >
                {subtitle}
              </Text>
            ) : null}
            {badge ? (
              <StatusPill label={badge.label} tone={badge.tone} dot bordered compact />
            ) : null}
          </View>
        ) : null}
      </View>

      {right || <View style={{ width: 38, height: 38 }} />}
    </View>
  );
}

/** The top bar, with the offline / sync banner under it when there is something to say. */
export default function AppHeader(props) {
  return (
    <>
      <HeaderBar {...props} />
      <SyncBanner />
    </>
  );
}
