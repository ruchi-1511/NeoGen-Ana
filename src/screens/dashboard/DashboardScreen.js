import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  ScrollView,
} from 'react-native';
import SafeAreaView from '../../components/layout/SafeArea';
import {
  Bell,
  Users,
  Activity,
  CheckCircle2,
  DollarSign,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import AppHeader, { HeaderIconButton } from '../../components/layout/AppHeader';
import StatCard from '../../components/ui/StatCard';
import AppointmentFormModal, {
  EMPTY_APPOINTMENT,
} from '../../components/appointment/AppointmentFormModal';
import HeroCard from './HeroCard';
import ProceduresCard from './ProceduresCard';
import UpcomingCard from './UpcomingCard';
import TodoCard from './TodoCard';
import useDashboardData from '../../hooks/useDashboardData';
import usePullRefresh from '../../hooks/usePullRefresh';
import { saveAppointment, addTodo as addTodoApi } from '../../api/endpoints';
import { appointmentToApi } from '../../utils/apiMappers';
import { useToast } from '../../context/ToastContext';
import AppStatusBar from '../../components/layout/AppStatusBar';
import KeyboardAvoider from '../../components/layout/KeyboardAvoider';

export default function DashboardScreen({ navigation }) {
  // Edit button on an upcoming procedure: the appointment sheet opens right here.
  const [editing, setEditing] = useState(null);
  const { colors } = useTheme();
  const data = useDashboardData();
  const refreshControl = usePullRefresh(data.reload);
  const toast = useToast();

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
  const addTodo = async text => {
    try {
      await addTodoApi(text);
      toast.success('To-do added.');
    } catch (e) {
      toast.error(e.message || 'Could not add the to-do.');
      data.reload();
    }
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
            <HeaderIconButton accessibilityLabel="Notifications">
              <Bell size={18} color={colors.textSecondary} strokeWidth={2.2} />
              <View
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 9,
                  width: 7,
                  height: 7,
                  borderRadius: 3.5,
                  backgroundColor: colors.accent,
                  borderWidth: 1.2,
                  borderColor: colors.surface,
                }}
              />
            </HeaderIconButton>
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
            <HeroCard now={now} openCount={counts.open} />

            {/* ── Stats ──────────────────────────────────────────── */}
            <View
              className="flex-row"
              style={{ marginHorizontal: 16, marginTop: 12, gap: 8 }}
            >
              <StatCard
                value={counts.total}
                label="Procedures"
                icon={Users}
                tone="warning"
              />
              <StatCard
                value={counts.open}
                label="Open"
                icon={Activity}
                tone="info"
              />
              <StatCard
                value={counts.closed}
                label="Closed"
                icon={CheckCircle2}
                tone="closed"
              />
              <StatCard
                value={data.credits}
                label="Credits"
                icon={DollarSign}
                tone="secondary"
              />
            </View>

            <ProceduresCard navigation={navigation} procedures={data.procedures} />
            <UpcomingCard
              navigation={navigation}
              appointments={data.appointments}
              openAppointmentEditor={setEditing}
              onCancelAppointment={cancelAppointment}
            />
            <TodoCard
              scrollRef={scrollRef}
              initialTodos={data.todos}
              onAddTodo={addTodo}
            />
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
