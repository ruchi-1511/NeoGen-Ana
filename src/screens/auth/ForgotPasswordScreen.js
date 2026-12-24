import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import SafeAreaView from '../../components/layout/SafeArea';
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  User,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { forgotPassword } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { checkEmail } from '../../utils/validators';
import ThemedInput from '../../components/form/ThemedInput';
import PrimaryButton from '../../components/ui/PrimaryButton';
import { AccentBar } from '../../components/layout/SheetHeader';
import ResetSentCard from './ResetSentCard';
import ForgotHeroBackgroundSvg from '../../components/illustrations/ForgotHeroBackgroundSvg';
import typography from '../../utils/typography';
import { radius } from '../../utils/theme';
import AppStatusBar from '../../components/layout/AppStatusBar';
import BrandLogo from '../../components/ui/BrandLogo';
import LoadingOverlay from '../../components/feedback/LoadingOverlay';
import KeyboardAvoider from '../../components/layout/KeyboardAvoider';

export default function ForgotPasswordScreen({ navigation }) {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();

  const [email, setEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [error, setError] = useState('');
  const toast = useToast();

  const handleResetRequest = async () => {
    const found = checkEmail(email);
    setError(found);
    if (found) {
      toast.error(found);
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(email.trim(), userName.trim());
      toast.success('Reset link sent. Check your inbox.');
      setSubmitted(true);
    } catch (e) {
      toast.error(
        e.status === 404
          ? 'Password reset is not available yet. Please contact your hospital administrator.'
          : e.message || 'Could not send the reset link.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    } else if (navigation?.navigate) {
      navigation.navigate('Login');
    }
  };

  // 16:9 banner aspect ratio matching the artwork
  const heroHeight = Math.round(width * (9 / 16));

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />

      {/* Top Header with Back Button and Logo */}
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.surface }}>
        <View
          className="flex-row items-center justify-between"
          style={{
            paddingHorizontal: 16,
            paddingTop: 10,
            paddingBottom: 8,
          }}
        >
          <TouchableOpacity
            onPress={handleBackToLogin}
            accessibilityRole="button"
            accessibilityLabel="Back to login"
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: colors.surfaceAlt,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ArrowLeft size={18} color={colors.primaryDark} strokeWidth={2.4} />
          </TouchableOpacity>

          <BrandLogo width={150} height={40} />

          {/* Spacer to keep logo centered */}
          <View style={{ width: 36, height: 36 }} />
        </View>
      </SafeAreaView>

      <KeyboardAvoider>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 36 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Hero Banner (Specialized Credential Recovery Artwork) */}
          <View
            className="items-center justify-center w-full"
            style={{ height: heroHeight, backgroundColor: colors.surface }}
          >
            <ForgotHeroBackgroundSvg width={width} height={heroHeight} />
            <Image
              source={
                isDark
                  ? require('../../assets/images/anesthesia-forgot-hero-dark.png')
                  : require('../../assets/images/anesthesia-forgot-hero.png')
              }
              className="absolute top-0 left-0 w-full h-full"
              fadeDuration={0}
              resizeMode="contain"
            />
          </View>

          {/* Form / Content Container */}
          <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
            {!submitted ? (
              <>
                {/* Heading & Subtitle */}
                <View style={{ marginBottom: 20 }}>
                  <Text
                    style={[
                      typography.h1,
                      {
                        color: colors.textPrimary,
                        letterSpacing: 0.5,
                        fontSize: 27,
                        lineHeight: 35,
                      },
                    ]}
                  >
                    FORGOT PASSWORD
                  </Text>

                  <AccentBar marginBottom={8} />

                  <Text
                    style={[typography.body, { color: colors.textSecondary }]}
                  >
                    Enter your registered email address to receive recovery
                    instructions.
                  </Text>
                </View>

                {/* Form Input - Email Only */}
                <ThemedInput
                  kind="email"
                  large
                  label="Email Address"
                  uppercaseLabel
                  strongIcon
                  iconTone="warning"
                  leftIcon={Mail}
                  value={email}
                  onChangeText={text => {
                    setEmail(text);
                    if (error) setError('');
                  }}
                  error={error}
                  placeholder="Enter your email address"
                  autoCapitalize="none"
                  autoComplete="email"
                  containerStyle={{ marginBottom: 16 }}
                />

                <ThemedInput
                  kind="username"
                  large
                  label="Username (optional)"
                  uppercaseLabel
                  strongIcon
                  iconTone="info"
                  leftIcon={User}
                  value={userName}
                  onChangeText={setUserName}
                  placeholder="If your account has more users"
                  autoCapitalize="none"
                  autoComplete="username"
                  containerStyle={{ marginBottom: 16 }}
                />

                {/* Clinical Security Hint */}
                <View
                  className="flex-row items-start"
                  style={{
                    backgroundColor: colors.infoSoft,
                    borderWidth: 1,
                    borderColor: colors.infoBorder,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    borderRadius: radius.md,
                    marginBottom: 20,
                  }}
                >
                  <ShieldCheck
                    size={16}
                    color={colors.primaryDark}
                    strokeWidth={2.4}
                    style={{ marginRight: 8, marginTop: 2 }}
                  />
                  <Text
                    style={[
                      typography.caption,
                      { color: colors.primaryDark, flex: 1, lineHeight: 18 },
                    ]}
                  >
                    A secure reset link will be dispatched to your registered
                    email address. For urgent shift access, contact your
                    hospital.
                  </Text>
                </View>

                {/* Submit Button */}
                <PrimaryButton
                  title="Send Reset Link"
                  variant="soft"
                  size="lg"
                  icon={ArrowRight}
                  iconPosition="right"
                  loading={loading}
                  onPress={handleResetRequest}
                  style={{ borderRadius: radius.md }}
                />

                {/* Back to Login Link */}
                <TouchableOpacity
                  onPress={handleBackToLogin}
                  accessibilityRole="button"
                  accessibilityLabel="Back to login"
                  activeOpacity={0.7}
                  hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
                  className="flex-row items-center justify-center"
                  style={{ marginTop: 20, paddingVertical: 8 }}
                >
                  <ArrowLeft
                    size={15}
                    color={colors.primaryDark}
                    strokeWidth={2.4}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    style={[typography.bodyBold, { color: colors.primaryDark }]}
                  >
                    Back to Login
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              /* Success Confirmation Card */
              <ResetSentCard
                email={email}
                onReturn={handleBackToLogin}
                onResend={() => setSubmitted(false)}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoider>
      <LoadingOverlay visible={loading} message="Sending reset link" />
    </View>
  );
}
