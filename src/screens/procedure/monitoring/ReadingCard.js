import React from 'react';
import { View, Text } from 'react-native';
import { Plus } from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import { toneColors, TONE_CYCLE } from '../../../utils/toneColors';
import ToneButton from '../../../components/ui/ToneButton';
import BpField from '../../../components/form/BpField';
import { Field } from '../common/formKit';

/** Add-reading box for one monitor: last reading, the input and an Add button. */
export default function ReadingCard({
  item,
  index,
  last,
  value,
  error,
  onChange,
  onAdd,
}) {
  const { colors } = useTheme();
  const toneName = TONE_CYCLE[index % TONE_CYCLE.length];
  const tone = toneColors(colors, toneName);
  return (
    <View
      key={item.key}
      style={{
        marginBottom: 10,
        padding: 12,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: tone.border,
        backgroundColor: tone.bg,
      }}
    >
      <View
        className="flex-row items-center justify-between"
        style={{ marginBottom: 8 }}
      >
        <Text style={{ ...font(14, '700'), color: colors.textPrimary }}>
          {item.label}
        </Text>
        <Text
          style={{
            ...font(12, '600'),
            color: colors.textSecondary,
          }}
        >
          {last ? `Last ${last.value} · ${last.time}` : 'No readings'}
        </Text>
      </View>
      <View className="flex-row items-start" style={{ gap: 10 }}>
        <View className="flex-1">
          {item.bp ? (
            <BpField
              label=""
              value={value}
              onChangeText={onChange}
              error={error}
            />
          ) : (
            <Field
              placeholder={item.placeholder}
              kind={item.kind}
              min={item.min}
              max={item.max}
              value={value}
              error={error}
              onChangeText={onChange}
            />
          )}
        </View>
        <ToneButton
          title="Add"
          tone={toneName}
          icon={Plus}
          accessibilityLabel={`Add ${item.label} reading`}
          onPress={onAdd}
        />
      </View>
    </View>
  );
}
