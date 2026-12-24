import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import TutorialScreen from '../screens/onboarding/TutorialScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import ProcedureListScreen from '../screens/dashboard/ProcedureListScreen';
import SyncScreen from '../screens/sync/SyncScreen';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';
import AppointmentScreen from '../screens/appointments/AppointmentScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ChangePasswordScreen from '../screens/profile/ChangePasswordScreen';
import PreOperativeScreen from '../screens/procedure/preop/PreOperativeScreen';
import IntraOperativeScreen from '../screens/procedure/intraop/IntraOperativeScreen';
import RegionalAnesthesiaScreen from '../screens/procedure/regional/RegionalAnesthesiaScreen';
import GeneralAnesthesiaScreen from '../screens/procedure/general/GeneralAnesthesiaScreen';
import IntraOperativeDrugGivenScreen from '../screens/procedure/drugs/IntraOperativeDrugGivenScreen';
import IntraOperativeComplicationScreen from '../screens/procedure/complication/IntraOperativeComplicationScreen';
import DurationOfAnesthesiaScreen from '../screens/procedure/duration/DurationOfAnesthesiaScreen';
import PostOpCompManagementScreen from '../screens/procedure/postOpComplications/PostOpCompManagementScreen';
import PostOpPainManagementScreen from '../screens/procedure/postOpPain/PostOpPainManagementScreen';
import RecoveryCriteriaScreen from '../screens/procedure/recovery/RecoveryCriteriaScreen';
import CommentAndCloseScreen from '../screens/procedure/commentClose/CommentAndCloseScreen';
import MonitoringGraphScreen from '../screens/procedure/monitoring/MonitoringGraphScreen';
import PreviewScreen from '../screens/procedure/preview/PreviewScreen';
import AppDrawerContent from '../components/navigation/AppDrawerContent';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { setSessionEndedHandler } from '../api/client';
import useSessionGuard from '../hooks/useSessionGuard';
import useReminders from '../hooks/useReminders';
import usePush from '../hooks/usePush';
import { getTutorialSeen } from '../utils/onboarding';

export const navigationRef = createNavigationContainerRef();

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const renderDrawerContent = props => <AppDrawerContent {...props} />;

function MainDrawerNavigator({ route }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(Math.round((width || 360) * 0.82), 320);
  const initialScreen =
    route?.params?.screen ||
    (route?.name === 'Appointment' ? 'Appointment' : 'Dashboard');

  return (
    <Drawer.Navigator
      initialRouteName={initialScreen}
      drawerContent={renderDrawerContent}
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: {
          width: drawerWidth,
        },
        overlayColor: colors.overlay,
        // The menu opens from the menu icon only (no edge swipe).
        swipeEnabled: false,
        // Screens out of sight do not redraw (opening a case used to redraw every visited stage: 9 s).
        // They catch up when shown again.
        freezeOnBlur: true,
      }}
    >
      <Drawer.Screen name="Dashboard" component={DashboardScreen} />
      <Drawer.Screen name="Home" component={DashboardScreen} />
      <Drawer.Screen name="ProcedureList" component={ProcedureListScreen} />
      <Drawer.Screen name="SyncStatus" component={SyncScreen} />
      <Drawer.Screen name="Notifications" component={NotificationsScreen} />
      <Drawer.Screen name="Appointment" component={AppointmentScreen} />
      <Drawer.Screen name="Profile" component={ProfileScreen} />
      <Drawer.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Drawer.Screen name="PreOperative" component={PreOperativeScreen} />
      <Drawer.Screen name="IntraOperative" component={IntraOperativeScreen} />
      <Drawer.Screen
        name="RegionalAnesthesia"
        component={RegionalAnesthesiaScreen}
      />
      <Drawer.Screen
        name="GeneralAnesthesia"
        component={GeneralAnesthesiaScreen}
      />
      <Drawer.Screen
        name="IntraOperativeDrugGiven"
        component={IntraOperativeDrugGivenScreen}
      />
      <Drawer.Screen
        name="IntraOperativeComplication"
        component={IntraOperativeComplicationScreen}
      />
      <Drawer.Screen
        name="DurationOfAnesthesia"
        component={DurationOfAnesthesiaScreen}
      />
      <Drawer.Screen
        name="PostOpCompManagement"
        component={PostOpCompManagementScreen}
      />
      <Drawer.Screen
        name="PostOpPainManagement"
        component={PostOpPainManagementScreen}
      />
      <Drawer.Screen
        name="RecoveryCriteria"
        component={RecoveryCriteriaScreen}
      />
      <Drawer.Screen name="CommentAndClose" component={CommentAndCloseScreen} />
      <Drawer.Screen name="MonitoringGraph" component={MonitoringGraphScreen} />
      <Drawer.Screen name="Preview" component={PreviewScreen} />
    </Drawer.Navigator>
  );
}

export default function AppNavigator({ onShown }) {
  const { colors, isDark } = useTheme();
  const { user, ready, signOut, updateUser } = useAuth();
  const [tutorialSeen, setTutorialSeen] = useState(null); // null until read from storage
  useEffect(() => {
    getTutorialSeen().then(setTutorialSeen);
  }, []);
  // Forced sign out (password changed, account off): once, to Login with the reason. Unsaved
  // entries and changes not uploaded yet stay on the phone.
  const ending = useRef(false);
  const token = user ? user.token : null;
  useEffect(() => {
    if (token) ending.current = false;
  }, [token]);
  const endSession = useCallback(
    reason => {
      if (ending.current) return;
      ending.current = true;
      signOut({ keepDrafts: true });
      if (navigationRef.isReady()) {
        navigationRef.reset({ index: 0, routes: [{ name: 'Login', params: { reason } }] });
      }
    },
    [signOut],
  );
  useEffect(() => {
    setSessionEndedHandler(endSession);
    return () => setSessionEndedHandler(null);
  }, [endSession]);
  useSessionGuard({
    user: ready && tutorialSeen !== null ? user : null,
    updateUser,
    onEnded: endSession,
  });
  // A tapped reminder opens its screen (waits a moment when the tap is what started the app).
  const openReminder = useCallback(screen => {
    const go = (tries = 0) => {
      if (navigationRef.isReady()) {
        navigationRef.navigate('MainDrawer', { screen });
      } else if (tries < 20) {
        setTimeout(() => go(tries + 1), 250);
      }
    };
    go();
  }, []);
  useReminders({ ready: ready && tutorialSeen !== null, open: openReminder });
  usePush({ ready: ready && tutorialSeen !== null, open: openReminder });
  // Screen / card backgrounds follow the palette so nothing flashes white in dark mode.
  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      primary: colors.primary,
      background: colors.surface,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.border,
      notification: colors.error,
    },
  };
  if (!ready || tutorialSeen === null) {
    return null; // the splash stays on screen
  }
  return (
    <NavigationContainer ref={navigationRef} theme={navTheme} onReady={onShown}>
      <Stack.Navigator
        initialRouteName={user ? 'MainDrawer' : tutorialSeen ? 'Login' : 'Tutorial'}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Tutorial" component={TutorialScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="MainDrawer" component={MainDrawerNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
