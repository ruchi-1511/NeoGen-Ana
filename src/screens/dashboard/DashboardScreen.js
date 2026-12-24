import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  ScrollView,
} from 'react-native';
import SafeAreaView from '../../components/layout/SafeArea';
import {
  RefreshCw,
  Users,
  Activity,
  CheckCircle2,
  DollarSign,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import AppHeader, { HeaderIconButton } from '../../components/layout/AppHeader';
import StatCard, { StatRow } from '../../components/ui/StatCard';
import AppointmentFormModal, {
  EMPTY_APPOINTMENT,
} from '../../components/appointment/AppointmentFormModal';
import HeroCard from './HeroCard';
import ProceduresCard from './ProceduresCard';
import UpcomingCard from './UpcomingCard';
import TodoCard from './TodoCard';
import useDashboardData from '../../hooks/useDashboardData';
import usePullRefresh from '../../hooks/usePullRefresh';
import { saveAppointment } from '../../api/endpoints';
import { appointmentToApi } from '../../utils/apiMappers';
import { useToast } from '../../context/ToastContext';
import { useSync } from '../../context/SyncContext';
import AppStatusBar from '../../components/layout/AppStatusBar';
import KeyboardAvoider from '../../components/layout/KeyboardAvoider';
import PulseDot from '../../components/feedback/PulseDot';
import NotificationBell from '../../components/ui/NotificationBell';
import useNotificationCount from '../../hooks/useNotificationCount';

export default function DashboardScreen({ navigation }) {
  // Edit button on an upcoming procedure: the appointment sheet opens right here.
  const [editing, setEditing] = useState(null);
  const { colors } = useTheme();
  const data = useDashboardData();
  const refreshControl = usePullRefresh(data.reload);
  const toast = useToast();
  const sync = useSync();
  const unread = useNotificationCount();
  // The header sync button opens the sync status; its dot shows only when something waits or needs a decision.
  const needsAttention = sync.pending + sync.failed + sync.conflicts > 0;

  // Load failures surface as a toast (the page keeps whatever did load).
  useEffect(() => {
    if (data.error) toast.error(data.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.error]);

  const saveEditing = async details => {
    const id = editing && editing.id;
    setEditing(null);
    try {
      await saveAppointment(appointmentToApi(details, id));
      toast.success('Appointment updated.');
    } catch (e) {
      toast.error(e.message);
    }
    data.reload();
  };
  const cancelAppointment = async appointment => {
    try {
      await saveAppointment(
        appointmentToApi({ ...appointment, status: 'Cancel' }, appointment.id),
      );
      toast.success('Appointment cancelled.');
    } catch (e) {
      toast.error(e.message);
    }
    data.reload();
  };

  const scrollRef = useRef(null);
  const now = useMemo(() => new Date(), []);
  const counts = useMemo(
    () => ({
      total: data.procedures.length,
      open: data.procedures.filter(p => p.status === 'Open').length,
      closed: data.procedures.filter(p => p.status === 'Closed').length,
    }),
    [data.procedures],
  );

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />

      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader
          title="Dashboard"
          right={
            <View className="flex-row" style={{ gap: 8 }}>
              {unread === null ? null : (
                <NotificationBell
                  count={unread}
                  onPress={() => navigation.navigate('Notifications')}
                />
              )}
              <HeaderIconButton
                accessibilityLabel={
                  needsAttention ? 'Sync status, changes need attention' : 'Sync status'
                }
                onPress={() => navigation.navigate('SyncStatus')}
              >
                <RefreshCw size={18} color={colors.textSecondary} strokeWidth={2.2} />
                {needsAttention ? (
                  <PulseDot
                    color={colors.accent}
                    borderColor={colors.surface}
                    style={{ position: 'absolute', top: 8, right: 9 }}
                  />
                ) : null}
              </HeaderIconButton>
            </View>
          }
        />

        <KeyboardAvoider>
          <ScrollView
            ref={scrollRef}
            refreshControl={refreshControl}
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 16 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <HeroCard now={now} openCount={data.loaded ? counts.open : null} />

            {/* ── Stats ──────────────────────────────────────────── */}
            <StatRow
              values={
                data.loaded
                  ? [counts.total, counts.open, counts.closed, data.credits ?? '–']
                  : ['–', '–', '–', '–']
              }
              style={{ marginHorizontal: 16, marginTop: 12 }}
            >
              <StatCard
                value={data.loaded ? counts.total : '–'}
                label={'Proce\u00ADdures'}
                icon={Users}
                tone="warning"
              />
              <StatCard
                value={data.loaded ? counts.open : '–'}
                label="Open"
                icon={Activity}
                tone="info"
              />
              <StatCard
                value={data.loaded ? counts.closed : '–'}
                label="Closed"
                icon={CheckCircle2}
                tone="closed"
              />
              <StatCard
                value={data.credits === null ? '–' : data.credits}
                label="Credits"
                icon={DollarSign}
                tone={data.creditCheck && !data.creditCheck.sufficient ? 'error' : 'secondary'}
              />
            </StatRow>

            <ProceduresCard
              navigation={navigation}
              procedures={data.procedures}
              loaded={data.loaded}
              creditCheck={data.creditCheck}
              onCancelled={data.reload}
            />
            <UpcomingCard
              navigation={navigation}
              appointments={data.appointments}
              loaded={data.loaded}
              openAppointmentEditor={setEditing}
              onCancelAppointment={cancelAppointment}
            />
            <TodoCard scrollRef={scrollRef} />
          </ScrollView>
        </KeyboardAvoider>

        <AppointmentFormModal
          visible={Boolean(editing)}
          editing
          initial={editing || EMPTY_APPOINTMENT}
          dateLabel="Today"
          onClose={() => setEditing(null)}
          onSave={saveEditing}
        />
      </SafeAreaView>
    </View>
  );
}
