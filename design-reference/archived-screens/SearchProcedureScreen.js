import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  ChevronRight,
  Calendar,
  FileText,
  Activity,
  CheckCircle2,
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import AppHeader from '../components/AppHeader';
import SectionCard, { EmptyState } from '../components/SectionCard';
import SearchBar from '../components/SearchBar';
import FilterChip from '../components/FilterChip';
import StatusPill from '../components/StatusPill';
import StatCard from '../components/StatCard';

// Sample data. Field names mirror the old admin panel's /patient/list response.
const PROCEDURES = [
  {
    id: 'P-201',
    PP_Name: 'Rahul Verma',
    createdBy: 'Dr. H. Patel',
    PP_Surgeon: 'Dr. H. Patel',
    PP_Sex: 'Male',
    PP_Age: '34',
    POA_DOO: '21 Oct 2026',
    PP_NameOfHospital: 'Suriya Hospital',
    procedureCompleted: false,
  },
  {
    id: 'P-202',
    PP_Name: 'Anita Desai',
    createdBy: 'Dr. R. Joshi',
    PP_Surgeon: 'Dr. R. Joshi',
    PP_Sex: 'Female',
    PP_Age: '28',
    POA_DOO: '20 Oct 2026',
    PP_NameOfHospital: 'Main OT Complex',
    procedureCompleted: false,
  },
  {
    id: 'P-203',
    PP_Name: 'Kavita Sharma',
    createdBy: 'Dr. Suriya',
    PP_Surgeon: 'Dr. S. Mehta',
    PP_Sex: 'Female',
    PP_Age: '52',
    POA_DOO: '18 Oct 2026',
    PP_NameOfHospital: 'Suriya Hospital',
    procedureCompleted: true,
  },
  {
    id: 'P-204',
    PP_Name: 'Vikram Singhania',
    createdBy: 'Dr. V. Shah',
    PP_Surgeon: 'Dr. V. Shah',
    PP_Sex: 'Male',
    PP_Age: '61',
    POA_DOO: '15 Oct 2026',
    PP_NameOfHospital: 'Apollo Specialty',
    procedureCompleted: true,
  },
  {
    id: 'P-205',
    PP_Name: 'Mohammed Al-Harbi',
    createdBy: 'Dr. H. Patel',
    PP_Surgeon: 'Dr. H. Patel',
    PP_Sex: 'Male',
    PP_Age: '47',
    POA_DOO: '12 Oct 2026',
    PP_NameOfHospital: 'Suriya Hospital',
    procedureCompleted: true,
  },
];

// Quick filters, shown as one row of chips. Tapping a selected chip clears it.
const QUICK_FILTERS = [
  { group: 'status', value: 'Open', label: 'Open' },
  { group: 'status', value: 'Closed', label: 'Closed' },
  { group: 'gender', value: 'Male', label: 'Male' },
  { group: 'gender', value: 'Female', label: 'Female' },
  { group: 'age', value: 'under18', label: 'Under 18', test: age => age < 18 },
  {
    group: 'age',
    value: '18-40',
    label: '18 - 40',
    test: age => age >= 18 && age <= 40,
  },
  {
    group: 'age',
    value: '41-60',
    label: '41 - 60',
    test: age => age >= 41 && age <= 60,
  },
  { group: 'age', value: '60plus', label: '60+', test: age => age > 60 },
];

const EMPTY_FILTERS = { status: '', gender: '', age: '' };

