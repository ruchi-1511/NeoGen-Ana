import React from 'react';
import { useWindowDimensions } from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import TutorialScreen from '../screens/TutorialScreen';
import LoginScreen from '../screens/LoginScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import HomeScreen from '../screens/HomeScreen';
import AppointmentScreen from '../screens/AppointmentScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import PreOperativeScreen from '../screens/PreOperativeScreen';
import IntraOperativeScreen from '../screens/IntraOperativeScreen';
import RegionalAnesthesiaScreen from '../screens/RegionalAnesthesiaScreen';
import GeneralAnesthesiaScreen from '../screens/GeneralAnesthesiaScreen';
import IntraOperativeDrugGivenScreen from '../screens/IntraOperativeDrugGivenScreen';
import IntraOperativeComplicationScreen from '../screens/IntraOperativeComplicationScreen';
import DurationOfAnesthesiaScreen from '../screens/DurationOfAnesthesiaScreen';
import PostOpCompManagementScreen from '../screens/PostOpCompManagementScreen';
import PostOpPainManagementScreen from '../screens/PostOpPainManagementScreen';
import RecoveryCriteriaScreen from '../screens/RecoveryCriteriaScreen';
import CommentAndCloseScreen from '../screens/CommentAndCloseScreen';
import MonitoringGraphScreen from '../screens/MonitoringGraphScreen';
import PreviewScreen from '../screens/PreviewScreen';
import AppDrawerContent from '../components/AppDrawerContent';
import { useTheme } from '../context/ThemeContext';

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
      }}
    >
      <Drawer.Screen name="Dashboard" component={HomeScreen} />
      <Drawer.Screen name="Home" component={HomeScreen} />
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

export default function AppNavigator() {
  const { colors, isDark } = useTheme();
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
  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Tutorial"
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
