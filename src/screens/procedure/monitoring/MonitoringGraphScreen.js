import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
} from 'react-native';
import SafeAreaView from '../../../components/layout/SafeArea';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import AppHeader from '../../../components/layout/AppHeader';
import FormHeading from '../../../components/ui/FormHeading';
import FilterChip from '../../../components/ui/FilterChip';
import { EmptyState } from '../../../components/ui/SectionCard';
import { useHardwareBack } from '../../../navigation/flow';
import MonitorChart from './MonitorChart';
import ReadingCard from './ReadingCard';
import {
  MONITORS,
  OPTIONAL_GROUPS,
  ROUTINE,
  ALL,
  nowLabel,
  problemWith,
} from './monitors';
import AppStatusBar from '../../../components/layout/AppStatusBar';
import KeyboardAvoider from '../../../components/layout/KeyboardAvoider';
import { useCase } from '../../../context/CaseContext';
import { useToast } from '../../../context/ToastContext';
import LoadingOverlay from '../../../components/feedback/LoadingOverlay';
import { fromRecord, newEntry, toPayload } from './apiMap';
import useLeaveGuard from '../../../hooks/useLeaveGuard';
import useScreenFocused from '../../../hooks/useScreenFocused';

export default function MonitoringGraphScreen({ navigation, route }) {
  const { colors } = useTheme();
  // Set when opened from a procedure screen's Graph button; from the drawer it is empty.
  const from = route.params?.from;
  // Readings come from the saved case record; adding one saves the monitor's list at once.
  const {
    record,
    savePatient,
    readOnly,
    patientId,
    caseKey,
    loadPatient,
    patientName,
    setStageUnsaved,
    resumeCase,
  } = useCase();
  const focused = useScreenFocused();
  useEffect(() => {
    if (focused) resumeCase?.();
  }, [focused, resumeCase]);
  const { guard, dialog } = useLeaveGuard();
  const toast = useToast();
  const readings = useMemo(() => fromRecord(record), [record]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [entry, setEntry] = useState({});
  const [problems, setProblems] = useState({});
  const [selected, setSelected] = useState('pulse');
  const [showMore, setShowMore] = useState(false);

  // A new case starts with empty boxes (typed text must not follow the user to another patient).
  // Done while rendering, so an old reading is never reported as unsaved for the new case.
  const [shownKey, setShownKey] = useState(caseKey);
  if (shownKey !== caseKey) {
    setShownKey(caseKey);
    setEntry({});
    setProblems({});
  }

  // A typed reading that was not added is kept in no draft, so leaving the case asks first.
  const unsent = !readOnly && Object.values(entry).some(value => String(value || '').trim() !== '');
  useEffect(() => {
    setStageUnsaved('Monitoring:lost', unsent);
  }, [unsent, caseKey, setStageUnsaved]);

  // Back to a procedure step keeps the typed reading; only leaving the case asks.
  const goBack = () => {
    const leave = () => navigation.navigate(from);
    if (from !== 'Dashboard' && from !== 'ProcedureList') {
      leave();
      return;
    }
    guard(() => {
      setEntry({});
      leave();
    });
  };
  useHardwareBack(() => {
    if (from) {
      goBack();
      return true;
    }
    return false;
  });

  // Opened from the Dashboard (View Chart): load this patient's record unless it is already here.
  useEffect(() => {
    if (!patientId || record.ID === patientId) return undefined;
    let alive = true;
    setLoading(true);
    loadPatient()
      .catch(e => alive && toast.error(e.message || 'Could not load the patient.'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // Only a different case reloads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseKey, patientId]);

  const showAll = selected === ALL;
  // The All view draws only monitors with enough readings for a graph.
  const charted = MONITORS.filter(
    item => (readings[item.key] || []).length >= 2,
  );
  const monitor = MONITORS.find(item => item.key === selected);
  const list = readings[selected] || [];

  const add = async item => {
    const key = item.key;
    const value = (entry[key] || '').trim();
    const problem = problemWith(item, value);
    setProblems(prev => ({ ...prev, [key]: problem }));
    if (problem || saving) return;
    if (readOnly) {
      toast.error('This case is read only, so readings cannot be added.');
      return;
    }
    if (!record.ID) {
      toast.error('Save the Patient Profile first, then add readings.');
      return;
    }
    setSaving(true);
    try {
      await savePatient(toPayload(record, key, newEntry(value, nowLabel())));
      setEntry(prev => ({ ...prev, [key]: '' }));
      if (selected !== ALL) setSelected(key);
    } catch (e) {
      toast.error(e.message || 'Could not save the reading. Please try again.');
    } finally {
      setSaving(false);
    }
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
          subtitle={patientName || 'New patient'}
          decor="plus"
          onBack={from ? goBack : undefined}
        />

        <KeyboardAvoider>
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

            {readOnly ? null : (
              <>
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
              </>
            )}
          </ScrollView>
        </KeyboardAvoider>
      </SafeAreaView>
      <LoadingOverlay visible={loading} message="Loading patient" />
      {dialog}
    </View>
  );
}
