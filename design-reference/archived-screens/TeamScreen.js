import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Users,
  Stethoscope,
  ShieldCheck,
  Coins,
  Pencil,
  Phone,
  Cake,
  Plus,
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import { radius, shadow } from '../utils/theme';
import { withAlpha, tint } from '../utils/colors';
import AppHeader from '../components/AppHeader';
import SectionCard, { EmptyState } from '../components/SectionCard';
import SearchBar from '../components/SearchBar';
import FilterChip from '../components/FilterChip';
import StatusPill from '../components/StatusPill';
import StatCard from '../components/StatCard';

// Sample data. Fields follow the old admin panel's View Profile page
// (hospital info, user list, credit history).
const HOSPITAL = {
  firstName: 'Suriya',
  lastName: 'Hospital',
  email: 'admin@suriyahospital.com',
  package: 'Premium',
  credits: 120,
};

const USERS = [
  {
    id: 1,
    firstName: 'Suriya',
    lastName: 'Admin',
    userName: 'Admin',
    email: 'admin@suriyahospital.com',
    role: 'Admin',
    mobileNum: '98765 43210',
    dob: '12 Mar 1982',
  },
  {
    id: 2,
    firstName: 'Hiren',
    lastName: 'Patel',
    userName: 'hpatel',
    email: 'hiren.patel@suriyahospital.com',
    role: 'Doctor',
    mobileNum: '98200 11223',
    dob: '04 Aug 1985',
  },
  {
    id: 3,
    firstName: 'Riya',
    lastName: 'Joshi',
    userName: 'rjoshi',
    email: 'riya.joshi@suriyahospital.com',
    role: 'Doctor',
    mobileNum: '99887 76655',
    dob: '21 Jan 1990',
  },
  {
    id: 4,
    firstName: 'Sanjay',
    lastName: 'Mehta',
    userName: 'smehta',
    email: 'sanjay.mehta@suriyahospital.com',
    role: 'Doctor',
    mobileNum: '91234 56780',
    dob: '30 Nov 1978',
  },
];

const CREDIT_HISTORY = [
  { id: 1, credits: 50, date: '18 Oct 2026, 10:42:11' },
  { id: 2, credits: 20, date: '02 Sep 2026, 15:08:45' },
  { id: 3, credits: 100, date: '14 Jun 2026, 09:30:02' },
  { id: 4, credits: 25, date: '03 Mar 2026, 12:15:37' },
];

const TABS = ['User List', 'Credit History'];
const ROLE_TONE = { Admin: 'secondary', Doctor: 'info' };

// Avatars reuse the stat card colors (tile fill, border, icon color), cycling per row.
const AVATAR_TONES = ['warning', 'info', 'secondary', 'closed'];

const avatarColors = (colors, index) => {
  const tone = AVATAR_TONES[index % AVATAR_TONES.length];
  if (tone === 'closed') {
    return {
      bg: colors.closedBg,
      border: withAlpha(colors.closed, 0.45),
      color: colors.closed,
    };
  }
  return {
    bg: tint(colors[tone], 0.07),
    border: tint(colors[tone], 0.45),
    color: colors[tone],
  };
};

