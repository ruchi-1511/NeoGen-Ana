import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import AppHeader from '../components/AppHeader';
import FormHeading from '../components/FormHeading';
import FilterChip from '../components/FilterChip';
import { EmptyState } from '../components/SectionCard';
import { useHardwareBack } from '../navigation/flow';
import MonitorChart from './monitoring/MonitorChart';
import ReadingCard from './monitoring/ReadingCard';
import {
  MONITORS,
  OPTIONAL_GROUPS,
  ROUTINE,
  SEED,
  ALL,
  nowLabel,
  problemWith,
} from './monitoring/monitors';
import AppStatusBar from '../components/AppStatusBar';

export default function MonitoringGraphScreen({ navigation, route }) {
  const { colors } = useTheme();
  // Set when opened from a procedure screen's Graph button; from the drawer it is empty.
  const from = route.params?.from;
  useHardwareBack(() => {
    if (from) {
      navigation.navigate(from);
      return true;
    }
    return false;
  });
  const [readings, setReadings] = useState(SEED);
  const [entry, setEntry] = useState({});
  const [problems, setProblems] = useState({});
  const [selected, setSelected] = useState('pulse');
  const [showMore, setShowMore] = useState(false);

  const showAll = selected === ALL;
  // The All view draws only monitors with enough readings for a graph.
  const charted = MONITORS.filter(
    item => (readings[item.key] || []).length >= 2,
  );
  const monitor = MONITORS.find(item => item.key === selected);
  const list = readings[selected] || [];

  const add = item => {
    const key = item.key;
    const value = (entry[key] || '').trim();
    const problem = problemWith(item, value);
    setProblems(prev => ({ ...prev, [key]: problem }));
    if (problem) return;
    setReadings(prev => ({
      ...prev,
      [key]: [...(prev[key] || []), { value, time: nowLabel() }],
    }));
    setEntry(prev => ({ ...prev, [key]: '' }));
    if (selected !== ALL) setSelected(key);
  };

  const setValue = (key, value) => {
    setEntry(prev => ({ ...prev, [key]: value }));
    setProblems(prev => ({ ...prev, [key]: '' }));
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
          title="Monitoring Graph"
          subtitle="Vitals during the procedure"
          onBack={from ? () => navigation.navigate(from) : undefined}
        />

        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView
            className="flex-1"
            contentContainerStyle={{
              paddingHorizontal: 24,
              paddingTop: 12,
              paddingBottom: 24,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {showAll ? (
              charted.length ? (
                charted.map(item => (
                  <View key={item.key}>
                    <FormHeading
                      title={item.label}
                      note={`${readings[item.key].length} readings`}
                    />
                    <MonitorChart
                      item={item}
                      items={readings[item.key]}
                      compact
                    />
                  </View>
                ))
              ) : (
                <EmptyState message="Add at least 2 readings to see a graph" />
              )
            ) : (
              <View>
                <FormHeading
                  title={monitor.label}
                  note={`${list.length} readings`}
                />
                <MonitorChart item={monitor} items={list} />
              </View>
            )}

            <View
              className="flex-row flex-wrap"
              style={{ gap: 8, marginTop: 8, marginBottom: 16 }}
            >
              <FilterChip
                soft
                label="All"
                selected={showAll}
                onPress={() => setSelected(ALL)}
              />
              {MONITORS.slice(0, ROUTINE).map(item => (
                <FilterChip
                  soft
                  key={item.key}
                  label={item.label}
                  selected={item.key === selected}
                  onPress={() => setSelected(item.key)}
                />
              ))}
              <FilterChip
                soft
                label={showMore ? 'Less' : 'More (18)'}
                selected={showMore || MONITORS.indexOf(monitor) >= ROUTINE}
                onPress={() => setShowMore(prev => !prev)}
              />
            </View>

            {showMore
              ? OPTIONAL_GROUPS.map(group => (
                  <View key={group.title} style={{ marginBottom: 12 }}>
                    <Text
                      style={{
                        ...font(12, '700'),
                        color: colors.textPrimary,
                        marginBottom: 6,
                      }}
                    >
                      {group.title}
                    </Text>
                    <View className="flex-row flex-wrap" style={{ gap: 8 }}>
                      {group.items.map(([key, label]) => (
                        <FilterChip
                          soft
                          key={key}
                          label={label}
                          selected={key === selected}
                          onPress={() => setSelected(key)}
                        />
                      ))}
                    </View>
                  </View>
                ))
              : null}

            <FormHeading
              title="Add reading"
              note={
                showAll
                  ? 'Time is set to now'
                  : `${monitor.label} · time is set to now`
              }
            />
            {(showAll ? MONITORS.slice(0, ROUTINE) : [monitor]).map(item => (
              <ReadingCard
                key={item.key}
                item={item}
                index={MONITORS.indexOf(item)}
                last={(readings[item.key] || []).slice(-1)[0]}
                value={entry[item.key] || ''}
                error={problems[item.key]}
                onChange={value => setValue(item.key, value)}
                onAdd={() => add(item)}
              />
            ))}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
