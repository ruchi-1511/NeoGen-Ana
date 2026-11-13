import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  Mail,
  Phone,
  AtSign,
  UserCog,
  User,
  // Change-password section (commented out for now): Lock, KeyRound, Eye, EyeOff, ShieldCheck
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import AppHeader from '../components/AppHeader';
import FormHero from '../components/FormHero';
import FormHeading from '../components/FormHeading';
import RoleSelector from '../components/RoleSelector';
import ChipGroup from '../components/ChipGroup';
import ThemedInput from '../components/ThemedInput';
import DateField from '../components/DateField';
import PrimaryButton from '../components/PrimaryButton';

// Same fields as Create User. Email and user name are read-only when editing
// (as in the old admin panel); the password is changed in its own section.
const SPECIALITIES = [
  'Anesthesiology',
  'Cardiac Anesthesia',
  'Pediatric Anesthesia',
  'Neuro Anesthesia',
  'Obstetric Anesthesia',
  'Pain Management',
];

const SAMPLE_USER = {
  firstName: 'Hiren',
  lastName: 'Patel',
  role: 'Doctor',
  email: 'hiren.patel@suriyahospital.com',
  mobileNum: '98200 11223',
  dob: '04 Aug 1985',
  userName: 'hpatel',
};

export default function UpdateUserScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const user = route.params?.user || SAMPLE_USER;

  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    mobileNum: user.mobileNum.replace(/\s/g, ''),
    dob: user.dob,
  });
  const [specialities, setSpecialities] = useState(['Anesthesiology']);
  // const [pwd, setPwd] = useState({ oldPassword: '', newPassword: '' });
  // const [showPassword, setShowPassword] = useState(false);

  const setField = key => value => setForm(prev => ({ ...prev, [key]: value }));
  // const setPwdField = key => value => setPwd(prev => ({ ...prev, [key]: value }));
  const toggleSpeciality = name =>
    setSpecialities(prev =>
      prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name],
    );

  const goToTeam = () => navigation.navigate('Team');
  // const handleChangePassword = () => {
  //   setPwd({ oldPassword: '', newPassword: '' });
  //   goToTeam();
  // };

  const initials = `${form.firstName.trim()[0] || ''}${
    form.lastName.trim()[0] || ''
  }`.toUpperCase();

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader title="Update User" onBack={goToTeam} />

        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <FormHero
              icon={UserCog}
              initials={initials}
              badge={`${(form.role || 'USER').toUpperCase()} ACCOUNT`}
              title={
                `${form.firstName} ${form.lastName}`.trim() || 'Update user'
              }
              subtitle={user.email}
            />

            <View style={{ paddingHorizontal: 24, paddingTop: 12 }}>
              <FormHeading title="Personal details" />
              <View className="flex-row" style={{ gap: 10 }}>
                <View className="flex-1">
                  <ThemedInput
                    kind="name"
                    label="First Name"
                    uppercaseLabel
                    strongIcon
                    iconTone="warning"
                    marginBottom={10}
                    leftIcon={User}
                    value={form.firstName}
                    onChangeText={setField('firstName')}
                    placeholder="First"
                  />
                </View>
                <View className="flex-1">
                  <ThemedInput
                    kind="name"
                    label="Last Name"
                    uppercaseLabel
                    strongIcon
                    iconTone="info"
                    marginBottom={10}
                    leftIcon={User}
                    value={form.lastName}
                    onChangeText={setField('lastName')}
                    placeholder="Last"
                  />
                </View>
              </View>

              <RoleSelector value={form.role} onChange={setField('role')} />

              <ThemedInput
                kind="email"
                label="Email"
                uppercaseLabel
                iconTone="closed"
                leftIcon={Mail}
                value={user.email}
                editable={false}
              />
              <ThemedInput
                kind="username"
                label="User Name"
                uppercaseLabel
                strongIcon
                iconTone="secondary"
                marginBottom={10}
                leftIcon={AtSign}
                value={user.userName}
                editable={false}
              />
              <ThemedInput
                kind="phone"
                label="Mobile Number"
                uppercaseLabel
                strongIcon
                iconTone="warning"
                marginBottom={10}
                leftIcon={Phone}
                value={form.mobileNum}
                onChangeText={setField('mobileNum')}
                placeholder="10 digit number"
              />
              <DateField
                slash
                notFuture
                yearButtons
                label="Date Of Birth"
                strongIcon
                iconTone="closed"
                marginBottom={10}
                value={form.dob}
                onChange={setField('dob')}
                placeholder="DD/MM/YYYY"
              />

              <FormHeading
                title="Speciality"
                note={
                  specialities.length
                    ? `${specialities.length} selected`
                    : 'Optional'
                }
              />
              <ChipGroup
                options={SPECIALITIES}
                selected={specialities}
                onToggle={toggleSpeciality}
              />

              <View className="flex-row" style={{ marginTop: 16, gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <PrimaryButton
                    title="Cancel"
                    variant="secondary"
                    size="md"
                    onPress={goToTeam}
                  />
                </View>
                <View style={{ flex: 2 }}>
                  <PrimaryButton
                    title="Update User"
                    variant="soft"
                    size="md"
                    icon={UserCog}
                    onPress={goToTeam}
                  />
                </View>
              </View>

              {/* Change password section (commented out for now)
              <View style={{ marginTop: 12 }}>
                <FormHeading title="Change password" />
                <ThemedInput
                  label="Old Password"
                  uppercaseLabel
                  strongIcon iconTone="warning"
                marginBottom={10}
                  leftIcon={Lock}
                  value={pwd.oldPassword}
                  onChangeText={setPwdField('oldPassword')}
                  placeholder="Old password"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <ThemedInput
                  label="New Password"
                  uppercaseLabel
                  strongIcon iconTone="info"
                marginBottom={10}
                  leftIcon={KeyRound}
                  rightIcon={showPassword ? EyeOff : Eye}
                  onRightIconPress={() => setShowPassword(prev => !prev)}
                  rightIconLabel={showPassword ? 'Hide passwords' : 'Show passwords'}
                  value={pwd.newPassword}
                  onChangeText={setPwdField('newPassword')}
                  placeholder="New password"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <PrimaryButton
                  title="Change Password"
                  variant="secondary"
                  size="md"
                  icon={ShieldCheck}
                  onPress={handleChangePassword}
                />
              </View>
              */}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
