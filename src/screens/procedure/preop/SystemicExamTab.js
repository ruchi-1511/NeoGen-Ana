import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { Brain, HeartPulse, Utensils, Wind } from 'lucide-react-native';
import OptionGroup from '../../../components/form/OptionGroup';
import { YES_BAD, NORMAL_ABNORMAL as NORMAL_ABNORMAL_RULE, CONSCIOUS } from '../../../utils/severity';
import { Row, Field, YES_NO, bindText, bindOption, Panel } from '../common/formKit';
import ChipGroup from '../../../components/form/ChipGroup';
import MarkNormalButton, { SYSTEMIC_NORMAL } from './MarkNormalButton';

const NORMAL_ABNORMAL = ['Normal', 'Abnormal'];

// Heart Sounds: the doctor's note of the heart listening findings. Chips add or remove a phrase in the
// note (separated by ";"), and the note can still be edited by hand.
const HEART_SOUNDS = ['S1 S2 present', 'Murmur', 'Gallop', 'Muffled', 'Added sounds'];
const soundParts = text =>
  String(text || '')
    .split(';')
    .map(part => part.trim())
    .filter(Boolean);

// Respiratory findings: each is Yes/No with a note when Yes.
const RESPIRATORY_FINDINGS = [
  { label: 'Ronchi', key: 'RS_Ronchi', noteKey: 'RS_RonchiText' },
  { label: 'Creps', key: 'RS_Creps', noteKey: 'RS_CrepsText' },
  {
    label: 'Reduced Air Entry',
    key: 'RS_Reduced_Air_Entry',
    noteKey: 'RS_Reduced_AirEntryText',
  },
];

export default function SystemicExamTab({ data, set }) {
  const { colors } = useTheme();
  const t = bindText(data, set);
  const o = bindOption(data, set);

  return (
    <View>
      <View style={{ marginBottom: 12 }}>
        <MarkNormalButton data={data} set={set} answers={SYSTEMIC_NORMAL} />
      </View>
      <Panel
        title="Cardio vascular system"
        icon={HeartPulse}
        tone="warning"
        large
      >
        <OptionGroup label="CVS" severity={NORMAL_ABNORMAL_RULE} options={NORMAL_ABNORMAL} {...o('CVC_Cvs')} />
        <Text
          style={{
            ...font(12, '700'),
            color: colors.textPrimary,
            marginBottom: 6,
          }}
        >
          Heart Sounds
        </Text>
        <ChipGroup
          options={HEART_SOUNDS}
          selected={HEART_SOUNDS.filter(chip =>
            soundParts(data.CVC_HeartSounds)
              .map(part => part.toLowerCase())
              .includes(chip.toLowerCase()),
          )}
          severity={{ Murmur: 'bad', Gallop: 'bad', Muffled: 'warn', 'Added sounds': 'warn' }}
          onToggle={chip => {
            const parts = soundParts(data.CVC_HeartSounds);
            const has = parts.some(part => part.toLowerCase() === chip.toLowerCase());
            set(
              'CVC_HeartSounds',
              (has
                ? parts.filter(part => part.toLowerCase() !== chip.toLowerCase())
                : [...parts, chip]
              ).join('; '),
            );
          }}
        />
        <View style={{ height: 12 }} />
        <Row>
          <Field
            label="Heart sounds note"
            placeholder="Findings, e.g. systolic murmur at apex"
            {...t('CVC_HeartSounds')}
          />
        </Row>
      </Panel>

      <Panel title="Respiratory system" icon={Wind} tone="info" large>
        <OptionGroup
          label="Respiratory System"
          severity={NORMAL_ABNORMAL_RULE}
          options={NORMAL_ABNORMAL}
          {...o('RS_RespiratorySystem')}
        />
        {data.RS_RespiratorySystem === 'Normal' ? (
          <Row>
            <Field
              label="Bilateral Air Entry Equal"
              placeholder="Notes"
              {...t('RS_Biletral_Air_Entry_equal')}
            />
          </Row>
        ) : null}
        {data.RS_RespiratorySystem === 'Abnormal' ? (
          <View>
            <Row>
              <Field
                label="Abnormal"
                placeholder="Describe"
                {...t('RS_AbnormalText')}
              />
            </Row>
            {RESPIRATORY_FINDINGS.map(({ label, key, noteKey }) => (
              <View key={key}>
                <OptionGroup
                  label={label}
                  severity={YES_BAD}
                  options={YES_NO}
                  {...o(key)}
                  marginBottom={data[key] === 'Yes' ? 8 : 12}
                />
                {data[key] === 'Yes' ? (
                  <Row>
                    <Field
                      label={`${label} Notes`}
                      placeholder="Notes"
                      {...t(noteKey)}
                    />
                  </Row>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
      </Panel>

      <Panel title="GI system" icon={Utensils} tone="secondary" large>
        <OptionGroup
          label="Abdomen"
          severity={{ Soft: 'good', Rigid: 'bad', Tender: 'warn' }}
          options={['Soft', 'Rigid', 'Tender']}
          {...o('AS_Abdomen')}
        />
        <OptionGroup
          label="GI System"
          severity={NORMAL_ABNORMAL_RULE}
          options={NORMAL_ABNORMAL}
          {...o('AS_GI_System')}
        />
        {data.AS_GI_System === 'Abnormal' ? (
          <Row>
            <Field
              label="Abnormal GI System"
              placeholder="Describe"
              {...t('AS_GI_AbnormalText')}
            />
          </Row>
        ) : null}
        <OptionGroup
          label="Liver Spleen"
          severity={{ 'Non-Palpable': 'good', Palpable: 'bad' }}
          options={['Palpable', 'Non-Palpable']}
          {...o('AS_Normal_Liver_Spleen')}
        />
        <OptionGroup
          label="Ascites"
          severity={YES_BAD}
          options={YES_NO}
          {...o('AS_Normal_Ascites')}
        />
      </Panel>

      <Panel title="Central nervous system" icon={Brain} tone="closed" large>
        <OptionGroup
          label="CNS"
          severity={CONSCIOUS}
          options={['Conscious Oriented', 'Drowsy', 'Unconscious']}
          {...o('CNS_Cns')}
        />
        <Row marginBottom={0}>
          <Field
            label="Weakness"
            placeholder="Weakness"
            {...t('CNS_Weakness')}
          />
          <Field label="Others" placeholder="Others" {...t('CNS_Others')} />
        </Row>
      </Panel>
    </View>
  );
}
