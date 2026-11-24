import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { View, Text, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import SafeAreaView from '../../components/layout/SafeArea';
import { useTheme } from '../../context/ThemeContext';
import { useCase } from '../../context/CaseContext';
import { useToast } from '../../context/ToastContext';
import AppHeader from '../../components/layout/AppHeader';
import AppStatusBar from '../../components/layout/AppStatusBar';
import { EmptyState } from '../../components/ui/SectionCard';
import { getPatients } from '../../api/endpoints';
import { mapPatient } from '../../utils/apiMappers';
import { font } from '../../utils/typography';
import { useHardwareBack } from '../../navigation/flow';
import usePullRefresh from '../../hooks/usePullRefresh';
import ProcedureFilters from './ProcedureFilters';
import ProcedureRow from './ProcedureRow';
import { filterProcedures, newestFirst } from './dashboardHelpers';

/** All Procedures: every patient case with search, status chips and a date range. Opened from the Dashboard's "View all". */
export default function ProcedureListScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { startCase } = useCase();
  const toast = useToast();
  const params = route?.params || {};

  const [procedures, setProcedures] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState(params.query || '');
  const [status, setStatus] = useState(params.status || 'All');
  const [rangeFrom, setRangeFrom] = useState(params.rangeFrom || '');
  const [rangeTo, setRangeTo] = useState(params.rangeTo || '');
  const [selectedId, setSelectedId] = useState(null);

  // The screen stays mounted in the drawer: each "View all" press brings its own filters.
  useEffect(() => {
    if (params.seed) {
      setQuery(params.query || '');
      setStatus(params.status || 'All');
      setRangeFrom(params.rangeFrom || '');
      setRangeTo(params.rangeTo || '');
      setSelectedId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.seed]);

  const load = useCallback(async () => {
    try {
      const list = await getPatients();
      setProcedures(list.map(mapPatient));
    } catch (e) {
      // Keep what is already shown.
      toast.error(`Could not refresh patients. ${e.message}`);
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

  const openCase = (item, target) => {
    // Open this patient's case first, so the stage (or chart) shows and saves to this patient.
    startCase(item.patientName, item.id);
    navigation.navigate(
      target,
      target === 'PreOperative'
        ? { tab: 0, from: 'ProcedureList' }
        : { from: 'ProcedureList' },
    );
  };

  const countText = !loaded
    ? 'Loading patients...'
    : filtered.length === procedures.length
    ? `${procedures.length} ${procedures.length === 1 ? 'patient' : 'patients'}`
    : `${filtered.length} of ${procedures.length} patients`;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />
      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader title="All Procedures" onBack={goBack} />

        <View
          style={{
            padding: 16,
            backgroundColor: colors.surfaceAlt,
            borderBottomWidth: 1,
            borderBottomColor: colors.divider,
          }}
        >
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
        </View>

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
            {countText}
          </Text>
        </View>

        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          windowSize={7}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            loaded ? <EmptyState message="No matching patient procedures" /> : null
          }
          renderItem={({ item, index }) => (
            <ProcedureRow
              item={item}
              isLast={index === filtered.length - 1}
              selected={selectedId === item.id}
              onToggle={() =>
                setSelectedId(selectedId === item.id ? null : item.id)
              }
              onStart={() => openCase(item, 'PreOperative')}
              onChart={() => openCase(item, 'MonitoringGraph')}
            />
          )}
        />
      </SafeAreaView>
    </View>
  );
}
