import React from 'react';
import { View, Text, Switch, TouchableOpacity } from 'react-native';
import {
  CloudOff,
  CloudCheck,
  CloudUpload,
  TriangleAlert,
  WifiOff,
  ChevronRight,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useSync } from '../../context/SyncContext';
import { toneColors } from '../../utils/toneColors';
import { countLabel } from '../../utils/names';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import HeartbeatLoader from '../feedback/HeartbeatLoader';
import ToneButton from '../ui/ToneButton';

/** What the card says, from the sync state (tested). */
export const offlineCardState = ({
  workOffline,
  preparing,
  online,
  syncing,
  pending = 0,
  failed = 0,
  conflicts = 0,
}) => {
  const waiting = pending + failed + conflicts;
  if (preparing) {
    return { kind: 'preparing', tone: 'info', title: 'Saving cases to phone...' };
  }
  if (workOffline) {
    return {
      kind: 'offline',
      tone: 'warning',
      title: 'Working offline',
      note: waiting
        ? `${countLabel(waiting, 'change')} saved on this phone`
        : 'New changes are saved on this phone',
      action: waiting ? 'Go online and upload' : 'Go online',
    };
  }
  if (conflicts + failed > 0) {
    return {
      kind: 'attention',
      tone: 'error',
      title: `${countLabel(conflicts + failed, 'change')} ${
        conflicts + failed === 1 ? 'needs' : 'need'
      } attention`,
    };
  }
  if (!online) {
    return {
      kind: 'noConnection',
      tone: 'warning',
      title: waiting ? `No connection · ${waiting} waiting` : 'No connection',
    };
  }
  if (waiting > 0) {
    return {
      kind: 'uploading',
      tone: 'info',
      title: syncing ? `Uploading ${waiting}...` : `${waiting} waiting to upload`,
    };
  }
  return { kind: 'synced', tone: 'closed', title: 'Online · synced' };
};

const ICONS = {
  offline: CloudOff,
  attention: TriangleAlert,
  noConnection: WifiOff,
  uploading: CloudUpload,
  synced: CloudCheck,
};

/**
 * "Work offline" status card at the top of the drawer menu (option C). Online it is one slim line
 * (state + switch); working offline it grows into a card with the count of changes kept on the
 * phone and a "Go online and upload" button. Tapping a line that needs attention opens the Sync
 * screen through `onOpenSync`.
 */
export default function OfflineCard({ onOpenSync }) {
  const { colors } = useTheme();
  const sync = useSync();
  const state = offlineCardState(sync);
  const tone = toneColors(colors, state.tone);
  const Icon = ICONS[state.kind];
  const busy = state.kind === 'preparing';

  const toggle = (
    <Switch
      value={sync.workOffline || busy}
      disabled={busy}
      onValueChange={on => sync.setWorkOffline(on)}
      trackColor={{ false: colors.border, true: colors.warning }}
      thumbColor={colors.textOnPrimary}
      accessibilityRole="switch"
      accessibilityLabel="Work offline"
      accessibilityState={{ checked: sync.workOffline, disabled: busy }}
    />
  );

  const box = {
    marginHorizontal: 12,
    marginTop: 4,
    marginBottom: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: tone.border,
    backgroundColor: tone.bg,
  };

  if (state.kind === 'offline') {
    return (
      <View style={[box, { padding: 12 }]} accessibilityLiveRegion="polite">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center" style={{ flex: 1 }}>
            <Icon size={18} color={tone.color} strokeWidth={2.4} />
            <Text style={{ ...font(13.5, '700'), marginLeft: 8, color: tone.color }}>
              {state.title}
            </Text>
          </View>
          {toggle}
        </View>
        <Text style={{ ...font(12, '500'), marginTop: 2, marginBottom: 10, color: tone.color }}>
          {state.note}
        </Text>
        <ToneButton
          title={state.action}
          icon={CloudUpload}
          tone="warning"
          size="sm"
          onPress={() => sync.setWorkOffline(false)}
        />
      </View>
    );
  }

  const opensSync = state.kind === 'attention' || state.kind === 'noConnection' || state.kind === 'uploading';
  const Line = opensSync ? TouchableOpacity : View;
  return (
    <View
      className="flex-row items-center"
      style={[box, { minHeight: 48, paddingLeft: 12, paddingRight: 8 }]}
      accessibilityLiveRegion="polite"
    >
      <Line
        className="flex-row items-center"
        style={{ flex: 1, minHeight: 44 }}
        {...(opensSync
          ? {
              onPress: onOpenSync,
              activeOpacity: 0.75,
              accessibilityRole: 'button',
              accessibilityLabel: `${state.title}. Open sync status.`,
            }
          : {})}
      >
        {busy ? (
          <HeartbeatLoader size={22} color={tone.color} />
        ) : (
          <Icon size={16} color={tone.color} strokeWidth={2.4} />
        )}
        <Text
          numberOfLines={1}
          style={{ ...font(12.5, '700'), flex: 1, marginLeft: 8, color: tone.color }}
        >
          {state.title}
        </Text>
        {opensSync ? <ChevronRight size={15} color={tone.color} strokeWidth={2.4} /> : null}
      </Line>
      {toggle}
    </View>
  );
}
