import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  Users,
  Activity,
  CheckCircle2,
  DollarSign,
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import AppHeader, { HeaderIconButton } from '../components/AppHeader';
import StatCard from '../components/StatCard';
import AppointmentFormModal, {
  EMPTY_APPOINTMENT,
} from '../components/AppointmentFormModal';
import HeroCard from './home/HeroCard';
import ProceduresCard from './home/ProceduresCard';
import UpcomingCard from './home/UpcomingCard';
import TodoCard from './home/TodoCard';
import { CREDITS, PROCEDURES_DATA } from './home/sampleData';
import AppStatusBar from '../components/AppStatusBar';

export default function HomeScreen({ navigation }) {
  // Edit button on an upcoming procedure: the appointment sheet opens right here.
  const [editing, setEditing] = useState(null);
  const openAppointmentEditor = item => {
    const [from, to] = item.time.split(' - ');
    setEditing({
      patientName: item.patientName,
      title: item.procedure,
      hospitalName: item.hospital,
      associatedDoctor: item.surgeon,
      from,
      to,
      status: 'Active',
    });
  };
  const { colors } = useTheme();

  const scrollRef = useRef(null);
  const now = useMemo(() => new Date(), []);
  const counts = useMemo(
    () => ({
      total: PROCEDURES_DATA.length,
      open: PROCEDURES_DATA.filter(p => p.status === 'Open').length,
      closed: PROCEDURES_DATA.filter(p => p.status === 'Closed').length,
    }),
    [],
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

        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView
            ref={scrollRef}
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
                value={CREDITS}
                label="Credits"
                icon={DollarSign}
                tone="secondary"
              />
            </View>

            <ProceduresCard navigation={navigation} />
            <UpcomingCard
              navigation={navigation}
              openAppointmentEditor={openAppointmentEditor}
            />
            <TodoCard scrollRef={scrollRef} />
          </ScrollView>
        </KeyboardAvoidingView>

        <AppointmentFormModal
          visible={Boolean(editing)}
          editing
          initial={editing || EMPTY_APPOINTMENT}
          dateLabel="Today"
          onClose={() => setEditing(null)}
          onSave={() => setEditing(null)}
        />
      </SafeAreaView>
    </View>
  );
}
