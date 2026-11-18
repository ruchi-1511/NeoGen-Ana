import React, { useCallback, useState } from 'react';
import { RefreshControl } from 'react-native';
import { useTheme } from '../context/ThemeContext';

/**
 * Pull-to-refresh for a ScrollView: `<ScrollView refreshControl={usePullRefresh(reload)}>`.
 * `reload` is async; the spinner shows until it settles. Colours follow the theme.
 */
export default function usePullRefresh(reload) {
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }, [reload]);
  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={[colors.primary]}
      tintColor={colors.primary}
      progressBackgroundColor={colors.surface}
    />
  );
}
