import React from 'react';
import { Modal, View, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import HeartbeatLoader from './HeartbeatLoader';
import typography from '../utils/typography';
import { radius, shadow } from '../utils/theme';
import { withAlpha } from '../utils/colors';

/**
 * Full-screen "please wait" layer with the ECG loader. Blocks touches and the
 * Android back button while visible. Use it for API calls (Signing in, Saving).
 */
export default function LoadingOverlay({ visible, message = 'Please wait...' }) {
  const { colors } = useTheme();

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}}
    >
      <View
        accessibilityViewIsModal
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: withAlpha(colors.background, 0.85) }}
      >
        <View
          className="items-center"
          style={[
            {
              minWidth: 200,
              maxWidth: 260,
              paddingVertical: 24,
              paddingHorizontal: 24,
              borderRadius: radius.lg,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
            },
            shadow(colors.shadow, 'md'),
          ]}
        >
          <HeartbeatLoader size="lg" />
          <Text
            accessibilityLiveRegion="polite"
            style={[
              typography.bodyBold,
              { color: colors.textSecondary, marginTop: 12, textAlign: 'center' },
            ]}
          >
            {message}
          </Text>
        </View>
      </View>
    </Modal>
  );
}
