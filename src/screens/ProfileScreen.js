import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  UserRound,
  Building2,
  Coins,
  Save,
  Check,
  KeyRound,
  ChevronRight,
  Palette,
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import AppHeader from '../components/AppHeader';
import FormHero from '../components/FormHero';
import PrimaryButton from '../components/PrimaryButton';
import DateField from '../components/DateField';
import StatCard from '../components/StatCard';
import OptionGroup from '../components/OptionGroup';
import { EmptyState } from '../components/SectionCard';
import { Row, Field, Panel } from './preop/shared';
import AppStatusBar from '../components/AppStatusBar';

// Sample data. Fields follow the old panel's View Profile page (doctor information, credits).
const DOCTOR = {
  firstName: 'Suriya',
  lastName: 'Kumar',
  email: 'suriya@suriyahospital.com',
  mobileNum: '9876543210',
  dob: '12/03/1982',
  hospital: 'Suriya Hospital',
  package: 'Premium',
  credits: 120,
};

const CREDIT_HISTORY = [
  { id: 1, credits: 50, date: '18 Oct 2026, 10:42' },
  { id: 2, credits: 20, date: '02 Sep 2026, 15:08' },
  { id: 3, credits: 100, date: '14 Jun 2026, 09:30' },
  { id: 4, credits: 25, date: '03 Mar 2026, 12:15' },
];

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const ACCOUNT_LINKS = [
  { route: 'ChangePassword', label: 'Change Password', icon: KeyRound },
];

export default function ProfileScreen({ navigation }) {
  const { colors, preference, setPreference } = useTheme();
  const [form, setForm] = useState(DOCTOR);
  const [saved, setSaved] = useState(false);

  const setField = key => value => {
    setForm(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };
  const fullName = `${form.firstName} ${form.lastName}`.trim();
  const initials = `${form.firstName[0] || ''}${
    form.lastName[0] || ''
  }`.toUpperCase();

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />
      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader title="My Profile" subtitle="Doctor information" />

        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <FormHero
              icon={UserRound}
              initials={initials}
              badge="DOCTOR"
              title={fullName || 'Doctor'}
              subtitle={`${form.hospital} · ${form.package} package`}
            />

            <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
              <Panel
                title="Doctor information"
                icon={UserRound}
                tone="warning"
                large
              >
                <Row>
                  <Field
                    kind="name"
                    label="First Name"
                    placeholder="First name"
                    value={form.firstName}
                    onChangeText={setField('firstName')}
                  />
                  <Field
                    kind="name"
                    label="Last Name"
                    placeholder="Last name"
                    value={form.lastName}
                    onChangeText={setField('lastName')}
                  />
                </Row>
                <Row>
                  <Field
                    kind="email"
                    label="Email"
                    placeholder="doctor@hospital.com"
                    value={form.email}
                    onChangeText={setField('email')}
                  />
                </Row>
                <Row marginBottom={0}>
                  <Field
                    kind="phone"
                    label="Mobile Number"
                    placeholder="10 digit number"
                    value={form.mobileNum}
                    onChangeText={setField('mobileNum')}
                  />
                  <DateField
                    compact
                    slash
                    notFuture
                    yearButtons
                    label="Date Of Birth"
                    placeholder="DD/MM/YYYY"
                    value={form.dob}
                    onChange={setField('dob')}
                  />
                </Row>
              </Panel>

              <Panel title="Hospital" icon={Building2} tone="info" large>
                <Row marginBottom={0}>
                  <Field
                    label="Hospital Name"
                    value={form.hospital}
                    editable={false}
                  />
                  <Field
                    label="Package"
                    value={form.package}
                    editable={false}
                  />
                </Row>
              </Panel>

              <Panel
                title="Credits"
                note={`${CREDIT_HISTORY.length} top-ups`}
                icon={Coins}
                tone="secondary"
                large
              >
                <View style={{ marginBottom: 12 }}>
                  <StatCard
                    value={form.credits}
                    label="Total credit"
                    icon={Coins}
                    tone="secondary"
                  />
                </View>
                {CREDIT_HISTORY.length === 0 ? (
                  <EmptyState message="No credit history" />
                ) : (
                  CREDIT_HISTORY.map((item, index) => (
                    <View
                      key={item.id}
                      className="flex-row items-center justify-between"
                      style={{
                        paddingVertical: 10,
                        borderBottomWidth:
                          index === CREDIT_HISTORY.length - 1 ? 0 : 1,
                        borderBottomColor: colors.divider,
                      }}
                    >
                      <Text
                        style={{
                          ...font(13.5, '700'),
                          color: colors.textPrimary,
                        }}
                      >
                        +{item.credits} credits
                      </Text>
                      <Text
                        style={{
                          ...font(12, '600'),
                          color: colors.textSecondary,
                        }}
                      >
                        {item.date}
                      </Text>
                    </View>
                  ))
                )}
              </Panel>

              <Panel title="Account" icon={KeyRound} tone="closed" large>
                {ACCOUNT_LINKS.map((link, index) => (
                  <TouchableOpacity
                    key={link.route}
                    onPress={() => navigation.navigate(link.route)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={link.label}
                    className="flex-row items-center justify-between"
                    style={{
                      minHeight: 48,
                      borderBottomWidth:
                        index === ACCOUNT_LINKS.length - 1 ? 0 : 1,
                      borderBottomColor: colors.divider,
                    }}
                  >
                    <View className="flex-row items-center" style={{ gap: 10 }}>
                      <link.icon
                        size={18}
                        color={colors.primaryDark}
                        strokeWidth={2.2}
                      />
                      <Text
                        style={{
                          ...font(13.5, '700'),
                          color: colors.textPrimary,
                        }}
                      >
                        {link.label}
                      </Text>
                    </View>
                    <ChevronRight
                      size={18}
                      color={colors.textMuted}
                      strokeWidth={2.4}
                    />
                  </TouchableOpacity>
                ))}
              </Panel>

              <Panel title="Appearance" icon={Palette} tone="secondary" large>
                <OptionGroup
                  label="Theme"
                  options={THEME_OPTIONS}
                  value={preference}
                  onChange={next => setPreference(next || preference)}
                  marginBottom={0}
                />
              </Panel>

              <PrimaryButton
                title={saved ? 'Saved' : 'Save Changes'}
                variant="soft"
                size="md"
                icon={saved ? Check : Save}
                onPress={() => setSaved(true)}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
