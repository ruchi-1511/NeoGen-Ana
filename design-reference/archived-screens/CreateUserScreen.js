import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Mail,
  Phone,
  AtSign,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  User,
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

// Fields and roles follow the old admin panel's Create User page.
const SPECIALITIES = [
  'Anesthesiology',
  'Cardiac Anesthesia',
  'Pediatric Anesthesia',
  'Neuro Anesthesia',
  'Obstetric Anesthesia',
  'Pain Management',
];

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  role: '',
  userEmail: '',
  mobileNum: '',
  dob: '',
  userName: '',
  password: '',
};

export default function CreateUserScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();

  const [form, setForm] = useState(EMPTY_FORM);
  const [specialities, setSpecialities] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

  const setField = key => value => setForm(prev => ({ ...prev, [key]: value }));
  const toggleSpeciality = name =>
    setSpecialities(prev =>
      prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name],
    );

  const goToTeam = () => navigation.navigate('Team');
  const handleAdd = () => {
    setForm(EMPTY_FORM);
    setSpecialities([]);
    goToTeam();
  };

  const initials = `${form.firstName.trim()[0] || ''}${
    form.lastName.trim()[0] || ''
  }`.toUpperCase();
  const fullName = `${form.firstName} ${form.lastName}`.trim();

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader title="Create User" onBack={goToTeam} />

        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <FormHero
              icon={UserPlus}
              initials={initials}
              badge="NEW TEAM MEMBER"
              title={fullName || 'Add a team member'}
              subtitle={
                form.role
                  ? `${form.role} account`
                  : 'Create an Admin or Doctor login for your hospital.'
              }
            />

            <View style={{ paddingHorizontal: 24, paddingTop: 12 }}>
              <FormHeading title="Personal details" />
              <View className="flex-row" style={{ gap: 10 }}>
                <View className="flex-1">
                  <ThemedInput
                    kind="name"
                    label="First Name *"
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
                    label="Last Name *"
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
                label="Email *"
                uppercaseLabel
                strongIcon
                iconTone="secondary"
                marginBottom={10}
                leftIcon={Mail}
                value={form.userEmail}
                onChangeText={setField('userEmail')}
                placeholder="name@hospital.com"
                autoCapitalize="none"
              />
              <ThemedInput
                kind="phone"
                label="Mobile Number *"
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

              <FormHeading title="Login details" />
              <ThemedInput
                kind="username"
                label="User Name *"
                uppercaseLabel
                strongIcon
                iconTone="warning"
                marginBottom={10}
                leftIcon={AtSign}
                value={form.userName}
                onChangeText={setField('userName')}
                placeholder="Choose a user name"
                autoCapitalize="none"
              />
              <ThemedInput
                label="Password *"
                uppercaseLabel
                strongIcon
                iconTone="info"
                marginBottom={10}
                leftIcon={Lock}
                rightIcon={showPassword ? EyeOff : Eye}
                onRightIconPress={() => setShowPassword(prev => !prev)}
                rightIconLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
                value={form.password}
                onChangeText={setField('password')}
                placeholder="Enter a password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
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
                    title="Add User"
                    variant="soft"
                    size="md"
                    icon={UserPlus}
                    onPress={handleAdd}
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