export default function SearchProcedureScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const toggleFilter = ({ group, value }) =>
    setFilters(prev => ({
      ...prev,
      [group]: prev[group] === value ? '' : value,
    }));

  const hasFilters = search !== '' || Object.values(filters).some(Boolean);
  const clearAll = () => {
    setSearch('');
    setFilters(EMPTY_FILTERS);
  };

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    const ageFilter = QUICK_FILTERS.find(
      f => f.group === 'age' && f.value === filters.age,
    );
    return PROCEDURES.filter(r => {
      if (filters.status === 'Open' && r.procedureCompleted) return false;
      if (filters.status === 'Closed' && !r.procedureCompleted) return false;
      if (filters.gender && r.PP_Sex !== filters.gender) return false;
      if (ageFilter && !ageFilter.test(Number(r.PP_Age))) return false;
      if (q) {
        return [r.PP_Name, r.PP_Surgeon, r.PP_NameOfHospital].some(v =>
          v.toLowerCase().includes(q),
        );
      }
      return true;
    });
  }, [search, filters]);

  const openCount = PROCEDURES.filter(r => !r.procedureCompleted).length;
  const closedCount = PROCEDURES.length - openCount;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader title="Search Procedure" />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Stats (same tiles as Dashboard) ────────────────── */}
          <View
            className="flex-row"
            style={{ marginHorizontal: 16, marginTop: 16, gap: 8 }}
          >
            <StatCard
              value={PROCEDURES.length}
              label="Procedures"
              icon={FileText}
              tone="warning"
            />
            <StatCard
              value={openCount}
              label="Open"
              icon={Activity}
              tone="info"
            />
            <StatCard
              value={closedCount}
              label="Closed"
              icon={CheckCircle2}
              tone="closed"
            />
          </View>

          {/* ── Search, filters and results ────────────────────── */}
          <SectionCard
            title="Procedures"
            subtitle={`${results.length} record${
              results.length === 1 ? '' : 's'
            } found`}
            actionLabel="New Procedure"
            onActionPress={() =>
              navigation.navigate('PreOperative', {
                tab: 0,
                from: 'SearchProcedure',
              })
            }
            toolbar={
              <View style={{ gap: 8 }}>
                <SearchBar
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search name, surgeon, hospital..."
                />
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ gap: 6, alignItems: 'center' }}
                >
                  {hasFilters ? (
                    <TouchableOpacity
                      onPress={clearAll}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel="Clear all filters"
                      className="items-center justify-center"
                      style={{
                        height: 36,
                        paddingHorizontal: 12,
                        borderRadius: 8,
                        backgroundColor: colors.errorSoft,
                        borderWidth: 1,
                        borderColor: colors.errorBorder,
                      }}
                    >
                      <Text style={{ ...font(12, '700'), color: colors.error }}>
                        Clear
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                  {QUICK_FILTERS.map((item, index) => (
                    <React.Fragment key={item.value}>
                      {index > 0 &&
                      QUICK_FILTERS[index - 1].group !== item.group ? (
                        <View
                          style={{
                            width: 1,
                            height: 20,
                            marginHorizontal: 4,
                            backgroundColor: colors.border,
                          }}
                        />
                      ) : null}
                      <FilterChip
                        soft
                        label={item.label}
                        selected={filters[item.group] === item.value}
                        onPress={() => toggleFilter(item)}
                      />
                    </React.Fragment>
                  ))}
                </ScrollView>
              </View>
            }
          >
            {results.length === 0 ? (
              <EmptyState message="No records found" />
            ) : (
              results.map((row, index) => {
                const isLast = index === results.length - 1;
                return (
                  <TouchableOpacity
                    key={row.id}
                    onPress={() =>
                      navigation.navigate('PreOperative', {
                        tab: 0,
                        from: 'SearchProcedure',
                      })
                    }
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`Open procedure for ${row.PP_Name}`}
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
                          <Calendar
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
                            {row.POA_DOO}
                          </Text>
                        </View>
                        <Text
                          style={{
                            ...font(11.5, '600'),
                            color: colors.textSecondary,
                          }}
                        >
                          • {row.PP_Sex}, {row.PP_Age} yrs
                        </Text>
                      </View>

                      <Text
                        style={{
                          ...font(14, '700'),
                          color: colors.textPrimary,
                        }}
                      >
                        {row.PP_Name}
                      </Text>
                      <Text
                        style={{
                          ...font(12, '400'),
                          color: colors.textSecondary,
                          marginTop: 2,
                        }}
                      >
                        {row.PP_NameOfHospital} • Surgeon:{' '}
                        <Text
                          style={{ ...font(12, '700'), color: colors.primary }}
                        >
                          {row.PP_Surgeon}
                        </Text>
                      </Text>
                      <Text
                        style={{
                          ...font(12, '400'),
                          color: colors.textMuted,
                          marginTop: 1,
                        }}
                      >
                        Created by {row.createdBy}
                      </Text>
                    </View>

                    <View className="items-end" style={{ gap: 8 }}>
                      <StatusPill
                        label={row.procedureCompleted ? 'Closed' : 'Open'}
                        tone={row.procedureCompleted ? 'success' : 'warning'}
                      />
                      <ChevronRight
                        size={18}
                        color={colors.textMuted}
                        strokeWidth={2.4}
                      />
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </SectionCard>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
