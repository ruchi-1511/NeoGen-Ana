import React, { useState, useMemo, useCallback } from 'react';
import { View, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getAppointments, saveAppointment } from '../../api/endpoints';
import { mapAppointment, appointmentToApi } from '../../utils/apiMappers';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { doctorLabel } from '../../utils/names';
import SafeAreaView from '../../components/layout/SafeArea';
import { Clock, Calendar, CheckCircle2, XCircle } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import AppHeader from '../../components/layout/AppHeader';
import { formatDateLabel, formatLongDate } from '../../components/form/CalendarPicker';
import StatCard, { StatRow } from '../../components/ui/StatCard';
import AppointmentFormModal, {
  EMPTY_APPOINTMENT,
} from '../../components/appointment/AppointmentFormModal';
import { useHardwareBack } from '../../navigation/flow';
import { useConfirm } from '../../components/feedback/ConfirmDialog';
import HeroBanner from '../../components/ui/HeroBanner';
import CalendarCard from './CalendarCard';
import AppointmentList from './AppointmentList';
import { dayKey } from './appointmentHelpers';
import AppStatusBar from '../../components/layout/AppStatusBar';
import usePullRefresh from '../../hooks/usePullRefresh';

// Sample data. Dates are relative to today so the calendar always has something to show.
export default function AppointmentScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { users } = useAuth();
  // Set when opened from another screen (Dashboard); from the drawer it is empty.
  const from = route?.params?.from;

  const [appointments, setAppointments] = useState([]);
  const toast = useToast();

  const load = useCallback(async () => {
    try {
      const list = await getAppointments();
      setAppointments(list.map(mapAppointment));
    } catch (e) {
      toast.error(e.message);
    }
  }, [toast]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  const refreshControl = usePullRefresh(load);

  const persist = async (details, id, doneMessage) => {
    try {
      await saveAppointment(appointmentToApi(details, id));
      toast.success(doneMessage || (id ? 'Appointment updated.' : 'Appointment added.'));
    } catch (e) {
      toast.error(e.message);
    }
    load();
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedKey, setSelectedKey] = useState(() => dayKey(0));
  const [filterByDate, setFilterByDate] = useState(true);

  const { confirm, dialog } = useConfirm();
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState(EMPTY_APPOINTMENT);
  // Id of the appointment being edited; null while adding a new one.
  const [editingId, setEditingId] = useState(null);

  // A cancelled appointment stays in the list but no longer books its day.
  const booked = useMemo(
    () => appointments.filter(a => a.status !== 'Cancel'),
    [appointments],
  );
  const markedKeys = useMemo(
    () => [...new Set(booked.map(a => a.date))],
    [booked],
  );

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter(item => {
      const matchesSearch =
        !q ||
        item.patientName.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.hospitalName.toLowerCase().includes(q) ||
        doctorLabel(item.associatedDoctor, users).toLowerCase().includes(q);
      const matchesStatus =
        selectedStatus === 'All' || item.status === selectedStatus;
      const matchesDate = !filterByDate || item.date === selectedKey;
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [appointments, searchQuery, selectedStatus, selectedKey, filterByDate, users]);

  const counts = useMemo(
    () => ({
      total: appointments.length,
      Active: appointments.filter(a => a.status === 'Active').length,
      Close: appointments.filter(a => a.status === 'Close').length,
      Cancel: appointments.filter(a => a.status === 'Cancel').length,
    }),
    [appointments],
  );

  const selectedCount = useMemo(
    () => booked.filter(a => a.date === selectedKey).length,
    [booked, selectedKey],
  );
  // Still listed for the day, so the summary names them too.
  const cancelledCount = useMemo(
    () => appointments.filter(a => a.date === selectedKey && a.status === 'Cancel').length,
    [appointments, selectedKey],
  );
  const isTodaySelected = selectedKey === dayKey(0);
  const todayCount = useMemo(
    () => booked.filter(a => a.date === dayKey(0)).length,
    [booked],
  );

  const handleSelectDay = key => {
    setSelectedKey(key);
    setFilterByDate(true);
  };

  const closeModal = () => setModalVisible(false);

  const openNewAppointment = () => {
    setForm({ ...EMPTY_APPOINTMENT, date: selectedKey });
    setEditingId(null);
    setModalVisible(true);
  };

  const openEditAppointment = item => {
    setForm({
      patientName: item.patientName,
      title: item.title,
      hospitalName: item.hospitalName,
      associatedDoctor: item.associatedDoctor,
      accountId: item.accountId,
      date: item.date,
      from: item.from,
      to: item.to,
      hours: item.hours,
      status: item.status,
    });
    setEditingId(item.id);
    setModalVisible(true);
  };

  useHardwareBack(() => {
    if (modalVisible) {
      closeModal();
      return true;
    }
    if (from) {
      navigation.navigate(from);
      return true;
    }
    return false;
  });

  const handleSaveAppointment = details => {
    persist(details, editingId);
    setEditingId(null);
    closeModal();
  };

  const handleDeleteAppointment = id => {
    const item = appointments.find(a => a.id === id);
    // The API has no delete: removing an appointment cancels it.
    confirm({
      title: 'Delete appointment?',
      message: `${
        item?.patientName || 'This appointment'
      } will be removed from the schedule.`,
      confirmLabel: 'Delete',
      icon: 'delete',
      onConfirm: () =>
        item &&
        persist({ ...item, status: 'Cancel' }, id, 'Appointment cancelled.'),
    });
  };

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />

      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader
          title="Appointments"
          onBack={from ? () => navigation.navigate(from) : undefined}
        />

        <ScrollView
          refreshControl={refreshControl}
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <HeroBanner
            badge={`OT SCHEDULE • ${formatLongDate(dayKey(0)).toUpperCase()}`}
            title="Plan your day."
            subtitle="Pick a date on the calendar to review or schedule OT appointments."
            icon={Calendar}
            tag={todayCount ? `${todayCount} today` : 'None today'}
          />

          {/* ── Stats (same tiles as Dashboard) ────────────────── */}
          <StatRow
            values={[counts.total, counts.Active, counts.Close, counts.Cancel]}
            style={{ marginHorizontal: 16, marginTop: 12 }}
          >
            <StatCard
              value={counts.total}
              label="Total"
              icon={Calendar}
              tone="warning"
            />
            <StatCard
              value={counts.Active}
              label="Active"
              icon={Clock}
              tone="info"
            />
            <StatCard
              value={counts.Close}
              label="Closed"
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              value={counts.Cancel}
              label={'Cancel\u00ADled'}
              icon={XCircle}
              tone="error"
            />
          </StatRow>

          <CalendarCard
            selectedKey={selectedKey}
            onSelectDay={handleSelectDay}
            markedKeys={markedKeys}
            filterByDate={filterByDate}
            onToggleFilter={() => setFilterByDate(prev => !prev)}
            selectedCount={selectedCount}
            cancelledCount={cancelledCount}
            isTodaySelected={isTodaySelected}
          />

          <AppointmentList
            filteredAppointments={filteredAppointments}
            filterByDate={filterByDate}
            selectedKey={selectedKey}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            onNew={openNewAppointment}
            onEdit={openEditAppointment}
            onDelete={handleDeleteAppointment}
          />
        </ScrollView>

        <AppointmentFormModal
          visible={modalVisible}
          editing={Boolean(editingId)}
          initial={form}
          dateLabel={formatDateLabel(
            editingId
              ? appointments.find(a => a.id === editingId)?.date || selectedKey
              : selectedKey,
          )}
          onClose={closeModal}
          onSave={handleSaveAppointment}
        />
        {dialog}
      </SafeAreaView>
    </View>
  );
}
