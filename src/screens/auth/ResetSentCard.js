import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import PrimaryButton from '../../components/ui/PrimaryButton';
import typography, { font } from '../../utils/typography';
import { radius } from '../../utils/theme';

/** Confirmation card shown after a reset link is requested. */
export default function ResetSentCard({ email, onReturn, onResend }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        alignItems: 'center',
        paddingVertical: 24,
        paddingHorizontal: 16,
        backgroundColor: colors.surfaceAlt,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        marginTop: 8,
      }}
    >
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.closedBg,
          borderWidth: 1,
          borderColor: colors.closedBorder,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        <CheckCircle2 size={32} color={colors.closed} strokeWidth={2.6} />
      </View>

      <Text
        style={[
          typography.h2,
          {
            color: colors.textPrimary,
            textAlign: 'center',
            ...font(20, '700'),
            marginBottom: 8,
          },
        ]}
      >
        Reset Instructions Sent!
      </Text>

      <Text
        style={[
          typography.body,
          {
            color: colors.textSecondary,
            textAlign: 'center',
            lineHeight: 20,
            marginBottom: 16,
          },
        ]}
      >
        We have dispatched recovery steps and a verification code to:
      </Text>

      <View
        style={{
          paddingHorizontal: 14,
          paddingVertical: 6,
          backgroundColor: colors.infoSoft,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: colors.infoBorder,
          marginBottom: 24,
        }}
      >
        <Text
          style={{
            ...font(13, '700'),
            color: colors.primaryDark,
          }}
        >
          {email}
        </Text>
      </View>

      <PrimaryButton
        title="Return to Login"
        variant="primary"
        size="md"
        onPress={onReturn}
        style={{ width: '100%', borderRadius: radius.md }}
      />

      <TouchableOpacity
        onPress={onResend}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Resend reset link"
        hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
        style={{ marginTop: 16 }}
      >
        <Text style={[typography.label, { color: colors.textSecondary }]}>
          Didn't receive email?{' '}
          <Text style={{ color: colors.primaryDark }}>Resend</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}
