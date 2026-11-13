import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyRound, Eye, EyeOff, Check } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import AppHeader from '../components/AppHeader';
import FormHero from '../components/FormHero';
import PrimaryButton from '../components/PrimaryButton';
import { useConfirm } from '../components/ConfirmDialog';
import { Row, Field, Panel } from './preop/shared';
import AppStatusBar from '../components/AppStatusBar';

/** Old / new / confirm password form, opened from My Profile. Design only: Update just confirms. */
export default function ChangePasswordScreen({ navigation }) {
  const { colors } = useTheme();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);
  const { confirm, dialog } = useConfirm();

  const goBack = () => navigation.navigate('Profile');
  const edit = setter => value => {
    setter(value);
    setDone(false);
  };
  const ShowIcon = show ? EyeOff : Eye;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />
      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader
          title="Change Password"
          subtitle="Account security"
          onBack={goBack}
        />

        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <FormHero
              icon={KeyRound}
              badge="SECURITY"
              title="Update your password"
              subtitle="Use at least 6 characters you do not use anywhere else."
            />

            <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
              <Panel title="Password" icon={KeyRound} tone="secondary" large>
                <Row>
                  <Field
                    label="Old Password"
                    placeholder="Enter old password"
                    value={oldPassword}
                    onChangeText={edit(setOldPassword)}
                    secureTextEntry={!show}
                    autoCapitalize="none"
                  />
                </Row>
                <Row>
                  <Field
                    label="New Password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChangeText={edit(setNewPassword)}
                    secureTextEntry={!show}
                    autoCapitalize="none"
                  />
                </Row>
                <Row>
                  <Field
                    label="Confirm Password"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChangeText={edit(setConfirmPassword)}
                    secureTextEntry={!show}
                    autoCapitalize="none"
                  />
                </Row>
                <TouchableOpacity
                  onPress={() => setShow(prev => !prev)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={
                    show ? 'Hide passwords' : 'Show passwords'
                  }
                  className="flex-row items-center self-start"
                  style={{ minHeight: 44, gap: 8 }}
                >
                  <ShowIcon
                    size={16}
                    color={colors.primaryDark}
                    strokeWidth={2.4}
                  />
                  <Text
                    style={{ ...font(13, '700'), color: colors.primaryDark }}
                  >
                    {show ? 'Hide passwords' : 'Show passwords'}
                  </Text>
                </TouchableOpacity>
              </Panel>

              <View className="flex-row" style={{ gap: 8 }}>
                <View className="flex-1">
                  <PrimaryButton
                    title="Cancel"
                    variant="outline"
                    size="md"
                    onPress={goBack}
                  />
                </View>
                <View className="flex-1">
                  <PrimaryButton
                    title={done ? 'Updated' : 'Update'}
                    variant="soft"
                    size="md"
                    icon={done ? Check : undefined}
                    onPress={() =>
                      confirm({
                        title: 'Change password?',
                        message:
                          'Use the new password the next time you log in.',
                        confirmLabel: 'Change',
                        tone: 'primary',
                        onConfirm: () => setDone(true),
                      })
                    }
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        {dialog}
      </SafeAreaView>
    </View>
  );
}
