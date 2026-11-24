import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { X } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import SearchBar from '../../components/form/SearchBar';
import FilterChip from '../../components/ui/FilterChip';
import DateField from '../../components/form/DateField';
import { radius } from '../../utils/theme';
import { STATUS_FILTERS } from './dashboardHelpers';

// SearchBar, chips and date boxes share one height.
const FIELD_HEIGHT = 40;

/** Search box, status chips and date range for the procedure lists (Dashboard card and All Procedures). */
export default function ProcedureFilters({
  query,
  onQueryChange,
  status,
  onStatusChange,
  from,
  onFromChange,
  to,
  onToChange,
}) {
  const { colors } = useTheme();
  return (
    <View>
      <View className="flex-row items-center" style={{ gap: 6 }}>
        <SearchBar
          style={{ flex: 1 }}
          value={query}
          onChangeText={onQueryChange}
          placeholder="Filter..."
          accessibilityLabel="Filter patients"
        />
        {STATUS_FILTERS.map(item => (
          <FilterChip
            soft
            height={FIELD_HEIGHT}
            key={item}
            label={item}
            selected={status === item}
            onPress={() => onStatusChange(item)}
          />
        ))}
      </View>
      <View className="flex-row items-end" style={{ gap: 8, marginTop: 8 }}>
        <View className="flex-1">
          <DateField
            compact
            fieldHeight={FIELD_HEIGHT}
            label="Start Date"
            placeholder="Select date"
            value={from}
            onChange={onFromChange}
            maxKey={to || undefined}
          />
        </View>
        <View className="flex-1">
          <DateField
            compact
            fieldHeight={FIELD_HEIGHT}
            label="End Date"
            placeholder="Select date"
            value={to}
            onChange={onToChange}
            minKey={from || undefined}
          />
        </View>
        {from || to ? (
          <TouchableOpacity
            onPress={() => {
              onFromChange('');
              onToChange('');
            }}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Clear dates"
            className="items-center justify-center"
            style={{
              width: FIELD_HEIGHT,
              height: FIELD_HEIGHT,
              borderRadius: radius.sm,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <X size={16} color={colors.textPrimary} strokeWidth={2.4} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}
