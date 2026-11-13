import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Mail,
  User,
  Lock,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import ThemedInput from '../components/ThemedInput';
import PrimaryButton from '../components/PrimaryButton';
import LoginHeroBackgroundSvg from '../components/illustrations/LoginHeroBackgroundSvg';
import typography from '../utils/typography';
import { radius } from '../utils/theme';
import AppStatusBar from '../components/AppStatusBar';
import BrandLogo from '../components/BrandLogo';
import LoadingOverlay from '../components/LoadingOverlay';

export default function LoginScreen({ navigation }) {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();

  const [email, setEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (navigation?.navigate) {
        navigation.navigate('MainDrawer', { screen: 'Dashboard' });
      }
    }, 1500); // design only: long enough to see the loader
  };

  // 16:9 banner aspect ratio matching the artwork
  const heroHeight = Math.round(width * (9 / 16));

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />

      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.surface }}>
        <View
          className="items-center justify-center"
          style={{ paddingTop: 10, paddingBottom: 8 }}
        >
          <BrandLogo width={170} height={44} />
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 36 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Hero */}
          <View
            className="items-center justify-center w-full"
            style={{ height: heroHeight, backgroundColor: colors.surface }}
          >
            <LoginHeroBackgroundSvg width={width} height={heroHeight} />
            <Image
              source={
                isDark
                  ? require('../assets/images/anesthesia-clean-hero-dark.png')
                  : require('../assets/images/anesthesia-clean-hero.png')
              }
              className="absolute top-0 left-0 w-full h-full"
              fadeDuration={0}
              resizeMode="contain"
            />
          </View>

          {/* Form */}
          <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
            <View style={{ marginBottom: 20 }}>
              <Text
                style={[
                  typography.h1,
                  { color: colors.textPrimary, letterSpacing: 0.5 },
                ]}
              >
                LOGIN
              </Text>

              <View
                className="flex-row items-center"
                style={{ marginTop: 6, marginBottom: 8 }}
              >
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

              <Text style={[typography.body, { color: colors.textSecondary }]}>
                Sign in to manage perioperative anesthesia records
              </Text>
            </View>

            <ThemedInput
              kind="email"
              large
              label="Hospital Account (Email)"
              uppercaseLabel
              strongIcon
              iconTone="warning"
              leftIcon={Mail}
              value={email}
              onChangeText={setEmail}
              placeholder="doctor@hospital.com"
              autoCapitalize="none"
              autoComplete="email"
            />

            <ThemedInput
              kind="username"
              large
              label="Doctor / Staff Username"
              uppercaseLabel
              strongIcon
              iconTone="info"
              leftIcon={User}
              value={userName}
              onChangeText={setUserName}
              placeholder="Enter your username"
              autoCapitalize="none"
              autoComplete="username"
            />

            <ThemedInput
              large
              label="Password"
              uppercaseLabel
              strongIcon
              iconTone="secondary"
              leftIcon={Lock}
              rightIcon={showPassword ? EyeOff : Eye}
              rightIconLabel={showPassword ? 'Hide password' : 'Show password'}
              onRightIconPress={() => setShowPassword(prev => !prev)}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              autoComplete="password"
              containerStyle={{ marginBottom: 4 }}
            />

            <TouchableOpacity
              onPress={() => navigation?.navigate?.('ForgotPassword')}
              accessibilityRole="button"
              accessibilityLabel="Forgot password"
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              className="self-end"
              style={{ marginTop: 8, marginBottom: 8 }}
            >
              <Text
                style={[typography.bodyBold, { color: colors.primaryDark }]}
              >
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setRememberMe(prev => !prev)}
              activeOpacity={0.7}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: rememberMe }}
              accessibilityLabel="Remember this device for my shifts"
              className="flex-row items-center"
              style={{ marginBottom: 24 }}
            >
              <View
                className="items-center justify-center"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  borderWidth: 2,
                  marginRight: 10,
                  borderColor: rememberMe ? colors.primary : colors.textMuted,
                  backgroundColor: rememberMe ? colors.primary : colors.surface,
                }}
              >
                {rememberMe ? (
                  <Check
                    size={14}
                    color={colors.textOnPrimary}
                    strokeWidth={3}
                  />
                ) : null}
              </View>
              <Text
                style={[typography.bodyBold, { color: colors.textPrimary }]}
              >
                Remember this device for my shifts
              </Text>
            </TouchableOpacity>

            <PrimaryButton
              title="Login"
              variant="soft"
              size="lg"
              icon={ArrowRight}
              iconPosition="right"
              loading={loading}
              onPress={handleLogin}
              style={{ borderRadius: radius.md }}
            />

            {/* <View
              className="flex-row items-center justify-center"
              style={{ paddingVertical: 12 }}
            >
              <Text style={[typography.body, { color: colors.textSecondary }]}>
                Don't have an account?{' '}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Create account"
                hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
              >
                <Text
                  style={[typography.bodyBold, { color: colors.primaryDark }]}
                >
                  Create Account
                </Text>
              </TouchableOpacity>
            </View> */}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <LoadingOverlay visible={loading} message="Signing in..." />
    </View>
  );
}
