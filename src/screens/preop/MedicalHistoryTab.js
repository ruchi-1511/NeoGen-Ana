import React from 'react';
import { View, Text } from 'react-native';
import {
  Activity,
  FileClock,
  Pill,
  Plus,
  Pencil,
  Stethoscope,
  ShieldAlert,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import ThemedInput from '../../components/ThemedInput';
import OptionGroup from '../../components/OptionGroup';
import { YES_BAD } from '../../utils/severity';
import ToneButton from '../../components/ToneButton';
import {
  Row,
  Field,
  Panel,
  PANEL_TONES,
  YES_NO,
  bindText,
  bindOption,
} from './shared';

// Field keys follow the old admin panel (PMH_<key>_Year / _Month / _Medicine).
export const ILLNESSES = [
  { label: 'HT', key: 'HT' },
  { label: 'DM', key: 'DM' },
  { label: 'CAD', key: 'CAD' },
  { label: 'Hypothyroidism', key: 'Hypothyroidism' },
  { label: 'Hyperthyroidism', key: 'Hyperthyroidism' },
  { label: 'Cardiomyopathy', key: 'Cardiomyopathy' },
  { label: 'Asthma', key: 'Asthma' },
  { label: 'COPD', key: 'COPD' },
  { label: 'CRF', key: 'CRF' },
  { label: 'Tuberculosis', key: 'Tuberculosis' },
];

const medicineKey = key => `PMH_${key}_Medicine`;

const medicineSummary = rows =>
  (rows || [])
    .filter(m => m.name)
    .map((m, i) => `${i + 1}. ${m.name}`)
    .join('   ');

function IllnessCard({ title, tone, children, medicines, onAddEntry }) {
  const { colors } = useTheme();
  const summary = medicineSummary(medicines);

  return (
    <Panel
      title={title}
      icon={Pill}
      tone={tone}
      right={
        <ToneButton
          title={summary ? 'Edit Entry' : 'Add Entry'}
          tone={tone}
          size="sm"
          icon={summary ? Pencil : Plus}
          onPress={onAddEntry}
        />
      }
    >
      {children}
      {summary ? (
        <Text
          style={{
            ...font(12, '600'),
            color: colors.textSecondary,
            marginTop: 8,
          }}
        >
          {summary}
        </Text>
      ) : null}
    </Panel>
  );
}

export default function MedicalHistoryTab({
  data,
  set,
  medicines,
  onAddMedicine,
}) {
  const t = bindText(data, set);
  const o = bindOption(data, set);

  return (
    <View>
      <Panel title="Medical history" icon={Stethoscope} tone="warning" large>
        <ThemedInput
          label="Present Condition"
          plainLabel
          strongIcon
          iconTone="warning"
          marginBottom={10}
          leftIcon={Activity}
          placeholder="Present condition"
          {...t('PMH_PresentCondition')}
        />
        <ThemedInput
          label="Past Medical History"
          plainLabel
          strongIcon
          iconTone="info"
          marginBottom={12}
          leftIcon={FileClock}
          placeholder="Past medical history"
          {...t('PMH_PastMedicalHistory')}
        />

        <OptionGroup
          label="Major Medical Illness"
          severity={YES_BAD}
          options={YES_NO}
          marginBottom={0}
          {...o('PMH_MajorMedicalIllness')}
        />
      </Panel>

      {data.PMH_MajorMedicalIllness === 'Yes' ? (
        <View>
          {ILLNESSES.map(({ label, key }, index) => (
            <IllnessCard
              key={key}
              title={label}
              tone={PANEL_TONES[index % PANEL_TONES.length]}
              medicines={medicines[medicineKey(key)]}
              onAddEntry={() => onAddMedicine(label, medicineKey(key))}
            >
              <Row marginBottom={0}>
                <Field
                  kind="year"
                  label="Year"
                  placeholder="Years"
                  {...t(`PMH_${key}_Year`)}
                />
                <Field
                  kind="month"
                  label="Month"
                  placeholder="Months"
                  {...t(`PMH_${key}_Month`)}
                />
              </Row>
            </IllnessCard>
          ))}
          <IllnessCard
            title="Other"
            tone={PANEL_TONES[ILLNESSES.length % PANEL_TONES.length]}
            medicines={medicines.PMH_Other_Medicine}
            onAddEntry={() => onAddMedicine('Other', 'PMH_Other_Medicine')}
          >
            <Field
              label="Notes"
              placeholder="Other illness notes"
              {...t('PMH_mi_other')}
            />
          </IllnessCard>
        </View>
      ) : null}

      <Panel title="Allergies" icon={ShieldAlert} tone="info" large>
        <OptionGroup
          label="Drug Allergy"
          severity={YES_BAD}
          options={YES_NO}
          marginBottom={data.PMH_DrugAllergy === 'Yes' ? 12 : 0}
          {...o('PMH_DrugAllergy')}
        />
        {data.PMH_DrugAllergy === 'Yes' ? (
          <ThemedInput
            label="Drugs"
            plainLabel
            strongIcon
            iconTone="error"
            marginBottom={10}
            leftIcon={Pill}
            placeholder="Allergic drugs"
            {...t('PMH_Drugs')}
          />
        ) : null}
      </Panel>
    </View>
  );
}
