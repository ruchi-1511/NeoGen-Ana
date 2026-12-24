import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Clock, Pencil, Trash2 } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { formatDateLabel } from '../../components/form/CalendarPicker';
import SectionCard, { EmptyState } from '../../components/ui/SectionCard';
import SearchBar from '../../components/form/SearchBar';
import FilterChip from '../../components/ui/FilterChip';
import StatusPill from '../../components/ui/StatusPill';
import { STATUS_FILTERS, STATUS_TONE, statusLabel } from './appointmentHelpers';
import { useAuth } from '../../context/AuthContext';
import { doctorLabel } from '../../utils/names';
import Animated from 'react-native-reanimated';
import { rowEntering } from '../../utils/motion';

/** Appointments card (the picked day, or all): search, status chips and the list with edit / delete. */
export default function AppointmentList({
  filteredAppointments,
  filterByDate,
  selectedKey,
  searchQuery,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  onNew,
  onEdit,
  onDelete,
}) {
  const { colors } = useTheme();
  const { users } = useAuth();
  return (
    <SectionCard
      title={filterByDate ? "Day's Appointments" : 'All Appointments'}
      subtitle={
        filterByDate
          ? `${formatDateLabel(selectedKey)} • ${
              filteredAppointments.length
            } found`
          : `All dates • ${filteredAppointments.length} found`
      }
      actionLabel="New Appointment"
      onActionPress={onNew}
      toolbar={
        <View style={{ gap: 8 }}>
          <SearchBar
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholder="Search patient, procedure..."
          />
          <View className="flex-row" style={{ gap: 6 }}>
            {STATUS_FILTERS.map(filter => (
              <FilterChip
                soft
                key={filter}
                label={statusLabel(filter)}
                selected={selectedStatus === filter}
                onPress={() => onStatusChange(filter)}
              />
            ))}
          </View>
        </View>
      }
    >
      {filteredAppointments.length === 0 ? (
        <EmptyState message="No appointments found" />
      ) : (
        filteredAppointments.map((item, index) => {
          const isLast = index === filteredAppointments.length - 1;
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
                      {item.from} - {item.to}
                    </Text>
                  </View>
                  <Text
                    style={{
                      ...font(11.5, '600'),
                      color: colors.textSecondary,
                    }}
                  >
                    • {formatDateLabel(item.date)}
                  </Text>
                </View>

                <Text
                  style={{
                    ...font(14, '700'),
                    color: colors.textPrimary,
                  }}
                >
                  {item.patientName} •{' '}
                  <Text style={{ ...font(14, '600'), color: colors.primary }}>
                    {item.title}
                  </Text>
                </Text>

                <Text
                  style={{
                    ...font(12, '400'),
                    color: colors.textSecondary,
                    marginTop: 2,
                  }}
                >
                  {[item.hospitalName, item.associatedDoctor ? `Doctor: ${doctorLabel(item.associatedDoctor, users)}` : '']
                    .filter(Boolean)
                    .join(' • ') || '—'}
                </Text>
              </View>

              <View className="items-end" style={{ gap: 8 }}>
                <View style={{ alignSelf: 'flex-end' }}>
                  <StatusPill
                    label={statusLabel(item.status)}
                    tone={STATUS_TONE[item.status]}
                  />
                </View>
                <View className="flex-row items-center" style={{ gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => onEdit(item)}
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

                  {/* A cancelled appointment has nothing left to delete. */}
                  {item.status === 'Cancel' ? null : (
                    <TouchableOpacity
                      onPress={() => onDelete(item.id)}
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
                  )}
                </View>
              </View>
            </View>
            </Animated.View>
          );
        })
      )}
    </SectionCard>
  );
}
