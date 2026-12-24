import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { radius } from '../../../utils/theme';
import LineChart from '../../../components/ui/LineChart';
import { EmptyState } from '../../../components/ui/SectionCard';
import { buildSeries } from './monitors';

/** One monitor's chart in a bordered box; `compact` is the shorter chart used under All. */
export default function MonitorChart({ item, items, compact = false }) {
  const { colors } = useTheme();
  return (
    <View
      key={item.key}
      style={{
        marginBottom: compact ? 10 : 14,
        padding: compact ? 8 : 12,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      {items.length >= 2 ? (
        <LineChart
          series={buildSeries(item, items)}
          labels={items.map((r, i) => {
            const t = r.time.slice(0, 5);
            // Two readings in the same minute: show the time once.
            return i > 0 && items[i - 1].time.slice(0, 5) === t ? '' : t;
          })}
          height={compact ? 140 : undefined}
        />
      ) : (
        <EmptyState message="Add at least 2 readings to see the graph" />
      )}
    </View>
  );
}