const initialsOf = user =>
  `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();

export default function TeamScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();

  const [activeTab, setActiveTab] = useState('User List');
  const [query, setQuery] = useState('');

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return USERS;
    return USERS.filter(u =>
      [u.firstName, u.lastName, u.userName, u.email, u.role, u.mobileNum].some(
        value => value.toLowerCase().includes(q),
      ),
    );
  }, [query]);

  const filteredHistory = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CREDIT_HISTORY;
    return CREDIT_HISTORY.filter(
      h => String(h.credits).includes(q) || h.date.toLowerCase().includes(q),
    );
  }, [query]);

  const doctorCount = USERS.filter(u => u.role === 'Doctor').length;
  const adminCount = USERS.filter(u => u.role === 'Admin').length;
  const isUsersTab = activeTab === 'User List';

  const iconBox = {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.infoSoft,
    borderWidth: 1,
    borderColor: colors.infoBorder,
  };

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader title="Team" />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Hero (same banner as Dashboard) ────────────────── */}
          <View
            style={[
              {
                marginHorizontal: 16,
                marginTop: 16,
                padding: 16,
                borderRadius: radius.xl,
                backgroundColor: colors.primarySoft,
                borderWidth: 1,
                borderColor: colors.primaryBorder,
              },
              shadow(colors.primary, 'md'),
            ]}
          >
            <View
              className="flex-row items-center self-start"
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.closedBorder,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: radius.pill,
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  marginRight: 6,
                  backgroundColor: colors.closed,
                }}
              />
              <Text
                style={{
                  ...font(10.5, '700'),
                  color: colors.closed,
                  letterSpacing: 0.3,
                }}
              >
                {HOSPITAL.package.toUpperCase()} PACKAGE
              </Text>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-1" style={{ paddingRight: 12 }}>
                <Text
                  style={{
                    ...font(22, '700'),
                    color: colors.textPrimary,
                    letterSpacing: -0.3,
                  }}
                >
                  {HOSPITAL.firstName} {HOSPITAL.lastName}
                </Text>
                <Text
                  style={{
                    ...font(12.5, '400'),
                    color: colors.textSecondary,
                    marginTop: 4,
                  }}
                >
                  {HOSPITAL.email}
                </Text>
              </View>

              <View
                className="items-center justify-center"
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  borderWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: colors.primaryBorder,
                  backgroundColor: colors.surface,
                }}
              >
                <View
                  className="items-center justify-center"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: colors.primary,
                    borderWidth: 2,
                    borderColor: withAlpha(colors.surface, 0.75),
                  }}
                >
                  <Users
                    size={20}
                    color={colors.textOnPrimary}
                    strokeWidth={2.6}
                  />
                </View>
                <View
                  className="absolute"
                  style={{
                    top: -8,
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.primaryBorder,
                    paddingHorizontal: 6,
                    borderRadius: radius.sm,
                  }}
                >
                  <Text style={{ ...font(8.5, '700'), color: colors.primary }}>
                    {String(USERS.length).padStart(2, '0')} users
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* ── Stats (same tiles as Dashboard) ────────────────── */}
          <View
            className="flex-row"
            style={{ marginHorizontal: 16, marginTop: 12, gap: 8 }}
          >
            <StatCard
              value={USERS.length}
              label="Users"
              icon={Users}
              tone="warning"
            />
            <StatCard
              value={adminCount}
              label="Admins"
              icon={ShieldCheck}
              tone="secondary"
            />
            <StatCard
              value={doctorCount}
              label="Doctors"
              icon={Stethoscope}
              tone="info"
            />
            <StatCard
              value={HOSPITAL.credits}
              label="Credits"
              icon={Coins}
              tone="success"
            />
          </View>

          {/* ── User list / credit history ─────────────────────── */}
          <SectionCard
            title={isUsersTab ? 'Team Members' : 'Credit History'}
            subtitle={
              isUsersTab
                ? `${filteredUsers.length} found`
                : `${filteredHistory.length} found • Total credit ${HOSPITAL.credits}`
            }
            actionLabel={isUsersTab ? 'Add User' : undefined}
            onActionPress={
              isUsersTab ? () => navigation.navigate('CreateUser') : undefined
            }
            toolbar={
              <View style={{ gap: 8 }}>
                <SearchBar
                  value={query}
                  onChangeText={setQuery}
                  placeholder={
                    isUsersTab
                      ? 'Search name, role, email...'
                      : 'Search credit or date...'
                  }
                />
                <View className="flex-row" style={{ gap: 6 }}>
                  {TABS.map(tab => (
                    <FilterChip
                      soft
                      key={tab}
                      label={tab}
                      selected={activeTab === tab}
                      onPress={() => {
                        setActiveTab(tab);
                        setQuery('');
                      }}
                    />
                  ))}
                </View>
              </View>
            }
          >
            {isUsersTab ? (
              filteredUsers.length === 0 ? (
                <EmptyState message="No users found" />
              ) : (
                filteredUsers.map((user, index) => {
                  const isLast = index === filteredUsers.length - 1;
                  const avatar = avatarColors(colors, index);
                  return (
                    <View
                      key={user.id}
                      className="flex-row items-center justify-between"
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        borderBottomWidth: isLast ? 0 : 1,
                        borderBottomColor: colors.divider,
                      }}
                    >
                      <View
                        className="items-center justify-center"
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 20,
                          marginRight: 12,
                          backgroundColor: avatar.bg,
                          borderWidth: 1,
                          borderColor: avatar.border,
                        }}
                      >
                        <Text
                          style={{ ...font(14, '700'), color: avatar.color }}
                        >
                          {initialsOf(user)}
                        </Text>
                      </View>

                      <View className="flex-1" style={{ paddingRight: 8 }}>
                        <Text
                          numberOfLines={1}
                          style={{
                            ...font(14, '700'),
                            color: colors.textPrimary,
                          }}
                        >
                          {user.firstName} {user.lastName} •{' '}
                          <Text
                            style={{
                              ...font(14, '600'),
                              color: colors.primary,
                            }}
                          >
                            {user.userName}
                          </Text>
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{
                            ...font(12, '400'),
                            color: colors.textSecondary,
                            marginTop: 2,
                          }}
                        >
                          {user.email}
                        </Text>
                        <View
                          className="flex-row items-center"
                          style={{ marginTop: 4 }}
                        >
                          <Phone
                            size={12}
                            color={colors.textMuted}
                            style={{ marginRight: 4 }}
                          />
                          <Text
                            style={{
                              ...font(11.5, '600'),
                              color: colors.textSecondary,
                            }}
                          >
                            {user.mobileNum}
                          </Text>
                          <Cake
                            size={12}
                            color={colors.textMuted}
                            style={{ marginLeft: 10, marginRight: 4 }}
                          />
                          <Text
                            style={{
                              ...font(11.5, '600'),
                              color: colors.textSecondary,
                            }}
                          >
                            {user.dob}
                          </Text>
                        </View>
                      </View>

                      <View className="items-end" style={{ gap: 8 }}>
                        <View style={{ alignSelf: 'flex-end' }}>
                          <StatusPill
                            label={user.role}
                            tone={ROLE_TONE[user.role]}
                          />
                        </View>
                        {user.userName !== 'Admin' ? (
                          <TouchableOpacity
                            onPress={() =>
                              navigation.navigate('UpdateUser', { user })
                            }
                            activeOpacity={0.7}
                            accessibilityRole="button"
                            accessibilityLabel={`Edit ${user.firstName} ${user.lastName}`}
                            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                            className="items-center justify-center"
                            style={iconBox}
                          >
                            <Pencil
                              size={14}
                              color={colors.primaryDark}
                              strokeWidth={2.4}
                            />
                          </TouchableOpacity>
                        ) : (
                          <View style={{ height: 32 }} />
                        )}
                      </View>
                    </View>
                  );
                })
              )
            ) : filteredHistory.length === 0 ? (
              <EmptyState message="No credit history found" />
            ) : (
              filteredHistory.map((entry, index) => {
                const isLast = index === filteredHistory.length - 1;
                return (
                  <View
                    key={entry.id}
                    className="flex-row items-center justify-between"
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderBottomWidth: isLast ? 0 : 1,
                      borderBottomColor: colors.divider,
                    }}
                  >
                    <View
                      className="flex-row items-center flex-1"
                      style={{ paddingRight: 8 }}
                    >
                      <View
                        className="items-center justify-center"
                        style={{
                          ...iconBox,
                          backgroundColor: colors.closedBg,
                          borderColor: colors.closedBorder,
                          marginRight: 12,
                        }}
                      >
                        <Plus
                          size={16}
                          color={colors.closed}
                          strokeWidth={2.6}
                        />
                      </View>
                      <View className="flex-1">
                        <Text
                          style={{
                            ...font(14, '700'),
                            color: colors.textPrimary,
                          }}
                        >
                          {entry.credits} credits added
                        </Text>
                        <Text
                          style={{
                            ...font(12, '400'),
                            color: colors.textSecondary,
                            marginTop: 2,
                          }}
                        >
                          {entry.date}
                        </Text>
                      </View>
                    </View>
                    <StatusPill label={`+${entry.credits}`} tone="success" />
                  </View>
                );
              })
            )}
          </SectionCard>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
