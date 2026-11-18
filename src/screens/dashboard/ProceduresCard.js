import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { MapPin, X } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useCase } from '../../context/CaseContext';
import SectionCard, { EmptyState } from '../../components/ui/SectionCard';
import SearchBar from '../../components/form/SearchBar';
import FilterChip from '../../components/ui/FilterChip';
import StatusPill from '../../components/ui/StatusPill';
import PrimaryButton from '../../components/ui/PrimaryButton';
import DateField from '../../components/form/DateField';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import {
  STATUS_FILTERS,
  dateToKey,
  matchesQuery,
} from './dashboardHelpers';

/** Start New Procedure card: search, status chips, date range and the procedure list. */
// SearchBar, chips and date boxes share one height.
const FIELD_HEIGHT = 40;
// The list keeps a fixed height (about four patients) and scrolls inside the card, so a long list does
// not push the rest of the Dashboard far down.
const LIST_HEIGHT = 360;

export default function ProceduresCard({ navigation, procedures }) {
  const { startCase } = useCase();
  const { colors } = useTheme();
  const [procedureSearch, setProcedureSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [rangeFrom, setRangeFrom] = useState('');
  const [rangeTo, setRangeTo] = useState('');

  const filteredProcedures = useMemo(
    () =>
      procedures.filter(item => {
        const key = dateToKey(item.date);
        const inRange =
          (!rangeFrom || !key || key >= rangeFrom) &&
          (!rangeTo || !key || key <= rangeTo);
        return (
          inRange &&
          (statusFilter === 'All' || item.status === statusFilter) &&
          matchesQuery(procedureSearch, [
            item.patientName,
            item.procedure,
            item.hospital,
            item.doctor,
          ])
        );
      }),
    [procedures, procedureSearch, statusFilter, rangeFrom, rangeTo],
  );

  return (
    <SectionCard
      title="Start New Procedure"
      subtitle="Find a patient case or begin a new procedure."
      actionLabel="New Procedure"
      onActionPress={() => {
        startCase();
        navigation.navigate('PreOperative', {
          tab: 0,
          from: 'Dashboard',
        });
      }}
      toolbar={
        <View>
          <View className="flex-row items-center" style={{ gap: 6 }}>
            <SearchBar
              style={{ flex: 1 }}
              value={procedureSearch}
              onChangeText={setProcedureSearch}
              placeholder="Filter..."
              accessibilityLabel="Filter patients"
            />
            {STATUS_FILTERS.map(status => (
              <FilterChip
                soft
                height={FIELD_HEIGHT}
                key={status}
                label={status}
                selected={statusFilter === status}
                onPress={() => setStatusFilter(status)}
              />
            ))}
          </View>
          <View className="flex-row items-end" style={{ gap: 8, marginTop: 8 }}>
            <View className="flex-1">
              <DateField
                compact
                fieldHeight={FIELD_HEIGHT}
                label="Start Date"
                placeholder="Select date"
                value={rangeFrom}
                onChange={setRangeFrom}
                maxKey={rangeTo || undefined}
              />
            </View>
            <View className="flex-1">
              <DateField
                compact
                fieldHeight={FIELD_HEIGHT}
                label="End Date"
                placeholder="Select date"
                value={rangeTo}
                onChange={setRangeTo}
                minKey={rangeFrom || undefined}
              />
            </View>
            {rangeFrom || rangeTo ? (
              <TouchableOpacity
                onPress={() => {
                  setRangeFrom('');
                  setRangeTo('');
                }}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Clear dates"
                className="items-center justify-center"
                style={{
                  width: FIELD_HEIGHT,
                  height: FIELD_HEIGHT,
                  borderRadius: radius.sm,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                }}
              >
                <X size={16} color={colors.textPrimary} strokeWidth={2.4} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      }
    >
      {filteredProcedures.length === 0 ? (
        <EmptyState message="No matching patient procedures" />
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
            {filteredProcedures.length === procedures.length
              ? `${procedures.length} ${procedures.length === 1 ? 'patient' : 'patients'}`
              : `${filteredProcedures.length} of ${procedures.length} patients`}
          </Text>
        </View>
        <ScrollView
          nestedScrollEnabled
          style={{ maxHeight: LIST_HEIGHT }}
          showsVerticalScrollIndicator
          keyboardShouldPersistTaps="handled"
        >
        {filteredProcedures.map((item, index) => {
          const isOpen = item.status === 'Open';
          const isSelected = selectedId === item.id;
          const isLast = index === filteredProcedures.length - 1;

          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => setSelectedId(isSelected ? null : item.id)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ expanded: isSelected }}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 12,
                backgroundColor: colors.surface,
                borderBottomWidth: isLast ? 0 : 1,
                borderBottomColor: colors.divider,
              }}
            >
              {isSelected ? (
                <View
                  className="absolute left-0"
                  style={{
                    top: 8,
                    bottom: 8,
                    width: 4,
                    backgroundColor: colors.primary,
                    borderTopRightRadius: 3,
                    borderBottomRightRadius: 3,
                  }}
                />
              ) : null}

              <View className="flex-row items-center justify-between">
                <View
                  className="flex-row items-center flex-1"
                  style={{ paddingRight: 8 }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      ...font(14.5, '700'),
                      color: colors.textPrimary,
                      marginRight: 6,
                      flexShrink: 1,
                    }}
                  >
                    {item.patientName}
                  </Text>
                  <Text
                    style={{
                      ...font(13, '700'),
                      color: colors.primaryDark,
                      marginRight: 4,
                    }}
                  >
                    {item.gender === 'Female' ? '♀' : '♂'}
                  </Text>
                  {item.age ? (
                    <Text
                      style={{
                        ...font(12.5, '500'),
                        color: colors.textSecondary,
                      }}
                    >
                      {item.age} yrs
                    </Text>
                  ) : null}
                </View>
                <StatusPill
                  label={item.status}
                  tone={isOpen ? 'info' : 'error'}
                  dot
                  bordered
                />
              </View>

              {item.procedure ? (
                <Text
                  numberOfLines={1}
                  style={{
                    ...font(13.5, '700'),
                    color: colors.primary,
                    marginTop: 2,
                  }}
                >
                  {item.procedure}
                </Text>
              ) : null}

              <View
                className="flex-row items-center justify-between"
                style={{ marginTop: 4 }}
              >
                <View className="flex-row items-center flex-1">
                  <MapPin
                    size={12}
                    color={colors.textMuted}
                    style={{ marginRight: 4 }}
                  />
                  <Text
                    numberOfLines={1}
                    style={{
                      ...font(12.5, '500'),
                      color: colors.textSecondary,
                      flexShrink: 1,
                    }}
                  >
                    {[item.hospital, item.doctor].filter(Boolean).join(' • ') || '—'}
                  </Text>
                </View>
                <Text
                  style={{
                    ...font(12, '500'),
                    color: colors.textSecondary,
                  }}
                >
                  {item.date}
                </Text>
              </View>

              {isSelected ? (
                <View className="flex-row" style={{ marginTop: 12, gap: 8 }}>
                  <PrimaryButton
                    title="Start Anesthesia Case"
                    variant="soft"
                    size="sm"
                    onPress={() => {
                      startCase(item.patientName, item.id);
                      navigation.navigate('PreOperative', {
                        tab: 0,
                        from: 'Dashboard',
                      });
                    }}
                    style={{ flex: 7 }}
                  />
                  <PrimaryButton
                    title="View Chart"
                    variant="secondary"
                    size="sm"
                    onPress={() => {
                      // Open this patient's case first, so the chart shows (and saves to) this patient.
                      startCase(item.patientName, item.id);
                      navigation.navigate('MonitoringGraph', {
                        from: 'Dashboard',
                      });
                    }}
                    style={{ flex: 3 }}
                  />
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
        </ScrollView>
        </>
      )}
    </SectionCard>
  );
}
