import React, { useState, useMemo } from 'react';
import { View, Text } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useCase } from '../../context/CaseContext';
import SectionCard, { EmptyState } from '../../components/ui/SectionCard';
import PrimaryButton from '../../components/ui/PrimaryButton';
import { font } from '../../utils/typography';
import ProcedureFilters from './ProcedureFilters';
import ProcedureRow from './ProcedureRow';
import {
  filterProcedures,
  newestFirst,
  PREVIEW_COUNT,
} from './dashboardHelpers';

/**
 * Start New Procedure card: filters and the newest few procedures.
 * "View all" opens the full list (All Procedures) with the same filters.
 */
export default function ProceduresCard({ navigation, procedures }) {
  const { startCase } = useCase();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [rangeFrom, setRangeFrom] = useState('');
  const [rangeTo, setRangeTo] = useState('');

  const filtered = useMemo(
    () =>
      newestFirst(
        filterProcedures(procedures, {
          query,
          status,
          from: rangeFrom,
          to: rangeTo,
        }),
      ),
    [procedures, query, status, rangeFrom, rangeTo],
  );
  const shown = filtered.slice(0, PREVIEW_COUNT);

  // Open this patient's case first, so the stage (or chart) shows and saves to this patient.
  const openCase = (item, route) => {
    startCase(item.patientName, item.id);
    navigation.navigate(
      route,
      route === 'PreOperative'
        ? { tab: 0, from: 'Dashboard' }
        : { from: 'Dashboard' },
    );
  };

  const viewAll = () =>
    navigation.navigate('ProcedureList', {
      from: 'Dashboard',
      seed: Date.now(),
      query,
      status,
      rangeFrom,
      rangeTo,
    });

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
        <ProcedureFilters
          query={query}
          onQueryChange={setQuery}
          status={status}
          onStatusChange={setStatus}
          from={rangeFrom}
          onFromChange={setRangeFrom}
          to={rangeTo}
          onToChange={setRangeTo}
        />
      }
    >
      {filtered.length === 0 ? (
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
              {filtered.length > shown.length
                ? `Showing ${shown.length} of ${filtered.length} patients, newest first`
                : `${filtered.length} ${filtered.length === 1 ? 'patient' : 'patients'}`}
            </Text>
          </View>
          {shown.map((item, index) => (
            <ProcedureRow
              key={item.id}
              item={item}
              isLast={index === shown.length - 1 && filtered.length <= shown.length}
              selected={selectedId === item.id}
              onToggle={() =>
                setSelectedId(selectedId === item.id ? null : item.id)
              }
              onStart={() => openCase(item, 'PreOperative')}
              onChart={() => openCase(item, 'MonitoringGraph')}
            />
          ))}
          {filtered.length > shown.length ? (
            <View
              style={{
                padding: 12,
                borderTopWidth: 1,
                borderTopColor: colors.divider,
              }}
            >
              <PrimaryButton
                title={`View all ${filtered.length} procedures`}
                variant="soft"
                size="md"
                icon={ArrowRight}
                onPress={viewAll}
              />
            </View>
          ) : null}
        </>
      )}
    </SectionCard>
  );
}
