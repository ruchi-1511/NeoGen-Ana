import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import SafeAreaView from '../../components/layout/SafeArea';
import { KeyRound, Eye, EyeOff } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { changePassword } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  required,
  checkPassword,
  checkMatch,
  compactErrors,
  hasErrors,
} from '../../utils/validators';
import { font } from '../../utils/typography';
import AppHeader from '../../components/layout/AppHeader';
import FormHero from '../../components/ui/FormHero';
import PrimaryButton from '../../components/ui/PrimaryButton';
import { useConfirm } from '../../components/feedback/ConfirmDialog';
import { Row, Field, Panel } from '../procedure/common/formKit';
import AppStatusBar from '../../components/layout/AppStatusBar';
import KeyboardAvoider from '../../components/layout/KeyboardAvoider';

/** Old / new / confirm password form, opened from My Profile. A change signs the doctor out. */
export default function ChangePasswordScreen({ navigation }) {
  const { colors } = useTheme();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const { confirm, dialog } = useConfirm();
  const toast = useToast();
  const { signOut } = useAuth();

  const goBack = () => navigation.navigate('Profile');
  const edit = (key, setter) => value => {
    setter(value);
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const submit = () => {
    const found = compactErrors({
      oldPassword: required(oldPassword, 'Old password'),
      newPassword:
        checkPassword(newPassword, 'New password') ||
        (newPassword === oldPassword
          ? 'New password must be different from the old one'
          : ''),
      confirmPassword: confirmPassword
        ? checkMatch(confirmPassword, newPassword)
        : 'Confirm your new password',
    });
    setErrors(found);
    if (hasErrors(found)) {
      toast.error('Please fix the highlighted fields.');
      return;
    }
    confirm({
      title: 'Change password?',
      message: 'You will be signed out and need to log in with the new password.',
      confirmLabel: 'Change',
      tone: 'primary',
      onConfirm: async () => {
        try {
          await changePassword({ oldPassword, newPassword });
          toast.success('Password changed successfully.');
          // The server ends every login on a new password, this one too. Unsynced work is kept.
          signOut({ keepDrafts: true });
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login', params: { reason: 'password_changed' } }],
          });
        } catch (e) {
          toast.error(e.message || 'Could not change password.');
        }
      },
    });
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

        <KeyboardAvoider>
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
                    label="Old Password *"
                    placeholder="Enter old password"
                    value={oldPassword}
                    onChangeText={edit('oldPassword', setOldPassword)}
                    error={errors.oldPassword}
                    secureTextEntry={!show}
                    autoCapitalize="none"
                  />
                </Row>
                <Row>
                  <Field
                    label="New Password *"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChangeText={edit('newPassword', setNewPassword)}
                    error={errors.newPassword}
                    secureTextEntry={!show}
                    autoCapitalize="none"
                  />
                </Row>
                <Row>
                  <Field
                    label="Confirm Password *"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChangeText={edit('confirmPassword', setConfirmPassword)}
                    error={errors.confirmPassword}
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
                    title="Update"
                    variant="soft"
                    size="md"
                    onPress={submit}
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoider>
        {dialog}
      </SafeAreaView>
    </View>
  );
}
