import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Bell, CalendarDays, CheckCheck, ClipboardList, DollarSign } from 'lucide-react-native';
import SafeAreaView from '../../components/layout/SafeArea';
import AppHeader from '../../components/layout/AppHeader';
import AppStatusBar from '../../components/layout/AppStatusBar';
import { EmptyState } from '../../components/ui/SectionCard';
import IconBadge from '../../components/ui/IconBadge';
import ToneButton from '../../components/ui/ToneButton';
import LoadingOverlay from '../../components/feedback/LoadingOverlay';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import usePullRefresh from '../../hooks/usePullRefresh';
import { useHardwareBack } from '../../navigation/flow';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../api/endpoints';
import { notificationScreen, notificationTime } from './notificationHelpers';
import { font } from '../../utils/typography';

const LOOKS = {
  Appointment: { icon: CalendarDays, tone: 'info' },
  ProcedureList: { icon: ClipboardList, tone: 'warning' },
  Profile: { icon: DollarSign, tone: 'secondary' },
};

function Row({ item, onPress }) {
  const { colors } = useTheme();
  const look = LOOKS[notificationScreen(item.type)] || { icon: Bell, tone: 'closed' };
  const unread = !item.isRead;
  return (
    <TouchableOpacity
      onPress={() => onPress(item)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${unread ? 'Unread. ' : ''}${item.title}`}
      style={{
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: unread ? colors.tint(colors.primary, 0.07) : colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
      }}
    >
      <IconBadge icon={look.icon} tone={look.tone} />
      <View style={{ flex: 1 }}>
        <Text style={{ ...font(14, unread ? '700' : '600'), color: colors.textPrimary }}>
          {item.title}
        </Text>
        <Text style={{ ...font(12.5, '500'), color: colors.textSecondary, marginTop: 2 }}>
          {item.message}
        </Text>
        <Text style={{ ...font(11, '500'), color: colors.textSecondary, marginTop: 4 }}>
          {notificationTime(item.createdAt)}
        </Text>
      </View>
      {unread ? (
        <View
          style={{ width: 8, height: 8, borderRadius: 4, marginTop: 6, backgroundColor: colors.primary }}
        />
      ) : null}
    </TouchableOpacity>
  );
}

/** The doctor's notifications from the server, newest first. Tapping one marks it read and opens its screen. */
export default function NotificationsScreen({ navigation }) {
  const { colors } = useTheme();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getNotifications();
      setItems((data && data.items) || []);
    } catch (e) {
      toast.error(`Could not load notifications. ${e.message}`);
    } finally {
      setLoaded(true);
    }
  }, [toast]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  const refreshControl = usePullRefresh(load);

  const goBack = useCallback(() => {
    navigation.navigate('Dashboard');
    return true;
  }, [navigation]);
  useHardwareBack(goBack);

  const open = item => {
    if (!item.isRead) {
      setItems(list => list.map(n => (n.id === item.id ? { ...n, isRead: true } : n)));
      // A failed mark shows as unread again at the next load.
      markNotificationRead(item.id).catch(() => {});
    }
    const screen = notificationScreen(item.type);
    if (screen) navigation.navigate(screen, { from: screen === 'Profile' ? undefined : 'Dashboard' });
  };

  const readAll = async () => {
    try {
      await markAllNotificationsRead();
      setItems(list => list.map(n => ({ ...n, isRead: true })));
    } catch (e) {
      toast.error(e.message);
    }
  };

  const unread = items.filter(n => !n.isRead).length;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />
      <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: colors.surface }}>
        <AppHeader title="Notifications" onBack={goBack} />
        {unread ? (
          <View
            className="flex-row items-center justify-between"
            style={{ paddingHorizontal: 16, paddingVertical: 8 }}
          >
            <Text style={{ ...font(12, '600'), color: colors.textSecondary }}>{unread} unread</Text>
            <ToneButton title="Mark all read" size="sm" icon={CheckCheck} onPress={readAll} />
          </View>
        ) : null}
        <FlatList
          data={items}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => <Row item={item} onPress={open} />}
          refreshControl={refreshControl}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            loaded ? <EmptyState icon={Bell} message="No notifications yet" /> : null
          }
        />
        <LoadingOverlay visible={!loaded} message="Loading notifications" />
      </SafeAreaView>
    </View>
  );
}
