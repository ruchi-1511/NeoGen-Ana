import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch } from 'react-native';
import SafeAreaView from '../layout/SafeArea';
import {
  LayoutDashboard,
  FileText,
  ChevronRight,
  CalendarCheck,
  UserRound,
  LogOut,
  X,
  Building2,
  Moon,
  Sun,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useSync } from '../../context/SyncContext';
import { STAGES } from '../../navigation/stages';
import { DrawerRow } from './DrawerItem';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import { initialsOf, roleLabel } from '../../utils/names';
import { useConfirm } from '../feedback/ConfirmDialog';
import useLeaveGuard from '../../hooks/useLeaveGuard';
import useCreditGate from '../../hooks/useCreditGate';
import OfflineCard from './OfflineCard';
import LoadingOverlay from '../feedback/LoadingOverlay';
import { useDrawerStatus } from '@react-navigation/drawer';
import { Plus as PlusIcon, Pill, Stethoscope } from 'lucide-react-native';
import { DecorLayer, FloatingSet } from '../ui/MedicalDecor';

// Right half of the drawer header, around the name (the close button and hospital bar sit on top).
const DRAWER_DECOR = [
  { icon: PlusIcon, size: 14, place: { right: 62, top: 10 }, delay: 0 },
  { icon: Stethoscope, size: 18, place: { right: 100, top: 46 }, delay: 3000 },
  { icon: Pill, size: 14, place: { right: 22, top: 52 }, delay: 1000 },
  { icon: PlusIcon, size: 10, place: { right: 140, top: 14 }, delay: 4000 },
];

// Drawer row that owns each screen, so the highlight follows the current route.
const ROUTE_ITEM = {
  Dashboard: 'dashboard',
  Home: 'dashboard',
  ProcedureList: 'dashboard',
  SyncStatus: 'dashboard',
  Notifications: 'dashboard',
  Appointment: 'appointment',
  Profile: 'profile',
  ChangePassword: 'profile',
  ...Object.fromEntries(STAGES.map(stage => [stage.route, 'procedure'])),
  MonitoringGraph: 'procedure',
};

