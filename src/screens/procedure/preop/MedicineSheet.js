import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import { Plus, Trash2, Pill } from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import PrimaryButton from '../../../components/ui/PrimaryButton';
import OptionGroup from '../../../components/form/OptionGroup';
import { SheetBackdrop, SheetDecor, useSheetBottom } from '../../../components/layout/SheetHeader';
import { useConfirm } from '../../../components/feedback/ConfirmDialog';
import { Row, Field } from '../common/formKit';
import KeyboardAvoider from '../../../components/layout/KeyboardAvoider';
import { ScrollToErrorContext } from '../../../components/layout/ScrollToError';

const DOSAGE_UNITS = ['Gm', 'mG', 'uG', 'mL', 'Units'];
export const EMPTY_MEDICINE = { name: '', Dosage: '', unit: '', Frequency: '' };

/** Bottom sheet for the "Add Entry" medicine list (name, dosage, unit, frequency). */
export default function MedicineSheet({
  title,
  rows: initialRows,
  onClose,
  onSave,
}) {
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const sheetBottom = useSheetBottom();
  const { confirm, dialog } = useConfirm();
  const [rows, setRows] = useState(
    initialRows?.length ? initialRows : [EMPTY_MEDICINE],
  );
  const [errors, setErrors] = useState({});
  const scrollRef = useRef(null);
  const tops = useRef({});
  const filled = row =>
    Object.values(row).some(value => String(value || '').trim());

  const update = (index, key, value) => {
    setRows(prev =>
      prev.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    );
    if (errors[index]) setErrors(prev => ({ ...prev, [index]: undefined }));
  };
  // A new medicine opens at the bottom of the list, in view.
  const addRow = () => {
    setRows(prev => [...prev, EMPTY_MEDICINE]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };
  // Rows left empty are dropped; a row with details but no name must be named first.
  const save = () => {
    const kept = rows.filter(filled);
    const found = {};
    kept.forEach(row => {
      if (!String(row.name || '').trim()) found[rows.indexOf(row)] = 'Enter the medicine name';
    });
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first !== undefined) {
      scrollRef.current?.scrollTo({
        y: Math.max(0, (tops.current[first] || 0) - 8),
        animated: true,
      });
      return;
    }
    onSave(kept);
  };
  const remove = index =>
    !filled(rows[index])
      ? setRows(prev => prev.filter((_, i) => i !== index))
      : confirm({
      title: `Remove medicine ${index + 1}?`,
      message: 'The details you entered in it will be lost.',
      confirmLabel: 'Remove',
      icon: 'delete',
      onConfirm: () => setRows(prev => prev.filter((_, i) => i !== index)),
    });

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoider
        style={{ justifyContent: 'flex-end', backgroundColor: colors.overlay }}
      >
        <SheetBackdrop onPress={onClose} />
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingHorizontal: 24,
            paddingTop: 18,
            paddingBottom: sheetBottom,
          }}
        >
          <SheetDecor icon={Pill} />
          <Text style={{ ...font(18, '700'), color: colors.textPrimary }}>
            {title}
          </Text>
          <View
            className="flex-row items-center"
            style={{ marginTop: 6, marginBottom: 14 }}
          >
            <View
              style={{
                width: 32,
                height: 4,
                borderRadius: 2,
                marginRight: 4,
                backgroundColor: colors.primary,
              }}
            />
            <View
              style={{
                width: 14,
                height: 4,
                borderRadius: 2,
                backgroundColor: colors.accent,
              }}
            />
            <Text
              style={{
                ...font(12, '600'),
                color: colors.textSecondary,
                marginLeft: 10,
              }}
            >
              Medicine entry
            </Text>
          </View>

          {React.createElement(
            ScrollView,
            {
              ref: scrollRef,
              style: { maxHeight: height * 0.5 },
              showsVerticalScrollIndicator: false,
              keyboardShouldPersistTaps: 'handled',
            },
            <ScrollToErrorContext.Provider value={null}>
            {rows.map((row, index) => (
              <View
                key={index}
                onLayout={event => {
                  tops.current[index] = event.nativeEvent.layout.y;
                }}
                style={{
                  padding: 12,
                  marginBottom: 10,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surfaceAlt,
                }}
              >
                <View
                  className="flex-row items-center justify-between"
                  style={{ marginBottom: 8 }}
                >
                  <Text
                    style={{ ...font(13, '700'), color: colors.primaryDark }}
                  >
                    Medicine {index + 1}
                  </Text>
                  {rows.length > 1 ? (
                    <TouchableOpacity
                      onPress={() => remove(index)}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove medicine ${index + 1}`}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Trash2
                        size={16}
                        color={colors.error}
                        strokeWidth={2.4}
                      />
                    </TouchableOpacity>
                  ) : null}
                </View>
                <Row>
                  <Field
                    label="Medicine Name"
                    placeholder="Name"
                    value={row.name}
                    error={errors[index]}
                    onChangeText={v => update(index, 'name', v)}
                  />
                </Row>
                <Row marginBottom={8}>
                  <Field
                    kind="decimal"
                    label="Dosage"
                    placeholder="Dosage"
                    value={row.Dosage}
                    onChangeText={v => update(index, 'Dosage', v)}
                  />
                  <Field
                    kind="frequency"
                    label="Frequency"
                    placeholder="e.g. 1-0-1"
                    value={row.Frequency}
                    onChangeText={v => update(index, 'Frequency', v)}
                  />
                </Row>
                <OptionGroup
                  label="Unit"
                  options={DOSAGE_UNITS}
                  value={row.unit}
                  onChange={v => update(index, 'unit', v)}
                  marginBottom={0}
                />
              </View>
            ))}
            </ScrollToErrorContext.Provider>,
          )}

          <PrimaryButton
            title="Add Another Medicine"
            variant="ghost"
            size="md"
            icon={Plus}
            onPress={addRow}
          />

          <View className="flex-row" style={{ gap: 10, marginTop: 8 }}>
            <PrimaryButton
              title="Cancel"
              variant="secondary"
              size="md"
              onPress={onClose}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              title="Save"
              variant="soft"
              size="md"
              onPress={save}
              style={{ flex: 1 }}
            />
          </View>
        </View>
        {dialog}
      </KeyboardAvoider>
    </Modal>
  );
}
