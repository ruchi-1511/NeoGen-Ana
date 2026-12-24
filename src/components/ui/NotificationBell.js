import React from 'react';
import { View, Text } from 'react-native';
import { Bell } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { HeaderIconButton } from '../layout/AppHeader';
import { font } from '../../utils/typography';

/** Header bell with the unread number on it (99+ at most). */
export default function NotificationBell({ count, onPress }) {
  const { colors } = useTheme();
  return (
    <HeaderIconButton
      accessibilityLabel={count ? `Notifications, ${count} unread` : 'Notifications'}
      onPress={onPress}
    >
      <Bell size={18} color={colors.textSecondary} strokeWidth={2.2} />
      {count ? (
        <View
          style={{
            position: 'absolute',
            top: -5,
            right: -5,
            minWidth: 17,
            height: 17,
            paddingHorizontal: 3,
            borderRadius: 9,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.error,
            borderWidth: 1,
            borderColor: colors.surface,
          }}
        >
          <Text style={{ ...font(9, '700'), color: colors.surface }}>
            {count > 99 ? '99+' : count}
          </Text>
        </View>
      ) : null}
    </HeaderIconButton>
  );
}
