import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Plus, Trash2, Scissors, Clock } from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import OptionGroup from '../../../components/form/OptionGroup';
import { YES_BAD } from '../../../utils/severity';
import ToneButton from '../../../components/ui/ToneButton';
import { useCase } from '../../../context/CaseContext';
import { useConfirm } from '../../../components/feedback/ConfirmDialog';
import DateField from '../../../components/form/DateField';
import {
  Row,
  Field,
  NoteField,
  Panel,
  PANEL_TONES,
  YES_NO,
  bindOption,
} from '../common/formKit';

export const EMPTY_PAST_OP = {
  DiagnosisName: '',
  DiagnosisDate: '',
  DiagnosisNotes: '',
};

// The old panel allowed at most 10 entries.
const MAX_PAST_OPS = 10;

export default function PastOperationTab({ data, set, pastOps, setPastOps }) {
  const { colors } = useTheme();
  const o = bindOption(data, set);
  const { confirm, dialog } = useConfirm();
  const { readOnly } = useCase();

  const update = (index, key, value) =>
    setPastOps(prev =>
      prev.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    );

  return (
    <View>
      <Panel title="Past history" icon={Clock} tone="warning" large>
        <OptionGroup
          label="Past History of Hospitalisation / Operation"
          severity={YES_BAD}
          options={YES_NO}
          marginBottom={0}
          {...o('PHO_PHHO')}
        />
      </Panel>

      {data.PHO_PHHO === 'Yes' ? (
        <View>
          {pastOps.map((row, index) => (
            <Panel
              key={index}
              title={`Entry ${index + 1}`}
              icon={Scissors}
              tone={PANEL_TONES[index % PANEL_TONES.length]}
              right={
                index > 0 && !readOnly ? (
                  <TouchableOpacity
                    onPress={() =>
                      confirm({
                        title: `Remove entry ${index + 1}?`,
                        message: 'The details you entered in it will be lost.',
                        confirmLabel: 'Remove',
                        icon: 'delete',
                        onConfirm: () =>
                          setPastOps(prev =>
                            prev.filter((_, i) => i !== index),
                          ),
                      })
                    }
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove entry ${index + 1}`}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Trash2 size={16} color={colors.error} strokeWidth={2.4} />
                  </TouchableOpacity>
                ) : null
              }
            >
              <Row>
                <Field
                  label="Name"
                  placeholder="Operation / diagnosis"
                  value={row.DiagnosisName}
                  onChangeText={v => update(index, 'DiagnosisName', v)}
                />
                <DateField
                  compact
                  slash
                  notFuture
                  yearButtons
                  label="Date"
                  placeholder="DD/MM/YYYY"
                  value={row.DiagnosisDate}
                  onChange={v => update(index, 'DiagnosisDate', v)}
                />
              </Row>
              <Row marginBottom={0}>
                <NoteField
                  label="Special Notes"
                  placeholder="Notes"
                  value={row.DiagnosisNotes}
                  onChangeText={v => update(index, 'DiagnosisNotes', v)}
                />
              </Row>
            </Panel>
          ))}
          {pastOps.length < MAX_PAST_OPS && !readOnly ? (
            <ToneButton
              title="Add Another Entry"
              tone={PANEL_TONES[pastOps.length % PANEL_TONES.length]}
              icon={Plus}
              onPress={() => setPastOps(prev => [...prev, EMPTY_PAST_OP])}
            />
          ) : null}
        </View>
      ) : null}
      {dialog}
    </View>
  );
}
