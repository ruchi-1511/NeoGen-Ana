import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ban, MapPin } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import StatusPill from '../../components/ui/StatusPill';
import PrimaryButton from '../../components/ui/PrimaryButton';
import ToneButton from '../../components/ui/ToneButton';
import { font } from '../../utils/typography';

/**
 * One patient procedure in a list. Tapping it opens Start Anesthesia Case / View Chart.
 * `onStart(item)` and `onChart(item)` open the case; `selected` / `onToggle(item)` control the open row.
 * `onCancel(item)` (open procedures only) adds Cancel Procedure.
 * Memoised: with stable handlers, a long list redraws only the rows that changed.
 */
function ProcedureRow({
  item,
  isLast,
  selected,
  onToggle,
  onStart,
  onChart,
  onCancel,
}) {
  const { colors } = useTheme();
  const isOpen = item.status === 'Open';

  return (
    <TouchableOpacity
      onPress={() => onToggle(item)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ expanded: selected }}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: colors.surface,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: colors.divider,
      }}
    >
      {selected ? (
        <View
          className="absolute left-0"
          style={{
            top: 8,
            bottom: 8,
            width: 4,
            backgroundColor: colors.primary,
            borderTopRightRadius: 3,
            borderBottomRightRadius: 3,
          }}
        />
      ) : null}

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1" style={{ paddingRight: 8 }}>
          <Text
            numberOfLines={1}
            style={{
              ...font(14.5, '700'),
              color: colors.textPrimary,
              marginRight: 6,
              flexShrink: 1,
            }}
          >
            {item.patientName}
          </Text>
          <Text
            style={{
              ...font(13, '700'),
              color: colors.primaryDark,
              marginRight: 4,
            }}
          >
            {item.gender === 'Female' ? '♀' : '♂'}
          </Text>
          {item.age ? (
            <Text style={{ ...font(12.5, '500'), color: colors.textSecondary }}>
              {item.age} yrs
            </Text>
          ) : null}
        </View>
        <StatusPill
          label={item.status}
          tone={isOpen ? 'info' : item.status === 'Cancelled' ? 'error' : 'success'}
          dot
          bordered
        />
      </View>

      {item.procedure ? (
        <Text
          numberOfLines={1}
          style={{ ...font(13.5, '700'), color: colors.primary, marginTop: 2 }}
        >
          {item.procedure}
        </Text>
      ) : null}

      <View
        className="flex-row items-center justify-between"
        style={{ marginTop: 4 }}
      >
        <View className="flex-row items-center flex-1">
          <MapPin size={12} color={colors.textMuted} style={{ marginRight: 4 }} />
          <Text
            numberOfLines={1}
            style={{
              ...font(12.5, '500'),
              color: colors.textSecondary,
              flexShrink: 1,
            }}
          >
            {[item.hospital, item.doctor].filter(Boolean).join(' • ') || '—'}
          </Text>
        </View>
        <Text style={{ ...font(12, '500'), color: colors.textSecondary }}>
          {item.date}
        </Text>
      </View>

      {selected ? (
        <View className="flex-row" style={{ marginTop: 12, gap: 8 }}>
          <PrimaryButton
            title={isOpen ? 'Start Anesthesia Case' : 'View Case'}
            variant="soft"
            size="sm"
            onPress={() => onStart(item)}
            style={{ flex: 7 }}
          />
          <PrimaryButton
            title="View Chart"
            variant="secondary"
            size="sm"
            onPress={() => onChart(item)}
            style={{ flex: 3 }}
          />
        </View>
      ) : null}

      {selected && isOpen && onCancel ? (
        <ToneButton
          title="Cancel Procedure"
          tone="error"
          size="sm"
          icon={Ban}
          onPress={() => onCancel(item)}
          style={{ marginTop: 8 }}
        />
      ) : null}
    </TouchableOpacity>
  );
}

export default React.memo(ProcedureRow);
