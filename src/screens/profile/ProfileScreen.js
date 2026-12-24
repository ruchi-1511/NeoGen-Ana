import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { getUsers, getCreditHistory, checkCredits } from '../../api/endpoints';
import {
  creditBalance,
  mapCreditHistory,
  creditChangeLabel,
  mapCreditCheck,
} from '../../utils/apiMappers';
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
  KeyRound,
  ChevronRight,
  Palette,
  Activity,
  Wallet,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import AppHeader from '../../components/layout/AppHeader';
import FormHero from '../../components/ui/FormHero';
import StatCard, { StatRow } from '../../components/ui/StatCard';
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
  credits: '–',
};

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const TEXT_SIZE_OPTIONS = [
  { value: 'small', label: 'Small' },
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Large' },
];

const ACCOUNT_LINKS = [
  { route: 'ChangePassword', label: 'Change Password', icon: KeyRound },
];

export default function ProfileScreen({ navigation }) {
  const { colors, preference, setPreference, textSize, setTextSize } = useTheme();
  const { user } = useAuth();
  const [form, setForm] = useState({
    ...EMPTY_DOCTOR,
    email: (user && user.email) || '',
    hospital: (user && user.hospital && user.hospital.name) || '',
    package: (user && user.hospital && user.hospital.package) || '',
  });
  const [creditHistory, setCreditHistory] = useState([]);
  // Total / used / left from the server's credit check; null until it answers (then only the
  // top-up history's balance shows).
  const [creditCheck, setCreditCheck] = useState(null);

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
          setCreditHistory(mapCreditHistory(history));
          setForm(prev => ({
            ...prev,
            credits: creditBalance(history, user && user.hospital && user.hospital.credits),
          }));
        })
        .catch(() => {});
      checkCredits()
        .then(check => setCreditCheck(mapCreditCheck(check)))
        .catch(() => {});
    }, [user]),
  );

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
                note="Ask your hospital admin to change these details"
                icon={UserRound}
                tone="warning"
                large
              >
                <Row>
                  <Field label="First Name" value={form.firstName} placeholder="–" editable={false} />
                  <Field label="Last Name" value={form.lastName} placeholder="–" editable={false} />
                </Row>
                <Row>
                  <Field label="Email" value={form.email} placeholder="–" editable={false} />
                </Row>
                <Row marginBottom={0}>
                  <Field label="Mobile Number" value={form.mobileNum} placeholder="–" editable={false} />
                  <Field label="Date Of Birth" value={form.dob} placeholder="–" editable={false} />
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
                {/* A row, as on the Dashboard: StatCard is flex-1, which in a column could squash it flat. */}
                <StatRow
                  values={
                    creditCheck
                      ? [creditCheck.total, creditCheck.used, creditCheck.remaining]
                      : [form.credits]
                  }
                  style={{ marginBottom: 12 }}
                >
                  {creditCheck ? (
                    <>
                      <StatCard
                        value={creditCheck.total}
                        label="Total"
                        icon={Coins}
                        tone="secondary"
                      />
                      <StatCard value={creditCheck.used} label="Used" icon={Activity} tone="info" />
                      <StatCard
                        value={creditCheck.remaining}
                        label="Left"
                        icon={Wallet}
                        tone={creditCheck.sufficient ? 'closed' : 'error'}
                      />
                    </>
                  ) : (
                    <StatCard
                      value={form.credits}
                      label="Total credit"
                      icon={Coins}
                      tone="secondary"
                    />
                  )}
                </StatRow>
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
                        {creditChangeLabel(item.change)}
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
                />
                <OptionGroup
                  label="Text size"
                  options={TEXT_SIZE_OPTIONS}
                  value={textSize}
                  onChange={next => setTextSize(next || textSize)}
                  marginBottom={0}
                />
              </Panel>
            </View>
          </ScrollView>
        </KeyboardAvoider>
      </SafeAreaView>
    </View>
  );
}
