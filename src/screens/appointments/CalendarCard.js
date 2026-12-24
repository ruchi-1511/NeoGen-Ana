import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Calendar } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import CalendarPicker, {
  formatLongDate,
} from '../../components/form/CalendarPicker';
import SectionCard from '../../components/ui/SectionCard';
import StatusPill from '../../components/ui/StatusPill';
import PrimaryButton from '../../components/ui/PrimaryButton';
import { dayKey } from './appointmentHelpers';

/** Schedule calendar with the selected-day summary. */
export default function CalendarCard({
  selectedKey,
  onSelectDay,
  markedKeys,
  filterByDate,
  onToggleFilter,
  selectedCount,
  cancelledCount = 0,
  isTodaySelected,
}) {
  const { colors } = useTheme();
  return (
    <SectionCard
      title="Schedule Calendar"
      subtitle="Tap a day to see its appointments."
      headerRight={
        <TouchableOpacity
          onPress={() => onToggleFilter()}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityState={{ selected: filterByDate }}
          accessibilityLabel={
            filterByDate ? 'Show all dates' : 'Filter by selected date'
          }
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
        >
          <Text
            style={{
              ...font(12, '700'),
              color: filterByDate ? colors.primaryDark : colors.textMuted,
            }}
          >
            {filterByDate ? 'Show All Dates' : 'Filter by Date'}
          </Text>
        </TouchableOpacity>
      }
    >
      <CalendarPicker
        selectedKey={selectedKey}
        onSelect={onSelectDay}
        markedKeys={markedKeys}
      />

      {/* Selected day summary */}
      <View
        className="flex-row items-center justify-between"
        style={{
          marginHorizontal: 16,
          marginBottom: 16,
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 12,
          backgroundColor: colors.primarySoft,
          borderWidth: 1,
          borderColor: colors.primaryBorder,
        }}
      >
        <View
          className="flex-row items-center flex-1"
          style={{ paddingRight: 8 }}
        >
          <View
            className="items-center justify-center"
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              marginRight: 10,
              backgroundColor: colors.primary,
            }}
          >
            <Calendar
              size={16}
              color={colors.textOnPrimary}
              strokeWidth={2.4}
            />
          </View>
          <View className="flex-1">
            <Text
              numberOfLines={2}
              style={{ ...font(14, '700'), color: colors.textPrimary }}
            >
              {formatLongDate(selectedKey)}
            </Text>
            <Text
              style={{
                ...font(12, '400'),
                color: colors.textSecondary,
                marginTop: 1,
              }}
            >
              {selectedCount === 0
                ? 'No appointments'
                : `${selectedCount} appointment${selectedCount > 1 ? 's' : ''}`}
              {cancelledCount ? ` • ${cancelledCount} cancelled` : ''}
            </Text>
          </View>
        </View>

        {isTodaySelected ? (
          <StatusPill label="Today" tone="success" dot />
        ) : (
          <PrimaryButton
            title="Today"
            variant="soft"
            size="sm"
            onPress={() => onSelectDay(dayKey(0))}
          />
        )}
      </View>
    </SectionCard>
  );
}
