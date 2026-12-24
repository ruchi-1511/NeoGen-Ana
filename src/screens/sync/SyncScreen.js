import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import SafeAreaView from '../../components/layout/SafeArea';
import { Wifi, WifiOff, RefreshCw, CloudCheck, CloudOff, CloudUpload } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useSync } from '../../context/SyncContext';
import AppHeader from '../../components/layout/AppHeader';
import AppStatusBar from '../../components/layout/AppStatusBar';
import SectionCard, { EmptyState } from '../../components/ui/SectionCard';
import PrimaryButton from '../../components/ui/PrimaryButton';
import { timeLabel } from '../../components/feedback/SyncBanner';
import { useHardwareBack } from '../../navigation/flow';
import { groupConflicts, labelOfKey } from '../../offline/merge';
import { toneColors } from '../../utils/toneColors';
import { countLabel } from '../../utils/names';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import Animated from 'react-native-reanimated';
import { rowEntering } from '../../utils/motion';

// A short, readable preview of a stored value for the "mine / server's" comparison.
export const preview = value => {
  if (value === undefined || value === null || value === '') return 'empty';
  if (Array.isArray(value)) return countLabel(value.length, 'entry', 'entries');
  if (typeof value === 'object') return 'details';
  const text = String(value);
  return text.length > 40 ? `${text.slice(0, 40)}...` : text;
};

// What a waiting change is, in the doctor's words.
export const describeItem = item => {
  const p = item.payload || {};
  if (item.kind === 'patient.save') {
    const name = p.PP_Name || 'Patient case';
    return { title: name, note: item.isNew ? 'New patient, not on the server yet' : 'Changes to a case' };
  }
  if (item.kind === 'appointment.save') {
    return {
      title: p.patientName ? `Appointment: ${p.patientName}` : 'Appointment',
      note: item.isNew ? 'New appointment' : 'Appointment changes',
    };
  }
  return { title: `To-do: ${p.taskText || p.todo || ''}`, note: 'New to-do' };
};

function ItemRow({ item, last, index = 0, children }) {
  const { colors } = useTheme();
  const { title, note } = describeItem(item);
  return (
    <Animated.View
      entering={rowEntering(index)}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.divider,
      }}
    >
      <Text numberOfLines={1} style={{ ...font(14, '700'), color: colors.textPrimary }}>
        {title}
      </Text>
      <Text style={{ ...font(12, '500'), color: colors.textSecondary, marginTop: 2 }}>
        {note}
      </Text>
      {children}
    </Animated.View>
  );
}

