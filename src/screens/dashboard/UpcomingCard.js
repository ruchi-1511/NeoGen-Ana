import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Clock, Pencil, Trash2 } from 'lucide-react-native';
import SkeletonRows from '../../components/feedback/SkeletonRows';
import { useTheme } from '../../context/ThemeContext';
import SectionCard, { EmptyState } from '../../components/ui/SectionCard';
import SearchBar from '../../components/form/SearchBar';
import StatusPill from '../../components/ui/StatusPill';
import { font } from '../../utils/typography';
import { useConfirm } from '../../components/feedback/ConfirmDialog';
import { useAuth } from '../../context/AuthContext';
import { toDateKey } from '../../components/form/CalendarPicker';
import { countLabel, doctorLabel } from '../../utils/names';
import { durationLabel } from '../../utils/apiMappers';
import { matchesQuery, LIST_HEIGHT } from './dashboardHelpers';
import Animated from 'react-native-reanimated';
import { rowEntering } from '../../utils/motion';

// '09:30 PM' -> minutes since midnight, so a day's appointments sort in time order.
const minutesOf = text => {
  const m = /^(\d{1,2}):(\d{2}) ?(AM|PM)?$/i.exec(String(text || ''));
  if (!m) return 0;
  const hour = (Number(m[1]) % 12) + (m[3] && m[3].toUpperCase() === 'PM' ? 12 : 0);
  return hour * 60 + Number(m[2]);
};

/** Upcoming Procedures card; `openAppointmentEditor(item)` opens the edit sheet on the Dashboard. */
export default function UpcomingCard({
  navigation,
  appointments,
  openAppointmentEditor,
  onCancelAppointment,
  loaded = true,
}) {
  const { colors } = useTheme();
  const { users } = useAuth();
  const [upcomingSearch, setUpcomingSearch] = useState('');
  const { confirm, dialog } = useConfirm();

  // Active appointments (overdue ones first, then today on), in the card's display shape.
  const filteredUpcoming = useMemo(() => {
    const today = toDateKey(new Date());
    return appointments
      .filter(a => a.status === 'Active' && a.date)
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) || minutesOf(a.from) - minutesOf(b.from),
      )
      .map(a => ({
        id: a.id,
        source: a,
        time: a.to ? `${a.from} - ${a.to}` : a.from,
        ot: durationLabel(a.from, a.to, a.hours),
        patientName: a.patientName,
        procedure: a.title,
        hospital: a.hospitalName,
        surgeon: doctorLabel(a.associatedDoctor, users),
        status: a.date < today ? 'Overdue' : 'Scheduled',
        tone: a.date < today ? 'warning' : 'secondary',
      }))
      .filter(item =>
        matchesQuery(upcomingSearch, [
          item.patientName,
          item.procedure,
          item.hospital,
          item.surgeon,
        ]),
      );
  }, [appointments, upcomingSearch, users]);

  return (
    <SectionCard
      title="Upcoming Procedures"
      subtitle="Your upcoming appointments."
      actionLabel="Add Appointment"
      onActionPress={() =>
        navigation.navigate('Appointment', { from: 'Dashboard' })
      }
      toolbar={
        <SearchBar
          value={upcomingSearch}
          onChangeText={setUpcomingSearch}
          placeholder="Search upcoming appointments..."
        />
      }
    >
      {!loaded ? (
        <SkeletonRows rows={3} label="Loading appointments" />
      ) : filteredUpcoming.length === 0 ? (
        <EmptyState
          message={
            upcomingSearch.trim()
              ? 'No matching upcoming appointments'
              : 'No upcoming appointments'
          }
        />
      ) : (
        <>
          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 6,
              backgroundColor: colors.surface,
              borderBottomWidth: 1,
              borderBottomColor: colors.divider,
            }}
          >
            <Text style={{ ...font(12, '600'), color: colors.textSecondary }}>
              {countLabel(filteredUpcoming.length, 'appointment')}
            </Text>
          </View>
          <ScrollView
            nestedScrollEnabled
            style={{ maxHeight: LIST_HEIGHT }}
            showsVerticalScrollIndicator
            keyboardShouldPersistTaps="handled"
          >
        {filteredUpcoming.map((item, index) => {
          const isLast = index === filteredUpcoming.length - 1;
          return (
            <Animated.View key={item.id} entering={rowEntering(index)}>
            <View
              className="flex-row items-center justify-between"
              style={{
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderBottomWidth: isLast ? 0 : 1,
                borderBottomColor: colors.divider,
              }}
            >
              <View className="flex-1" style={{ paddingRight: 8 }}>
                <View
                  className="flex-row items-center"
                  style={{ marginBottom: 6 }}
                >
                  <View
                    className="flex-row items-center"
                    style={{
                      backgroundColor: colors.closedBg,
                      borderWidth: 1,
                      borderColor: colors.closedBorder,
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 6,
                      marginRight: 6,
                    }}
                  >
                    <Clock
                      size={12}
                      color={colors.closed}
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      style={{
                        ...font(11.5, '700'),
                        color: colors.closed,
                      }}
                    >
                      {item.time}
                    </Text>
                  </View>
                  <Text
                    style={{
                      ...font(11.5, '600'),
                      color: colors.textSecondary,
                    }}
                  >
                    • {item.ot}
                  </Text>
                </View>

                <Text
                  style={{
                    ...font(14, '700'),
                    color: colors.textPrimary,
                  }}
                >
                  {item.patientName} •{' '}
                  <Text
                    style={{
                      ...font(14, '600'),
                      color: colors.primary,
                    }}
                  >
                    {item.procedure}
                  </Text>
                </Text>

                <Text
                  style={{
                    ...font(12, '400'),
                    color: colors.textSecondary,
                    marginTop: 2,
                  }}
                >
                  {[item.hospital, item.surgeon ? `Surgeon: ${item.surgeon}` : '']
                    .filter(Boolean)
                    .join(' • ') || '—'}
                </Text>
              </View>

              <View className="items-end" style={{ gap: 8 }}>
                <StatusPill label={item.status} tone={item.tone} />
                <View className="flex-row items-center" style={{ gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => openAppointmentEditor(item.source)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit appointment for ${item.patientName}`}
                    hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                    className="items-center justify-center"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      backgroundColor: colors.infoSoft,
                      borderWidth: 1,
                      borderColor: colors.infoBorder,
                    }}
                  >
                    <Pencil
                      size={14}
                      color={colors.primaryDark}
                      strokeWidth={2.4}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() =>
                      confirm({
                        title: 'Delete appointment?',
                        message: `${item.patientName} will be removed from today's schedule.`,
                        confirmLabel: 'Delete',
                        icon: 'delete',
                        onConfirm: () => onCancelAppointment(item.source),
                      })
                    }
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete appointment for ${item.patientName}`}
                    hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                    className="items-center justify-center"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      backgroundColor: colors.errorSoft,
                      borderWidth: 1,
                      borderColor: colors.errorBorder,
                    }}
                  >
                    <Trash2 size={14} color={colors.error} strokeWidth={2.4} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            </Animated.View>
          );
        })}
          </ScrollView>
        </>
      )}
      {dialog}
    </SectionCard>
  );
}
