import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Plus, Trash2 } from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { useCase } from '../../../context/CaseContext';
import ToneButton from '../../../components/ui/ToneButton';
import { useConfirm } from '../../../components/feedback/ConfirmDialog';
import { Panel, PANEL_TONES } from './formKit';

export const DOSAGE_UNITS = ['Gm', 'mG', 'uG', 'mL', 'Units'];

export { default as SelectField } from '../../../components/form/SelectField';

/**
 * Repeating entries (antibiotics, medicines, epidural lines...). `renderRow(row, update)` draws
 * the fields of one row; the list owns add and remove. Each row is a `Panel` item card (tone from
 * `tone`, or cycled by position).
 */
export function RowList({
  title,
  items,
  onChange,
  emptyRow,
  addLabel,
  renderRow,
  icon: Icon,
  tone,
}) {
  const { colors } = useTheme();
  const { confirm, dialog } = useConfirm();
  const { readOnly } = useCase();
  const update = (index, key, value) =>
    onChange(
      items.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    );
  const remove = index =>
    confirm({
      title: `Remove ${title} ${index + 1}?`,
      message: 'The details you entered in it will be lost.',
      confirmLabel: 'Remove',
      icon: 'delete',
      onConfirm: () => onChange(items.filter((_, i) => i !== index)),
    });

  return (
    <View style={{ marginBottom: 14 }}>
      {items.map((row, index) => (
        <Panel
          key={index}
          title={`${title} ${index + 1}`}
          icon={Icon}
          tone={tone || PANEL_TONES[index % PANEL_TONES.length]}
          right={
            items.length > 1 && !readOnly ? (
              <TouchableOpacity
                onPress={() => remove(index)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${title} ${index + 1}`}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Trash2 size={16} color={colors.error} strokeWidth={2.4} />
              </TouchableOpacity>
            ) : null
          }
        >
          {renderRow(row, (key, value) => update(index, key, value))}
        </Panel>
      ))}
      {readOnly ? null : (
        <ToneButton
          title={addLabel || `Add ${title}`}
          tone={tone || PANEL_TONES[items.length % PANEL_TONES.length]}
          icon={Plus}
          onPress={() => onChange([...items, emptyRow])}
        />
      )}
      {dialog}
    </View>
  );
}