// One conflicting case: per stage group, the doctor keeps this phone's version or takes the server's.
function ConflictCard({ item, last, onResolve }) {
  const { colors } = useTheme();
  const [choices, setChoices] = useState({});
  const [busy, setBusy] = useState(false);
  const groups = groupConflicts(item.conflicts || []);
  const decided = groups.every(g => choices[g.name]);
  const pick = (name, value) => setChoices(prev => ({ ...prev, [name]: value }));

  const send = async () => {
    const byKey = {};
    groups.forEach(g => g.items.forEach(c => (byKey[c.key] = choices[g.name])));
    setBusy(true);
    try {
      await onResolve(item.seq, byKey);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ItemRow item={item} last={last}>
      {groups.map(group => {
        const chosen = choices[group.name];
        return (
          <View
            key={group.name}
            style={{
              marginTop: 10,
              padding: 10,
              borderRadius: radius.sm,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surfaceAlt,
            }}
          >
            <Text style={{ ...font(13, '700'), color: colors.textPrimary }}>{group.name}</Text>
            {group.items.map(c => (
              <Text
                key={c.key}
                style={{ ...font(12, '500'), color: colors.textSecondary, marginTop: 4 }}
              >
                {labelOfKey(c.key)}: this phone "{preview(c.mine)}", server "{preview(c.server)}"
              </Text>
            ))}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <PrimaryButton
                title="Keep mine"
                size="sm"
                variant={chosen === 'mine' ? 'soft' : 'outline'}
                onPress={() => pick(group.name, 'mine')}
                accessibilityLabel={`Keep my version of ${group.name}`}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Use server's"
                size="sm"
                variant={chosen === 'server' ? 'soft' : 'outline'}
                onPress={() => pick(group.name, 'server')}
                accessibilityLabel={`Use the server's version of ${group.name}`}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        );
      })}
      <PrimaryButton
        title="Send my decision"
        size="md"
        disabled={!decided}
        loading={busy}
        onPress={send}
        style={{ marginTop: 12 }}
      />
    </ItemRow>
  );
}

/** What waits to be sent, what could not be sent, and what needs a decision. Opened from the banner. */
export default function SyncScreen({ navigation }) {
  const { colors } = useTheme();
  const sync = useSync();
  const goBack = useCallback(() => {
    if (navigation.canGoBack && navigation.canGoBack()) navigation.goBack();
    else navigation.navigate('Dashboard');
    return true;
  }, [navigation]);
  useHardwareBack(goBack);
  // "Last updated" moves on every successful read, so read it again each time the screen is shown.
  const { refresh } = sync;
  useEffect(() => {
    if (refresh) refresh();
    return navigation.addListener?.('focus', () => refresh?.());
  }, [navigation, refresh]);

  const conflicts = sync.items.filter(i => i.status === 'conflict');
  const failed = sync.items.filter(i => i.status === 'failed');
  const waiting = sync.items.filter(i => i.status === 'pending');
  const when = timeLabel(sync.lastSync);
  const tone = toneColors(colors, sync.online ? 'closed' : 'warning');
  const StatusIcon = sync.workOffline ? CloudOff : sync.online ? Wifi : WifiOff;
  const allDone = sync.items.length === 0;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />
      <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: colors.surface }}>
        <AppHeader title="Sync status" onBack={goBack} />
        <ScrollView
          contentContainerStyle={{ paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              margin: 16,
              padding: 14,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: tone.border,
              backgroundColor: tone.bg,
            }}
          >
            <StatusIcon size={20} color={tone.color} strokeWidth={2.4} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ ...font(14, '700'), color: tone.color }}>
                {sync.workOffline ? 'Working offline' : sync.online ? 'Online' : 'Offline'}
              </Text>
              <Text style={{ ...font(12, '500'), color: colors.textSecondary, marginTop: 2 }}>
                {when ? `Last updated ${when}` : 'Not updated yet on this phone'}
              </Text>
            </View>
            {sync.workOffline ? (
              <PrimaryButton
                title="Go online"
                size="sm"
                variant="soft"
                icon={CloudUpload}
                onPress={() => sync.setWorkOffline(false)}
                style={{ width: 'auto' }}
              />
            ) : (
              <PrimaryButton
                title="Sync now"
                size="sm"
                variant="soft"
                icon={RefreshCw}
                loading={sync.syncing}
                disabled={!sync.online || sync.syncing}
                onPress={sync.syncNow}
                style={{ width: 'auto' }}
              />
            )}
          </View>

          {allDone ? (
            <View style={{ marginHorizontal: 16 }}>
              <EmptyState icon={CloudCheck} message="Everything is synced" />
            </View>
          ) : null}

          {conflicts.length ? (
            <SectionCard
              title="Needs your decision"
              subtitle="The server changed the same details while you were offline."
            >
              {conflicts.map((item, i) => (
                <ConflictCard
                  key={item.seq}
                  item={item}
                  last={i === conflicts.length - 1}
                  onResolve={sync.resolve}
                />
              ))}
            </SectionCard>
          ) : null}

          {failed.length ? (
            <SectionCard
              title="Could not be sent"
              subtitle="The server refused these changes."
              headerRight={
                <PrimaryButton
                  title="Retry"
                  size="sm"
                  variant="soft"
                  onPress={sync.retryFailed}
                  disabled={!sync.online || sync.syncing}
                  style={{ width: 'auto' }}
                />
              }
            >
              {failed.map((item, i) => (
                <ItemRow key={item.seq} item={item} index={i} last={i === failed.length - 1}>
                  <Text style={{ ...font(12, '600'), color: colors.error, marginTop: 4 }}>
                    {item.error || 'The server refused this change.'}
                  </Text>
                </ItemRow>
              ))}
            </SectionCard>
          ) : null}

          {waiting.length ? (
            <SectionCard
              title="Waiting to sync"
              subtitle="Saved on this phone. They are sent automatically when the connection is back."
            >
              {waiting.map((item, i) => (
                <ItemRow key={item.seq} item={item} index={i} last={i === waiting.length - 1} />
              ))}
            </SectionCard>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
