import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  required,
  checkEmail,
  checkPhone,
  compactErrors,
  hasErrors,
} from '../../utils/validators';
import { getUsers, getCreditHistory } from '../../api/endpoints';
import { displayDate, creditBalance } from '../../utils/apiMappers';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import SafeAreaView from '../../components/layout/SafeArea';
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
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import AppHeader from '../../components/layout/AppHeader';
import FormHero from '../../components/ui/FormHero';
import PrimaryButton from '../../components/ui/PrimaryButton';
import DateField from '../../components/form/DateField';
import StatCard from '../../components/ui/StatCard';
import OptionGroup from '../../components/form/OptionGroup';
import { EmptyState } from '../../components/ui/SectionCard';
import { Row, Field, Panel } from '../procedure/common/formKit';
import AppStatusBar from '../../components/layout/AppStatusBar';
import KeyboardAvoider from '../../components/layout/KeyboardAvoider';
import { countLabel } from '../../utils/names';

const EMPTY_DOCTOR = {
  firstName: '',
  lastName: '',
  email: '',
  mobileNum: '',
  dob: '',
  hospital: '',
  package: '',
  credits: 0,
};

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
  const { user } = useAuth();
  const [form, setForm] = useState({
    ...EMPTY_DOCTOR,
    email: (user && user.email) || '',
    hospital: (user && user.hospital && user.hospital.name) || '',
    package: (user && user.hospital && user.hospital.package) || '',
  });
  const [creditHistory, setCreditHistory] = useState([]);
  const [saved, setSaved] = useState(false);

  // The doctor's own record comes from the hospital user list; credits from the credit history.
  useFocusEffect(
    useCallback(() => {
      getUsers()
        .then(users => {
          const me = users.find(
            u => user && u.userName === user.userName,
          );
          if (me) {
            setForm(prev => ({
              ...prev,
              firstName: me.firstName || '',
              lastName: me.lastName || '',
              email: me.userEmail || prev.email,
              mobileNum: me.mobileNum || '',
              dob: me.DOB
                ? String(me.DOB).slice(0, 10).split('-').reverse().join('/')
                : prev.dob,
            }));
          }
        })
        .catch(() => {});
      getCreditHistory()
        .then(history => {
          setCreditHistory(
            history.map((h, i) => ({
              id: i,
              credits: h.credits,
              date: displayDate(h.date) || String(h.date || ''),
            })),
          );
          setForm(prev => ({ ...prev, credits: creditBalance(history) }));
        })
        .catch(() => {});
    }, [user]),
  );

  const [errors, setErrors] = useState({});
  const toast = useToast();

  const setField = key => value => {
    setForm(prev => ({ ...prev, [key]: value }));
    setSaved(false);
    setErrors(prev => (prev[key] ? { ...prev, [key]: '' } : prev));
  };

  // The API has no endpoint for a doctor to edit their own record yet, so Save only checks the form.
  const handleSave = () => {
    const found = compactErrors({
      firstName: required(form.firstName, 'First name'),
      lastName: required(form.lastName, 'Last name'),
      email: checkEmail(form.email),
      mobileNum: checkPhone(form.mobileNum),
    });
    setErrors(found);
    if (hasErrors(found)) {
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaved(true);
    toast.info('Profile changes are kept on this screen only for now.');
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

        <KeyboardAvoider>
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
                    error={errors.firstName}
                  />
                  <Field
                    kind="name"
                    label="Last Name"
                    placeholder="Last name"
                    value={form.lastName}
                    onChangeText={setField('lastName')}
                    error={errors.lastName}
                  />
                </Row>
                <Row>
                  <Field
                    kind="email"
                    label="Email"
                    placeholder="doctor@hospital.com"
                    value={form.email}
                    onChangeText={setField('email')}
                    error={errors.email}
                  />
                </Row>
                <Row marginBottom={0}>
                  <Field
                    kind="phone"
                    label="Mobile Number"
                    placeholder="10 digit number"
                    value={form.mobileNum}
                    onChangeText={setField('mobileNum')}
                    error={errors.mobileNum}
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
                note={countLabel(creditHistory.length, 'top-up')}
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
                {creditHistory.length === 0 ? (
                  <EmptyState message="No credit history" />
                ) : (
                  creditHistory.map((item, index) => (
                    <View
                      key={item.id}
                      className="flex-row items-center justify-between"
                      style={{
                        paddingVertical: 10,
                        borderBottomWidth:
                          index === creditHistory.length - 1 ? 0 : 1,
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
                onPress={handleSave}
              />
            </View>
          </ScrollView>
        </KeyboardAvoider>
      </SafeAreaView>
    </View>
  );
}
