import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { WifiOff, RefreshCw, TriangleAlert, ChevronRight, CloudOff } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useSync } from '../../context/SyncContext';
import { toneColors } from '../../utils/toneColors';
import { countLabel } from '../../utils/names';
import { font } from '../../utils/typography';

// "08:10" style time of the last successful contact with the server.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "7:34 PM" today; an earlier day is named too ("22 Dec, 7:34 PM"), so it does not pass for today's. */
export const timeLabel = (at, now = new Date()) => {
  if (!at) return '';
  const d = new Date(at);
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === now.toDateString() ? time : `${d.getDate()} ${MONTHS[d.getMonth()]}, ${time}`;
};

/** What the banner says, from the sync state (also used by the Sync screen's header). */
export const bannerState = ({
  online,
  syncing,
  pending,
  failed,
  conflicts,
  lastSync,
  workOffline = false,
}) => {
  const waiting = pending + failed + conflicts;
  // The doctor chose to work offline: say so (not "no connection"), with what waits to upload.
  if (workOffline) {
    return {
      tone: 'warning',
      icon: 'manual',
      text: waiting
        ? `Working offline · ${countLabel(waiting, 'change')} to upload`
        : 'Working offline · changes stay on this phone',
    };
  }
  if (conflicts > 0) {
    return {
      tone: 'warning',
      icon: 'alert',
      text: `${countLabel(conflicts, 'change')} ${conflicts === 1 ? 'needs' : 'need'} your decision`,
    };
  }
  if (failed > 0) {
    return { tone: 'error', icon: 'alert', text: `${countLabel(failed, 'change')} could not be sent` };
  }
  if (!online) {
    const when = timeLabel(lastSync);
    return {
      tone: 'warning',
      icon: 'offline',
      text: waiting
        ? `Offline · ${countLabel(waiting, 'change')} waiting`
        : `Offline · showing saved data${when ? `, updated ${when}` : ''}`,
    };
  }
  if (waiting > 0) {
    return {
      tone: 'info',
      icon: 'sync',
      text: syncing
        ? `Syncing ${countLabel(waiting, 'change')}...`
        : `${countLabel(waiting, 'change')} waiting to sync`,
    };
  }
  return null;
};

const ICONS = { offline: WifiOff, manual: CloudOff, sync: RefreshCw, alert: TriangleAlert };

/** Slim bar under a screen's header: offline, changes waiting, or changes that need attention. Opens the Sync screen. */
export default function SyncBanner() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const sync = useSync();
  const state = bannerState(sync);
  // The Sync screen shows all of this itself.
  if (!state || route.name === 'SyncStatus') return null;
  const tone = toneColors(colors, state.tone);
  const Icon = ICONS[state.icon];
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('SyncStatus')}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`${state.text}. Open sync status.`}
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 36,
        paddingHorizontal: 16,
        backgroundColor: tone.bg,
        borderBottomWidth: 1,
        borderBottomColor: tone.border,
      }}
    >
      <Icon size={14} color={tone.color} strokeWidth={2.4} />
      <Text
        numberOfLines={1}
        style={[font(12, '700'), { flex: 1, marginLeft: 8, color: tone.color }]}
      >
        {state.text}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[font(12, '700'), { color: tone.color }]}>Details</Text>
        <ChevronRight size={14} color={tone.color} strokeWidth={2.4} />
      </View>
    </TouchableOpacity>
  );
}