export default function AppDrawerContent(props) {
  const { navigation, state } = props;
  const { colors, isDark, setPreference } = useTheme();
  const { confirm, dialog } = useConfirm();
  const { guard, dialog: leaveDialog } = useLeaveGuard();
  const drawerOpen = useDrawerStatus() === 'open';

  const currentRoute = state?.routes?.[state?.index];
  const currentRouteName = currentRoute?.name;
  const [activeItem, setActiveItem] = useState('dashboard');
  const { startCase } = useCase();
  // The Procedure row always starts a new procedure, which needs a credit (as New Procedure).
  const credit = useCreditGate();
  const { user, signOut, displayName, profile } = useAuth();
  const toast = useToast();
  const { items: waitingChanges } = useSync();

  useEffect(() => {
    if (ROUTE_ITEM[currentRouteName]) {
      setActiveItem(ROUTE_ITEM[currentRouteName]);
    }
  }, [currentRouteName]);

  const handleItemPress = itemId => {
    setActiveItem(itemId);
    navigation.closeDrawer();
    if (itemId === 'procedure') {
      // Always a new procedure (an existing case is opened from the Dashboard or All Procedures).
      // Unsaved entries ask first; `from: undefined` keeps the menu button. Out of credits: the toast,
      // then the Dashboard, whose Start New Procedure card shows the paused strip.
      guard(() =>
        credit.gate(
          () => {
            startCase();
            navigation.navigate('PreOperative', { tab: 0, from: undefined, prev: undefined });
          },
          () => {
            setActiveItem('dashboard');
            navigation.navigate('Dashboard');
          },
        ),
      );
    } else if (itemId === 'dashboard') {
      // Leaving a step with entries that are not saved asks first.
      guard(() => {
        if (navigation.jumpTo) {
          navigation.jumpTo('Dashboard');
        } else {
          navigation.navigate('Dashboard');
        }
      });
    } else if (itemId === 'appointment') {
      // Clears any back arrow left from the Dashboard shortcut.
      guard(() => navigation.navigate('Appointment', { from: undefined }));
    } else if (itemId === 'profile') {
      guard(() => {
        if (navigation.jumpTo) {
          navigation.jumpTo('Profile');
        } else {
          navigation.navigate('Profile');
        }
      });
    }
  };

  const handleLogout = () =>
    confirm({
      title: 'Sign out?',
      message: waitingChanges.length
        ? `${waitingChanges.length} ${
            waitingChanges.length === 1 ? 'change is' : 'changes are'
          } not synced yet. They stay on this phone and are sent after you sign in again.`
        : 'You will need to log in again to continue.',
      confirmLabel: 'Sign out',
      icon: 'signout',
      onConfirm: () => {
        signOut();
        toast.info('You have been signed out.');
        navigation.closeDrawer();
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      },
    });

  return (
    <SafeAreaView
      edges={['top']}
      style={{ flex: 1, backgroundColor: colors.surface }}
    >
      {/* ── Professional Clinician Header ───────────────── */}
      <View
        style={{
          paddingHorizontal: 18,
          paddingTop: 16,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: colors.divider,
          backgroundColor: colors.surfaceAlt,
        }}
      >
        {/* Faint medical pattern behind the doctor card, moving only while the drawer is open. */}
        <DecorLayer>
          <FloatingSet items={DRAWER_DECOR} color={colors.primary} active={drawerOpen} />
        </DecorLayer>
        <View
          className="flex-row items-center justify-between"
          style={{ marginBottom: 14 }}
        >
          {/* Clinician Avatar & Info */}
          <View
            className="flex-row items-center flex-1"
            style={{ marginRight: 10 }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                position: 'relative',
                marginRight: 12,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{ ...font(15.5, '700'), color: colors.textOnPrimary }}
                >
                  {initialsOf(displayName) || 'Dr'}
                </Text>
              </View>
              {/* Active Duty Indicator Dot */}
              <View
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: colors.closed,
                  borderWidth: 2,
                  borderColor: colors.surfaceAlt,
                }}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={{
                  ...font(15.5, '700'),
                  color: colors.textPrimary,
                }}
              >
                {displayName || 'Doctor'}
              </Text>
              {roleLabel(profile && profile.role) ? (
                <Text
                  numberOfLines={1}
                  style={{
                    ...font(12, '500'),
                    color: colors.textSecondary,
                    marginTop: 1,
                  }}
                >
                  {roleLabel(profile.role)}
                </Text>
              ) : null}
              {profile && profile.userEmail ? (
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={{
                    ...font(11, '600'),
                    color: colors.textMuted,
                    marginTop: 1,
                  }}
                >
                  {profile.userEmail}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Close Drawer Button */}
          <TouchableOpacity
            onPress={() => navigation.closeDrawer()}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Close navigation drawer"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={16} color={colors.textSecondary} strokeWidth={2.4} />
          </TouchableOpacity>
        </View>

        {/* Hospital Facility & Active Shift Bar */}
        <View
          className="flex-row items-center justify-between"
          style={{
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: radius.md,
          }}
        >
          <View
            className="flex-row items-center flex-1"
            style={{ marginRight: 8 }}
          >
            <Building2
              size={16}
              color={colors.primary}
              strokeWidth={2.2}
              style={{ marginRight: 6 }}
            />
            <Text
              numberOfLines={1}
              style={{ ...font(14, '700'), color: colors.textPrimary }}
            >
              {(user && user.hospital && user.hospital.name) || 'Hospital'}
            </Text>
          </View>

          <View className="flex-row items-center">
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 3.5,
                backgroundColor: colors.closed,
                marginRight: 6,
              }}
            />
            <Text style={{ ...font(12.5, '700'), color: colors.closed }}>
              OT Complex
            </Text>
          </View>
        </View>
      </View>

      {/* ── Navigation Menu List ────────────────────────── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 8 }}
      >
        {/* Work offline: state, changes kept on the phone, and the way back online. */}
        <OfflineCard
          onOpenSync={() => {
            navigation.closeDrawer();
            navigation.navigate('SyncStatus');
          }}
        />

        <DrawerRow
          label="Dashboard"
          icon={LayoutDashboard}
          active={activeItem === 'dashboard'}
          onPress={() => handleItemPress('dashboard')}
        />

        <DrawerRow
          label="Procedure"
          icon={FileText}
          active={activeItem === 'procedure'}
          onPress={() => handleItemPress('procedure')}
          style={{ marginTop: 2 }}
        />

        <DrawerRow
          label="Appointment"
          icon={CalendarCheck}
          active={activeItem === 'appointment'}
          onPress={() => handleItemPress('appointment')}
          style={{ marginTop: 2 }}
        />

        <DrawerRow
          label="My Profile"
          icon={UserRound}
          active={activeItem === 'profile'}
          onPress={() => handleItemPress('profile')}
          style={{ marginTop: 2 }}
        />
      </ScrollView>

      {/* ── Drawer Footer: theme switch and Sign Out ────── */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 14,
          borderTopWidth: 1,
          borderTopColor: colors.divider,
          backgroundColor: colors.surface,
        }}
      >
        <View
          className="flex-row items-center justify-between"
          style={{
            paddingBottom: 8,
            marginBottom: 8,
            borderBottomWidth: 1,
            borderBottomColor: colors.divider,
          }}
        >
          <View className="flex-row items-center">
            {isDark ? (
              <Moon
                size={18}
                color={colors.primaryDark}
                strokeWidth={2.4}
                style={{ marginRight: 12 }}
              />
            ) : (
              <Sun
                size={18}
                color={colors.primaryDark}
                strokeWidth={2.4}
                style={{ marginRight: 12 }}
              />
            )}
            <Text style={{ ...font(13.5, '700'), color: colors.textPrimary }}>
              Dark Mode
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={on => setPreference(on ? 'dark' : 'light')}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.textOnPrimary}
            accessibilityRole="switch"
            accessibilityLabel="Dark mode"
            accessibilityState={{ checked: isDark }}
          />
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          className="flex-row items-center justify-between"
          style={{
            paddingVertical: 6,
          }}
        >
          <View className="flex-row items-center">
            <LogOut
              size={18}
              color={colors.error}
              strokeWidth={2.4}
              style={{ marginRight: 12 }}
            />
            <Text style={{ ...font(13.5, '700'), color: colors.error }}>
              Sign Out
            </Text>
          </View>

          <ChevronRight size={18} color={colors.error} strokeWidth={2.4} />
        </TouchableOpacity>
      </View>
      {dialog}
      {leaveDialog}
      <LoadingOverlay visible={credit.checking} message="Checking credits" />
    </SafeAreaView>
  );
}
